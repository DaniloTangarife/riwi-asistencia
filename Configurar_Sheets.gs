/** Ejecutar una vez desde Extensiones > Apps Script de la copia importada.
 * Solo modifica esta hoja y crea un formulario propio con datos ficticios.
 * No comparte ni publica el spreadsheet. El formulario debe habilitarse para pruebas.
 */
function prepararSheets() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  const a=ss.getSheetByName('Asistencias'), c=ss.getSheetByName('Coders'), cat=ss.getSheetByName('Catalogos'), k=ss.getSheetByName('KPIs');
  if(!a||!c||!cat||!k||a.getLastRow()!==361) throw new Error('Abre la copia importada original de Riwi Asistencia, con 360 registros.');
  ss.setSpreadsheetTimeZone('America/Bogota');
  // Se escriben las fórmulas con sintaxis conocida y se cambia luego a Colombia.
  ss.setSpreadsheetLocale('en_US');
  const vals=Array.from({length:360},(_,i)=>{const r=i+2;return [
    `=XLOOKUP(D${r},Coders!A:A,Coders!C:C)`, `=TEXT(B${r},"dddd")`,
    `=IF(OR(E${r}="Presente",E${r}="Tarde"),1,0)`,
    `=XLOOKUP(D${r},Coders!A:A,Coders!E:E)`, `=XLOOKUP(D${r},Coders!A:A,Coders!F:F)`,
    `=IF(E${r}="Ausente",1,0)`, `=IF(E${r}="Presente",1,0)`];});
  a.getRange('I2:O361').setFormulas(vals);
  a.getRange('D2:D361').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(c.getRange('A2:A31'),true).setAllowInvalid(false).build());
  a.getRange('E2:E361').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(cat.getRange('A2:A5'),true).setAllowInvalid(false).build());
  a.getRange('F2:F361').setDataValidation(SpreadsheetApp.newDataValidation().requireFormulaSatisfied('=OR(F2="",AND(COUNT(F2)=1,F2>=0,F2<1))').setAllowInvalid(false).setHelpText('Hora válida entre 00:00 y 23:59, o vacío si no asistió.').build());
  a.getRange('B2:B361').setNumberFormat('dd/mm/yyyy'); a.getRange('F2:F361').setNumberFormat('hh:mm');
  if(!cat.getProtections(SpreadsheetApp.ProtectionType.SHEET).length){
    const protection=cat.protect().setDescription('Catálogo de valores permitidos');
    const owner=Session.getEffectiveUser(); protection.addEditor(owner); protection.removeEditors(protection.getEditors()); if(protection.canDomainEdit())protection.setDomainEdit(false);
  }
  k.getRange('B48').setValue('Ausencias por coder (QUERY)');
  k.getRange('B49').setFormula('=QUERY(Asistencias!A:K,"select D, count(A) where E = \'Ausente\' group by D order by count(A) desc label D \'CoderID\', count(A) \'Ausencias\'",1)');
  k.getRange('B48:C48').setBackground('#233B50').setFontColor('#FFFFFF').setFontWeight('bold');
  k.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$C16>=3').setBackground('#FCE4D6').setFontColor('#9C3528').setBold(true).setRanges([k.getRange('B16:F45')]).build(),SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(3).setBackground('#FCE4D6').setRanges([k.getRange('C50:C79')]).build()]);
  if(!k.getPivotTables().length){
    k.getRange('H14').setValue('% Asistencia por clan y día de la semana');
    const p=k.getRange('H15').createPivotTable(a.getRange('A1:O361'));
    p.addRowGroup(9); p.addColumnGroup(10); p.addPivotValue(11,SpreadsheetApp.PivotTableSummarizeFunction.AVERAGE);
    k.getRange('I16:L23').setNumberFormat('0.0%'); k.setColumnWidths(8,5,120);
  }
  ss.setSpreadsheetLocale('es_CO'); SpreadsheetApp.flush();
  Logger.log('Sheets: '+ss.getUrl()); Logger.log('KPIs: '+JSON.stringify(k.getRange('C6:C12').getDisplayValues()));
}

