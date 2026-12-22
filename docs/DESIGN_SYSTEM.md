# Identidad visual y accesibilidad

## Atlas de bolsillo en el MVP

La opción A se aplica a la portada, las rondas y la colección. La portada usa una ilustración vectorial original con O, Au y Li. El reto diario ocupa el primer plano y el juego libre dispone de dos accesos. La navegación mantiene colección, progreso, racha e idioma al alcance. En partida muestra puntos sobre 100, ayuda, inicio e idioma. El resumen de cinco rondas se ajusta al escritorio de 1366 × 768. En móvil se conserva la geometría de la tabla mediante un área desplazable con ajuste de escala y una lista de búsqueda.

Los elementos sin descubrir aparecen en gris. El color de familia y entre uno y cuatro puntos señalan los estados de las fichas desbloqueadas. Los nombres accesibles incluyen el rango textual. La primera versión de las láminas se conserva como documentación de F0.

## Tres direcciones de fase 0

[Ver láminas y wireframes en PDF](LAMINAS.pdf). Los tres estudios usan la misma ronda, la misma selección y una tabla de 118 símbolos. Son propuestas estáticas, sin interfaz programada. Los tipos de las láminas son aproximaciones disponibles localmente.

### A · Atlas de bolsillo

**Gesto.** Una casilla de borde fino con 118 y una esquina roja. Titular de serif con contraste, tabla centrada y controles en una única línea inferior. Fondo marfil `#FAF8F1`, tinta `#182D32`, rojo teja `#A33728`, azul mineral y verde agua para familias. Probar Source Serif 4 con Source Sans 3. La selección repite la esquina del logotipo.

**Ventaja.** La pregunta manda, con un ritmo de lectura tranquilo y acceso inmediato al tablero. **Riesgo.** Un titular largo puede desplazar la tabla. Limitar tamaño por altura y reservar dos líneas.

### B · Cuaderno de campo

**Gesto.** 118 como número de lámina entre dos marcas de registro. Tipos de trazo uniforme, regla de avance y lectura de la selección en columna lateral. Papel `#F4F7F1`, tinta `#123D36`, verde oscuro `#075A48` y amarillo `#F1D765`. Probar IBM Plex Sans y Plex Mono. Las marcas numéricas facilitan la proyección en clase.

**Ventaja.** Estado de ronda y selección no compiten por espacio. **Riesgo.** Una columna fija reduce las celdas. Convertirla en pie en pantallas estrechas.

### C · Gabinete de elementos

**Gesto.** 118 en gran contraste con un pequeño sello circular. Cabecera centrada y una ficha coleccionable horizontal que anticipa el progreso. Papel rosado `#FCF6F2`, berenjena `#442641`, ciruela `#713457` y albaricoque `#F7C693`. Probar Fraunces y Atkinson Hyperlegible. Una línea une la casilla con su información al revelar.

**Ventaja.** Crea continuidad entre jugar y coleccionar. **Riesgo.** No permitir que el valor decorativo de una ficha sugiera su rareza antes de confirmar.

**Decisión aprobada.** A para el primer ensayo por el ancho útil y la jerarquía de la pregunta. Medir con las tres la localización del yodo, el cambio de selección, la identificación de una casilla gastada y el espacio disponible al traducir. La versión implementada usa el logotipo numérico enmarcado, Source Serif 4, Source Sans 3, marfil y rojo teja. Los colores de familia desaparecen en las preguntas que evalúan esa clasificación.

## Sistema común y comportamiento

### Tablero y espacio

Usar 18 columnas y 7 periodos. Mantener el salto entre grupos 2 y 13 de los primeros periodos y el helio en el grupo 18. Dos referencias a las series 57–71 y 89–103 enlazan filas separadas de 15 elementos. La referencia nunca selecciona un elemento. Los 118 elementos se presentan una sola vez. Un encabezado contextual informa de ayudas ocultas sin revelar sus valores.

En 1366 × 768 proponer 52 px de cabecera, 96 de pregunta, 490 de tabla y 86 de controles, con 44 px de margen total. Celdas de aproximadamente 44–46 px de alto, símbolos de 18–22 px. En 1920 × 1080 dejar respirar el conjunto sin alejar controles. Priorizar una pregunta completa. Si el usuario amplía texto, permitir desplazamiento natural.

En móvil, conservar coordenadas y ofrecer tablero ampliable con controles más, menos y ajustar, desplazamiento en ambos ejes y lista alternativa por campos visibles. Desactivar selección accidental al arrastrar. Un toque selecciona y otro control confirma. Garantizar acceso a todas las filas sin pinza ni gestos complejos.

### Estados redundantes

| Estado | Señal que también funciona en monocromo |
|---|---|
| Disponible y bajo puntero | Contorno fino que gana grosor. Sin depender del puntero. |
| Foco y selección | Anillo exterior contrastado para foco. Casilla rellena con marca y nombre en el panel para selección. |
| Confirmado y utilizado | Recibo de envío y después trama diagonal con etiqueta «Usado». |
| Fuera del dominio | Casilla atenuada con guion y motivo accesible, distinta de «Usado». |
| Acierto y fallo | Marca de verificación o cruz, texto y puntos. |
| Otra válida y alta rareza | Borde doble y etiqueta consultable. Mostrar rango solo al revelar. |

### Interacción inclusiva

Una parada de tabulación entra al tablero. Flechas recorren vecinos siguiendo filas y columnas, saltan huecos y conectan las series. Inicio y Fin recorren la fila. Espacio o Intro selecciona, Escape cancela y Tab llega a confirmar. Anunciar nombre permitido, posición autorizada, estado y resultado mediante texto accesible. Evitar 118 paradas obligatorias y anuncios cada segundo.

Objetivos WCAG 2.2 AA de 4,5 a 1 en texto normal, 3 a 1 en texto grande y señales de interfaz, blancos de al menos 24 px y preferentemente 44 px. Respetar enfoque visible, alto contraste y reducción de movimiento. Revelación breve de 150–220 ms, sustituible por cambio inmediato. Sonido desactivable, sin destellos ni cuenta atrás obligatoria en práctica.
