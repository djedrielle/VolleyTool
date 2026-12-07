# Rankings del torneo

Criterios de los ocho rankings de la pestaña **Tops** de cada torneo. Documenta el *porqué*
de cada fórmula, que es lo que no se deduce leyendo el código.

Todo sale de los contadores crudos que el proyector dejó en `metricas_jugador_partido`. Las
fórmulas se aplican **al leer**, no al proyectar: nada de esto está guardado en la base.

---

## Dos medidas de valor, no una

Un solo número que diga "quién es la mejor" siempre termina premiando a una posición. Por eso
hay dos, y responden preguntas distintas:

- **Balance de puntos** → *¿quién decide más puntos en el marcador?*
- **Índice de contribución por set** → *¿quién aporta más, contando lo que no sale en el marcador?*

La primera es indiscutible pero deja a las líberos en cero. La segunda es la que usamos para
el MVP.

### Balance de puntos — ranking "Máximo anotador"

```
balance = (remates punto + aces + bloqueos punto)
        − (remates errados + saques errados + bloqueos errados
           + recepciones erradas + colocaciones erradas)
```

Puro marcador: solo entra lo que **cierra el rally**. Un remate defendido, un saque recibido o
una colocación limpia valen cero acá, porque el rally siguió. Puede dar negativo, y eso es
información: una atacante que falla más de lo que anota.

### Índice de contribución por set — ranking "MVP"

```
contribución = (remates punto − remates errados)
             + (aces − saques errados)
             + (bloqueos punto − bloqueos errados)
             + 0.50 · recepciones perfectas
             + 0.00 · recepciones fuera de sistema
             − 1.00 · recepciones erradas
             + 0.50 · defensas exitosas
             + 0.25 · bloqueos tocados
             + 0.10 · colocaciones limpias
             − 1.00 · colocaciones erradas

índice = contribución ÷ sets jugados
```

**El criterio de los pesos:**

| Peso | Significa | Ejemplos |
|------|-----------|----------|
| 1.00 | Ganar o regalar el rally | remate punto, ace, bloqueo punto, cualquier error que da el punto |
| 0.50 | Habilitar la jugada | recepción perfecta, defensa levantada |
| 0.25 | Estorbar al rival | bloqueo que toca y deja defender |
| 0.10 | La colocación limpia | ver abajo |

Tres decisiones que conviene no revertir sin entender por qué están:

**1. La colocación vale 0.10, no 0.50 — por frecuencia.** Una armadora toca unas 10 veces por
set; una receptora recibe unas 3. Con el mismo peso que la recepción, la colocación se comería
el índice por puro volumen y el MVP sería siempre la armadora. A 0.10 aporta ~1 punto por set,
en línea con lo que aportan las demás destrezas. El principio general: **cuanto más frecuente
es la acción, menos vale cada unidad**.

**2. La recepción fuera de sistema vale 0.** No es una contribución, es "no fue un desastre":
significa que la armadora tuvo que correr a salvarla. Darle puntos premiaría tocar la bola.

**3. La defensa fallida NO se castiga.** En la captura de un solo equipo, `defensa: error` es
como registramos el remate del rival — en `front/src/features/captura/acciones.ts` el botón
"Punto del rival" es justamente ese par. Un remate bien puesto no es culpa de quien defiende,
y restarle puntos hundiría a las líberos por hacer su trabajo. Es un ajuste honesto a una
limitación conocida de la captura, no un olvido.

**Por qué es por set.** Sin dividir, el ranking mide disponibilidad y no calidad: quien juega
más partidos gana siempre. Es la única forma de comparar a alguien con 4 partidos contra
alguien con 12.

---

## Por qué descartamos la primera fórmula

Se consideró y se descartó esta:

```
(puntos a favor − puntos en contra) + defensas + (2·perfectas + regulares − erradas)
```

Por cuatro razones, documentadas acá para que no vuelva a proponerse:

1. **Doble castigo.** Las recepciones erradas ya están dentro de "puntos en contra" (un ace en
   contra *es* un punto del rival) y se volvían a restar en el bloque de recepción.
2. **La recepción dominaba la escala.** Con números realistas de un set, una líbero sacaba
   **+8.5** contra **+1.6** de una central. Cualquiera que recibiera le sacaba 5× a quien no.
