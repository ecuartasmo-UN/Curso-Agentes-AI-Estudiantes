# Guía de la sustentación

**Agentes de IA (aplicado) · Sesión 8**

En la sesión 8, cada grupo presenta su agente y lo defiende con evidencia. La sesión es solo para las sustentaciones: no tiene charlas, laboratorios ni club de lectura.

## Lo que vale

- **La presentación y la sustentación:** el 15 % de la calificación del curso. Se califica con la rúbrica de esta guía.
- **La entrega final:** otro 10 %, en la fase de cierre, hasta dos semanas después de la sesión 8.

## El tiempo de cada grupo

- Quedan 215 minutos para los grupos. El tiempo de cada uno es 215 dividido por el número de grupos, con un mínimo de 20 minutos.
- Cerca del 60 % del tiempo es para presentar y demostrar. El 40 % es para las preguntas.
- Por ejemplo, con 7 grupos cada uno tiene unos 30 minutos: 18 para presentar y 12 para preguntas. Con 10 grupos tiene 21 minutos: 13 y 8.
- El orden se sortea al inicio de la sesión.
- El docente confirma el tiempo de cada grupo, según cómo organice la sesión 8.

## Qué presenta cada grupo

1. **El problema y el criterio de éxito.** Para quién es el agente, qué tarea resuelve y cómo saben que la hizo bien.
2. **Una demostración funcional.** El agente resuelve casos del proyecto, en vivo.
3. **Los resultados de todas las capas,** con la tasa de éxito por etapa y de extremo a extremo.
4. **El análisis de costos.** Los tokens y el costo por caso, y una estimación para el uso real.
5. **Las lecciones aprendidas y la hoja de ruta.** Qué no funcionó, qué cambiarían y qué sigue.

## Una estructura posible, para 18 minutos

Es una sugerencia. Ajústenla al tiempo que les toque.

| Parte | Minutos |
|---|---|
| El problema, el usuario y el criterio de éxito | 2 |
| La demostración, con un caso normal y uno de robustez | 6 |
| Los resultados de las pruebas, capa por capa | 4 |
| El análisis de costos | 2 |
| Las lecciones y la hoja de ruta | 3 |
| El cierre: la decisión más importante del proyecto | 1 |

## La demostración

- **Preparen los casos.** Uno normal, uno de robustez y, si pueden, la pausa de la aprobación humana antes de una acción irreversible.
- **Tengan un plan B.** Si falla la red o la clave, corran el agente con respuestas grabadas. Díganlo cuando lo usen.
- **Muestren el camino, no solo el resultado.** Por ejemplo, la traza de un caso o la decisión del enrutador.
- **Cuiden los datos.** Solo datos sintéticos o anonimizados. Nada de datos personales reales en pantalla.
- **Cuiden la clave.** El archivo `.env` nunca aparece en pantalla, ni en el código que muestran.

## Los resultados de las pruebas

- Partan de la tabla de resultados de la sección 7 de la ficha, con las columnas del Anexo J.7.
- Muestren la tasa de éxito por etapa y la de extremo a extremo. Si repitieron casos, muestren pass^k.
- Muestren también las pruebas que fallan, con su razón. Una falla explicada vale más que una tabla perfecta sin explicación.
- Incluyan las pruebas de la capa 6: las rutas, la aprobación humana y los dos ataques.

## El análisis de costos

- El modelo elegido y su precio por millón de tokens.
- Los tokens de entrada y de salida por caso, y el costo por caso.
- Una estimación para el uso real: cuántos casos al mes y cuánto costarían.
- Si tienen varios agentes, comparen con un solo agente.

## La rúbrica

| Criterio | Peso |
|---|---|
| El agente funciona en la demostración y cumple su criterio de éxito | 25 % |
| Pruebas de funcionamiento y de robustez de cada capa, corridas y reportadas | 25 % |
| Justificación de las decisiones: modelo, flujo o agente, herramientas y contexto | 15 % |
| Supervisión humana, seguridad y privacidad | 15 % |
| Análisis de costos | 10 % |
| Claridad de la presentación y de las respuestas | 10 % |

## Lista para el ensayo

- [ ] Ensayamos con cronómetro y nos sobró al menos un minuto.
- [ ] Probamos la demostración en el computador del aula o en el que vamos a usar.
- [ ] Tenemos las respuestas grabadas listas, por si falla la red.
- [ ] La sección 7 de la ficha tiene todas las pruebas corridas, con su fecha.
- [ ] Sabemos quién responde cada tipo de pregunta: el modelo, las pruebas, la seguridad y los costos.
- [ ] Nada de la pantalla muestra la clave ni datos personales reales.

## Después de la sustentación: la entrega final

En la fase de cierre, hasta dos semanas después de la sesión 8:
- ajusten el agente según la retroalimentación de la sustentación;
- entreguen la versión final del agente y de la ficha, con todas las pruebas corridas;
- agreguen un informe corto de las mejoras que hicieron.

La entrega final vale el 10 % de la calificación.