function crearFormulario() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();const props=PropertiesService.getScriptProperties();
  if(props.getProperty('FORM_ID')) {Logger.log('Ya existe: '+FormApp.openById(props.getProperty('FORM_ID')).getEditUrl());return;}
  const a=ss.getSheetByName('Asistencias'); if(!a||a.getLastRow()!==361)throw new Error('Abre la BD original.');
  const coders=ss.getSheetByName('Coders').getRange('A2:A31').getValues().flat();
  const sesiones=ss.getSheetByName('Sesiones').getRange('A2:A13').getValues().flat();
  const form=FormApp.create('Registro de asistencia',true);
  props.setProperties({FORM_ID:form.getId(),SHEET_ID:ss.getId()});
  form.setDescription('Riwi Asistencia. Práctica con datos ficticios. No introduzcas datos personales reales.'); form.setCollectEmail(false);
  form.addListItem().setTitle('CoderID').setChoiceValues(coders).setRequired(true);
  form.addListItem().setTitle('Sesión').setChoiceValues(sesiones).setRequired(true);
  form.addListItem().setTitle('Estado').setChoiceValues(['Presente','Tarde','Ausente','Excusa']).setRequired(true);
  form.addTimeItem().setTitle('Hora de llegada').setHelpText('Obligatoria si Presente o Tarde; no rellenar para Ausente/Excusa.');
  form.addParagraphTextItem().setTitle('Justificación');
  form.setDestination(FormApp.DestinationType.SPREADSHEET,ss.getId());
  const audit=ss.getSheetByName('PruebasFormulario')||ss.insertSheet('PruebasFormulario');
  audit.getRange('A1:F1').setValues([['Fecha captura','CoderID','SesionID','Estado','RegistroID','Resultado']]).setFontWeight('bold').setBackground('#233B50').setFontColor('#FFFFFF');
  audit.setFrozenRows(1);audit.setColumnWidths(1,6,150);audit.setColumnWidth(6,340);
  ScriptApp.newTrigger('registrarAsistencia').forForm(form).onFormSubmit().create();
  Logger.log('Formulario para responder: '+form.getPublishedUrl());Logger.log('Formulario para editar: '+form.getEditUrl());
  ss.getSheetByName('Documentacion').getRange('G2:H4').setValues([['Formulario',form.getPublishedUrl()],['Edición del formulario',form.getEditUrl()],['Captura','Las respuestas están vinculadas a este libro; un activador actualiza Asistencias por CoderID + SesionID.']]);
}

function leerHora(valor){
  if(valor==null||String(valor).trim()==='') return null;
  if(valor instanceof Date) return (valor.getHours()*60+valor.getMinutes())/1440;
  const s=String(valor).trim().toLowerCase();const m=s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(.*)$/);if(!m)throw Error('Hora no válida');
  let h=+m[1],min=+m[2];let ampm=m[3].replace(/[.\s]/g,'');if(ampm==='am'||ampm==='pm'){if(h<1||h>12)throw Error('Hora no válida');h=(h%12)+(ampm==='pm'?12:0);}
  if(h>23||min>59||h<0||min<0)throw Error('Hora no válida');return (h*60+min)/1440;
}
// Un registro de prueba actualiza el par coder/sesión existente; no se duplica la asistencia.
function registrarAsistencia(e) {
  if(!e||!e.response)throw Error('Esta función se ejecuta desde el formulario, no manualmente.');
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const ss=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));const a=ss.getSheetByName('Asistencias'),audit=ss.getSheetByName('PruebasFormulario');
    const f=Object.fromEntries(e.response.getItemResponses().map(x=>[x.getItem().getTitle(),x.getResponse()]));
    const coder=f.CoderID,sesion=f['Sesión'],estado=f.Estado,just=f['Justificación']||'';let reg='';
    try{
      const pairs=a.getRange('A2:D361').getValues(), matches=pairs.map((r,i)=>r[2]===sesion&&r[3]===coder?i:-1).filter(i=>i>=0);
      if(matches.length!==1)throw Error('Par coder/sesión desconocido o duplicado');
      if(!['Presente','Tarde','Ausente','Excusa'].includes(estado))throw Error('Estado inválido');
      const i=matches[0];reg=pairs[i][0];const h=leerHora(f['Hora de llegada']);
      const start=ss.getSheetByName('Sesiones').getRange('A2:D13').getDisplayValues().find(r=>r[0]===sesion)[3];const inicio=leerHora(start);
      const asiste=estado==='Presente'||estado==='Tarde';if(asiste&&h===null)throw Error('Falta hora de llegada');if(!asiste&&h!==null)throw Error('No asistió: dejar hora vacía');
      const mins=asiste?Math.max(0,Math.round((h-inicio)*1440)):0;if((estado==='Tarde'&&mins===0)||(estado==='Presente'&&mins>0))throw Error('Hora no concuerda con estado');
      a.getRange(i+2,5,1,4).setValues([[estado,h===null?'':h,mins,just]]);
      audit.appendRow([e.response.getTimestamp(),coder,sesion,estado,reg,'OK: registro actualizado sin duplicar']);
    }catch(err){audit.appendRow([e.response.getTimestamp(),coder,sesion,estado,reg,'Rechazado: '+err.message]);throw err;}
  }finally{lock.releaseLock();}
}
