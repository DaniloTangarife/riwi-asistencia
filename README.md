# Riwi Asistencia — Danilo Tangarife
Trayecto 2 · Análisis de Datos · Semanas 1 y 2

## Enlaces de entrega
- [Google Sheets — base, KPIs y pruebas](https://docs.google.com/spreadsheets/d/10cpvGpHclLXI6Nbidt_JWUh786-E6YW7tqxvdrJcFgc/edit)
- [Google Forms — registro de asistencia](https://docs.google.com/forms/d/e/1FAIpQLSfkCIN5IQj7A--ucgwNFtIe0VYlZ78FsSpGQMyR3QiQdb6Zyg/viewform)
- [Data Studio — RIWI Asistencia | Dashboard T2](https://datastudio.google.com/reporting/d4e6d9d6-283d-4cef-97ec-d7237e659822/page/page_12345)
- [Apps Script — código de integración](https://script.google.com/u/0/home/projects/1gLXPxE1uhtDzK2x3VzIyq1aJyUoV-GiwiNr-5ezfFBqHqFtOKM2SZMQs/edit)
- [Fuente de la práctica](https://moodle.riwi.io/mod/page/view.php?id=7906)
- [Entregable 1](https://moodle.riwi.io/mod/assign/view.php?id=7914)
- [Entregable 2](https://moodle.riwi.io/mod/assign/view.php?id=7915)

Los enlaces de Google Sheets y Data Studio son los entregables principales; los archivos locales son respaldos. Antes de entregar, concede acceso de lector al evaluador autorizado y comprueba que pueda abrir ambos enlaces. No se han publicado en GitHub ni enviado a Moodle desde este trabajo.

**Datos de práctica:** todos los registros son simulados; no hay información personal real.

## Preguntas de negocio
1. ¿Qué clan tiene menor porcentaje de asistencia?
2. ¿Cuántos coders distintos llegaron tarde en la última semana, agrupados por clan?
3. ¿Qué clan acumula más minutos de retraso durante todo el periodo?

## Semana 1 — Google Sheets
- Coders: 30, C001–C030. Clanes: Aurora, Horizonte, Prisma. Cada clan tiene 10 coders. La jornada es Mañana para todos porque hay 12 sesiones comunes (30 × 12 = 360 pares únicos); las tres rutas y los clanes son ficticios.
- Sesiones: S001–S012, lunes, martes y miércoles de cuatro semanas entre el 23/11/2026 y el 16/12/2026, 08:00.
- Asistencias: R0001–R0360. Se simularon estados y retrasos con RANDBETWEEN/ALEATORIO.ENTRE, se congelaron como valores. Los estados de catálogo son Presente, Tarde, Ausente, Excusa. Los no asistentes no tienen hora registrada; MinutosTarde es cero cuando no aplica. No se contabiliza Excusa como asistencia.
- Los campos I–O se calculan por CoderID, fecha y estado. Fecha y hora son tipadas. Las validaciones, protección, tabla dinámica real, QUERY y captura están implementadas en la hoja nativa enlazada.
- KPIs: asistencia = (Presente + Tarde)/registros, puntualidad = Presente/registros; demora promedio = solo estado Tarde; ausencias = conteo de Ausente. KPIs propios: % excusa y número de coders con 3 o más ausencias. La hoja Documentacion describe campos, tipos y ejemplos. Las fórmulas y formato condicional están en el XLSX.

### Resultados de control (360 registros)
| Indicador | Resultado |
|---|---:|
| Presente | 245 |
| Tarde | 74 |
| Ausente | 26 |
| Excusa | 15 |
| Asistencia | 88,61% |
| Puntualidad | 68,06% |
| Promedio tardanzas (solo Tarde) | 16,91 min |
| Promedio MinutosTarde (todos los registros) | 3,475 min |
| % excusas | 4,17% |
| Coders en seguimiento | 4 |

| Clan | Asistencia | Minutos de retraso | Coders distintos tarde (14–16 dic.) |
|---|---:|---:|---:|
| Aurora | 95,83% | 328 | 5 |
| Horizonte | 92,50% | 399 | 6 |
| Prisma | 77,50% | 524 | 5 |

Seguimiento: C021 (3 ausencias), C023 (5), C026 (3), C030 (3). Todos pertenecen a Prisma. Hallazgo: Prisma presenta menor asistencia, 77,50%, y acumula 524 minutos de retraso. Recomendación: revisar causas con el TL del clan y contactar a los cuatro coders, acordar acciones de apoyo y revisar indicadores en la siguiente semana. No es una conclusión sobre personas reales.


## Captura de registros
El formulario está vinculado a la hoja de cálculo. El activador actualiza el registro existente por clave CoderID + SesionID, en vez de crear una fila duplicada. Se realizaron cinco capturas desde el formulario para S001: C001, C002, C003 y C005 como Presente a las 08:00; C004 como Excusa. Las cinco quedaron en PruebasFormulario con estado OK, sin cambiar el total de 360 registros. El respaldo CSV fue comparado contra los 360 registros nativos y coincide.

## Semana 2 — Data Studio
Informe nativo conectado a Google Sheets y verificado en modo Ver.

### Resumen general
- Cuatro tarjetas: % asistencia, % puntualidad, ausencias y minutos promedio de tardanza (solo estado Tarde).
- Controles de clan, jornada, ruta y periodo.
- Serie temporal por año y semana ISO, barras de asistencia por clan y día, barras de minutos acumulados por clan y gráfico circular por estado.
- Filtro cruzado habilitado en los gráficos; orden de asistencia por clan y día de menor a mayor y de minutos por clan de mayor a menor.
- Las cuatro tarjetas tienen comparación configurada con el periodo anterior. En el rango total no existen registros previos de la simulación. Para comprobar la comparación, seleccionar 12–18 de diciembre; el periodo previo será 5–11 de diciembre.
- Hallazgo y recomendación sobre el clan Prisma incluidos en el informe.

Las métricas de asistencia y puntualidad usan el promedio de las banderas binarias EsAsistencia y EsPuntual, lo que equivale a SUM(bandera)/COUNT(registros). Las ausencias usan la suma de EsAusencia. Las banderas se calculan en Sheets, no como campos CASE a nivel de fuente de Data Studio. En algunas barras el porcentaje se visualiza como proporción de 0 a 1; por ejemplo, 0,775 equivale a 77,5%.

### Seguimiento de coders
- Unión externa izquierda de las tablas Coders y Asistencias por CoderID.
- Tabla con identificador, nombre ficticio, clan, jornada, ruta y suma de ausencias, orden descendente.
- Filtro de gráfica: EsAusencia >= 3. Se visualizaron exactamente C023, C021, C026 y C030.
- Mapa de calor de ausencias por clan y día de semana, con suma de EsAusencia.
- La jornada tiene un solo valor (Mañana) porque todas las sesiones de la simulación corresponden a esa jornada.

### Prueba de comparación esperada (cálculo de control)
| KPI | 12–18 dic. | 5–11 dic. |
|---|---:|---:|
| Asistencia | 85,56% | 90,00% |
| Puntualidad | 64,44% | 70,00% |
| Promedio de minutos tarde | 15,58 | 17,22 |
| Ausencias | 7 | 6 |

## Archivos del repositorio
- README.md: documentación y enlaces principales.
- Riwi_Asistencia_BD_Danilo.xlsx: respaldo inicial de la base y fórmulas; los datos coinciden con los de la hoja nativa. Las pestañas de respuestas, validaciones nativas, tabla dinámica y pruebas están en Google Sheets.
- Configurar_Sheets.gs: plantilla de reconstrucción de la hoja y captura. El proyecto Apps Script enlazado es la versión activa; no ejecutar de nuevo sobre la hoja ya configurada.
- csv/: datos sin credenciales, más evidencia de pruebas del formulario.

## Entrega en GitHub y Moodle
1. Descomprime el ZIP en una carpeta llamada riwi-asistencia.
2. Crea un repositorio vacío con ese nombre en GitHub, sin inicializar README.
3. Abre una terminal dentro de la carpeta y ejecuta:

```bash
git init -b main
git add .
git commit -m "feat: Riwi Asistencia semanas 1 y 2"
git remote add origin https://github.com/DaniloTangarife/riwi-asistencia.git
git push -u origin main
```

4. Verifica el acceso de lectura de Google Sheets y Data Studio con el evaluador; puedes usar el ZIP de esta entrega, que contiene los enlaces en este README.
5. Entrega en Moodle el repositorio y ZIP de acuerdo con los campos solicitados.

No se incluye PDF del dashboard: el enlace nativo interactivo es la evidencia principal.
