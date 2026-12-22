# Fuentes y comprobación científica

## Trazabilidad de las diez listas

Fuentes efectivamente consultadas en forma de datos distribuidos. Se leyeron los archivos de los paquetes sin integrarlos como dependencias del juego. En los 118 casos coincide la relación Z–símbolo entre ambas tablas. Los identificadores S1 a S5 indican procedencia y método, no cinco publicaciones independientes.

| ID | Fuente y campo | Uso y alcance |
|---|---|---|
| S1 | [mendeleev 1.4.0](https://pypi.org/project/mendeleev/1.4.0/), `elements.db`, tabla `elements` | Número atómico, símbolo, grupo, periodo y configuración. 118 registros ordenados por Z. |
| S2 | [periodictable 2.1.0](https://pypi.org/project/periodictable/2.1.0/), `periodictable/core.py` | Comprobación cruzada de los 118 pares número–símbolo, sin incluir el neutrón ni símbolos de isótopos. |
| S3 | S1, `phasetransitions` y `propertymetadata` | Valores en K atribuidos en el paquete a Haynes, CRC, clave `haynes2016crc`. Comprobación de las formas tabuladas de Z = 1…36, distinguiendo sublimación y ebullición. |
| S4 | S1, `ionizationenergies` y descripción de `IonizationEnergy` en `models.py` | Datos de [NIST Atomic Spectra Database](https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html) incorporados por el paquete con fecha 19 de octubre de 2024. Carga 0, configuración fundamental y primera energía en eV. |
| S5 | S1, `elements.name_origin` | Etimología. Las cuatro entradas que citan Ytterby atribuyen el nombre a la localidad. Es una fuente secundaria, pendiente de segunda revisión histórica. |

### Cómo reproducir la comprobación

Descargar las dos distribuciones universales Python de las versiones indicadas, abrirlas como archivos ZIP y consultar los campos anteriores en modo de lectura. Para cada pregunta aplicar el criterio de su ficha, ordenar por Z y comparar conjuntos en ambas direcciones con las listas incluidas. Comprobar también cardinalidades, ausencia de repetidos y unidades antes de redondear. No redistribuir las bases ni sus textos sin revisar licencias.

**Huellas SHA-256 de los archivos consultados**

- mendeleev · `37377a78585c4cb25ca44e24d992be33955f469c5316710c99185f37470e41c5`
- periodictable · `e9155d2bf5ac10050abeff2f99096d4f04312c0c8a6bb432e28744367c5064b3`

## Controles científicos y límites

| Ítem | Control de exhaustividad y casos de frontera |
|---|---|
| Q01 | Longitud del símbolo para Z = 1…118. Incluye W y U, excluye In y los símbolos isotópicos. |
| Q02 | Conjuntos {Na, H, C, O} y {Ca, C, O}. Tomar la unión sin contar subíndices. |
| Q03–04 | Periodo 3 de Na a Ar y seis registros en grupo 17. El grupo no presupone propiedades medidas de Ts. |
| Q05 | Las nueve sustancias tienen ebullición normal inferior a 298,15 K. Entre ellas, Cl₂ hierve a unos 239,11 K. Br₂, a unos 331,95 K, queda fuera. Los puntos de sublimación tabulados de grafito y arsénico superan el corte. |
| Q06 | Intervalo de enteros desde 21 hasta 30, extremos incluidos. |
| Q07 | Comparación de la ocupación 4s en la configuración neutra y la etiqueta espectroscópica. Los tres casos llevan 4s sin exponente en los datos. |
| Q08 | En eV, redondeo ilustrativo posterior a la comparación. He 24,587, N 14,534, F 17,423, Ne 21,565 y Ar 15,760. La incertidumbre de los datos no altera el umbral. |
| Q09 | Descensos en eV de 9,323 a 8,298, de 14,534 a 13,618, de 7,646 a 5,986 y de 10,487 a 10,360. Comparar dentro de cada fila. |
| Q10 | Coinciden Y, Tb, Er e Yb por etimología. No usar el campo de lugar del descubrimiento. |

### Antes de publicar contenido

El proxy devolvió 403 para las páginas de [IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/), [RSC](https://periodic-table.rsc.org/) y [NIST](https://www.nist.gov/pml/periodic-table-elements). Quedan como fuentes de contraste directo pendientes. En particular, contrastar Q10 en las cuatro fichas históricas de RSC, Q05 en tablas de propiedades y Q07–09 en la edición vigente de NIST. La referencia a NIST en S4 corresponde a la extracción consultada, no a una consulta en vivo.

Para las fichas futuras usar IUPAC para símbolos y numeración, [CIAAW](https://ciaaw.org/atomic-weights.htm) para pesos atómicos y sus intervalos, NIST para propiedades de especies concretas y RSC para contexto. Registrar fecha, edición, forma química, unidades, incertidumbre, procedencia y licencia por dato. Conservar diferencias legítimas entre fuentes y retirar una pregunta si pueden cambiar alguna solución.

## Comprobaciones añadidas en la fase 1

Se amplió el contraste a los 118 registros de posición y **214 pares pregunta–elemento** para 30 preguntas. La correspondencia de Z, símbolo, grupo y periodo está en `tests/unit/reference.json`. En las dos series separadas se omite la adscripción a grupo y se comprueba la coordenada visual convencional. La paleta distingue familias con fines de lectura. La etiqueta de los grupos 3–12 es posicional. Los colores no prueban propiedades medidas en elementos sintéticos.

| Preguntas | Comprobación adicional |
|---|---|
| Q11 y Q12 | S6 · [molmass 2026.11.1](https://pypi.org/project/molmass/2026.11.1/). Unión de los símbolos en las cuatro fórmulas de DEOXYNUCLEOTIDES y en las veinte de AMINOACIDS respectivamente. ADN canónico y aminoácidos estándar, sin modificaciones ni iones asociados. |
| Q13 a Q15, Q17, Q24 a Q27 | S1 y S2 · Grupos 18, 1 salvo H, 2, periodo 2, periodo 6 grupos 13–18, grupo 14, grupo 11 hasta periodo 6 y serie La–Lu. |
| Q16 | S3 · Temperaturas de fusión y ebullición a 1 atm a ambos lados de 298,15 K, Z ≤ 80. Excluir las transiciones entre sólidos, como el estaño gris y blanco. Resultan Br y Hg. |
| Q18 | S4 · Configuración fundamental del átomo neutro aislado, Z de 19 a 36. Subnivel 3d ocupado con menos de diez electrones desde Sc hasta Ni. |
| Q19 | S5 · Origen del nombre vinculado a Urano, Neptuno y Plutón. U, Np y Pu. |
| Q20 y Q29 | S1 y S2 · Separar los símbolos de las fórmulas indicadas en el enunciado. La prueba automática valida su lectura. La identidad química y el contexto de la clorofila a requieren también revisión bibliográfica independiente. |
| Q21–23, Q28 y Q30 | S1 y S2 · Filtrar Z impares entre 10 y 30, múltiplos de 10, Z < 7, Z > 100 y símbolos que empiezan por C. |

La huella SHA-256 del archivo universal de molmass consultado es `f16ba27aea36bb7b9ace10b8d77847946e8b4c9a6a0622c80de9a95bb517ac77`. Los datos se consultaron durante la preparación del banco. El navegador no descarga ni ejecuta esos paquetes. Siguen pendientes la revisión científica y lingüística por otra persona y las consultas institucionales descritas en el apartado anterior.

## Comprobaciones añadidas en la fase 2

Los 70 enunciados nuevos aportan 451 pares válidos. El total de 665 pares cubre todos los Z. El [script de contraste](../scripts/verify_bank.py) lee las tres distribuciones versionadas como datos, comprueba sus huellas, obtiene las posiciones y reconstruye las listas desde las fuentes y operaciones de cada pregunta. Se compara con el patrón de pruebas. Vitest contrasta después el juego y ese mismo patrón para las 11 800 combinaciones.

| Preguntas nuevas | Criterios de contraste |
|---|---|
| Q31–40, Q91–92 y Q95 | S1 y S2. Lectura de símbolos, unión y, para Q37 y Q38, intersección de las dos fórmulas. No se interpreta el agua de hidratación como un nuevo tipo de átomo. |
| Q41–50, Q87, Q96 y Q99 | S1. Periodos, columnas de los grupos principales y de transición, posición del homólogo y actínidos. |
| Q51–54, Q90, Q93 y Q98 | S1 y S2. Primera o última letra del símbolo actual. En Q90 se exige además Z primo. |
| Q55–60, Q83–86, Q88–89, Q94, Q97 y Q100 | S1 y S2. Aritmética de Z, electrones del átomo o ion y límites indicados. No se presupone que todo ion formal sea estable en disolución. |
| Q61–66 | S5. Origen de los nombres asociados a continentes, países concretos, astros, mitología y científicos. Q62 enumera Alemania, Polonia y Japón para evitar confusión con otros topónimos. |
| Q67–70 | S3. Fusión y ebullición en kelvin a 1 atm y gases diatómicos de Z ≤ 36 a 298,15 K. |
| Q71–82 | S1 y S4. Configuraciones y términos fundamentales neutros, excepciones de Cr y Cu, ocupación de 3d y primera ionización en eV. |

**Fichas.** S1 aporta masas aproximadas, bloque según la convención del catálogo y configuración del átomo neutro. No se asigna un peso atómico estándar a elementos que carecen de él. Para Z superior a 100 se avisa de configuraciones orientativas. La fase de la sustancia simple se presenta a 25 °C y 1 atm. Se distinguen los gases, Br y Hg líquidos y los sólidos habituales. El estaño blanco es sólido en estas condiciones. Por prudencia no se asigna fase a At, Fr o Z ≥ 100. Las notas de uso y curiosidades son redacción editorial pendiente de contrastar individualmente con otra persona. El script valida los conjuntos de respuestas, sin certificar las traducciones ni el texto de cada ficha.

**Cobertura.** Hay 29 preguntas iniciales, 32 intermedias, 23 avanzadas y 16 expertas. Los ocho temas reúnen 9 de símbolos, 16 de fórmulas, 23 de tabla, 6 de estado físico, 20 de átomo, 16 de electrones, 8 de historia y 2 de biología. Por diversidad de preguntas, 118 elementos admiten descubrimiento, 87 pueden llegar a familiar, 45 a dominado y 21 a experto. La ficha informa del máximo alcanzable. La próxima ampliación debería priorizar los elementos con pocos contextos.