3. **Las recepciones regulares sumaban**, por el motivo del punto 2 de la sección anterior.
4. **No normalizaba por tiempo jugado.**

---

## Los ocho rankings

| Ranking | Ordena por | Mínimo sobre | Columnas de contexto |
|---|---|---|---|
| MVP | contribución / set | sets | sets, balance, puntos |
| Máximo anotador | balance de puntos | sets | puntos, errores, sets |
| Atacantes | `(punto − error) / remates` | remates | puntos, remates, errores |
| Bloqueadores | puntos de bloqueo / set | sets | puntos, tocados, sets |
| Sacadores | aces / set | saques | aces, errores, saques |
| Receptores | `(perfectas − erradas) / total` | recepciones | % perfecta, perfectas, erradas |
| Defensores | defensas exitosas / set | sets | exitosas, intentos, sets |
| Colocadores | colocaciones limpias / set | colocaciones | % limpias, limpias, erradas |

Los de **volumen** (bloqueo, saque, defensa) se ordenan por set para no premiar la
disponibilidad. Los de **eficiencia** (ataque, recepción) se ordenan por porcentaje, que sin
un piso de intentos produciría rankings ridículos — de ahí lo que sigue.

## El mínimo de participación

```
mínimo = máx(1, techo(0.25 × volumen de la puntera))
```

Es **relativo**, no un número fijo. Un piso absoluto (p. ej. "mínimo 20 remates") dejaría las
tablas vacías en un torneo que apenas arranca, y uno muy bajo dejaría pasar ruido en uno ya
avanzado. Con el 25% de la líder, el corte crece con el torneo. La pantalla siempre dice cuál
es el corte vigente.

Quien no llega al mínimo no aparece. Eso también resuelve, de paso, que una líbero no salga en
el top de atacantes.

---

## Dónde vive esto

| Qué | Dónde |
|---|---|
| Las fórmulas y los pesos | `src/Metrics/Logic/dominio/metricas.ts` (`balanceDePuntos`, `contribucion`, `PESOS`) |
| Sus pruebas | `src/Metrics/Logic/dominio/metricas.test.ts` |
| El cálculo al leer | `totalizarPorJugador`, en el mismo archivo |
| El endpoint | `GET /metricas/torneos/:torneoId/jugadores` |
| Definición de los 8 rankings y el mínimo | `front/src/features/tops/rankings.ts` |
| La pantalla | `front/src/features/tops/PaginaTops.tsx` |

Las dos medidas viajan ya calculadas dentro de `TotalesJugador` (`balance`, `contribucion`,
`contribucionPorSet`) para que cualquier cliente ordene por lo mismo y no cada uno por su
cuenta.

### Cambiar un peso

Se edita `PESOS` en el dominio y listo: **no hace falta recalcular nada**. Los agregados
guardan solo los contadores crudos, y las fórmulas se aplican al consultar, así que el cambio
se ve en la siguiente petición.

Lo que sí conviene es correr las pruebas: hay una (`equilibra los perfiles en lugar de premiar
una sola destreza`) que verifica que una atacante y una líbero no se saquen más de 1.5× entre
sí. Es justo la propiedad que hacía fallar la fórmula descartada, y es la que avisa si un peso
nuevo vuelve a desbalancear el índice.

---

## Lo que estas medidas no dicen

- **El valor real de una armadora es lo que sus atacantes hacen con sus balones**, y eso
  todavía no se puede atribuir. Su ranking mide volumen y limpieza de colocación, no efecto.
  El dato está en las acciones crudas (`rally` + `ordenEnRally` permiten ligar una colocación
  con el ataque que la siguió); falta que el proyector lo cruce.
- **Los pesos son una convención nuestra**, no un estándar FIVB. Son defendibles y están
  calibrados, pero son discutibles por diseño.
- **Con pocos partidos capturados, cualquier ranking es ruido.** El mínimo de participación
  amortigua, no arregla.
- **La captura de un solo equipo sesga lo que se puede medir.** Mientras un partido tenga
  capturado solo un lado, los rankings del torneo mezclan jugadoras con muestras muy
  distintas.
