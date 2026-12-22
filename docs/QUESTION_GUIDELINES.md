# Guía editorial

## Del enunciado al conjunto completo de respuestas

**La unidad de revisión es una versión bilingüe con todas sus soluciones.** Una pregunta debe poder justificarse por un criterio reproducible. Una afirmación como «se usa en electrónica» es demasiado abierta sin definir dispositivo, componente, función y repertorio de referencia.

| Campo conceptual | Criterio de aceptación |
|---|---|
| id, version, created_at, updated_at | ID lógico estable, revisión creciente, fechas UTC. Una modificación sustantiva genera otra versión. |
| question_es, question_en | Misma acción, dominio, unidades, límites y cuantificadores. Conservar Z y símbolos, adaptar decimales. |
| category, difficulty | Una categoría principal para analítica y etiquetas secundarias. Dificultad por razonamiento y ayudas. |
| valid_elements, allowed_elements | Z únicos 1–118. Las válidas son un subconjunto del dominio permitido. Volver a validar tras filtrar una partida. |
| explanation_es, explanation_en, element_explanations | Explicación breve en ambos idiomas y justificación por solución, generable desde evidencia estructurada. Incluir un contraejemplo útil. |
| initial_probabilities | Peso positivo por cada válida, con justificación editorial. La normalización suma uno. Registrar revisión del baremo aparte. |
| hidden_fields | Vetos explícitos para tablero, lista, sugerencias de búsqueda, etiquetas y ayudas. No ocultar la única forma de identificar el elemento. |
| scientific_conditions, references | Especie, carga, estado, intervalo, presión, temperatura y forma cuando proceda. Fuentes por regla o por elemento con edición y localizador. |
| review_status | Borrador, comprobado, aprobado, retirado. Solo la versión aprobada por segunda persona puede competir. |

### Familias de contenido

Reservar categorías para estructura atómica, tabla, propiedades físicas y químicas, vida cotidiana, biología, tecnología, industria, Tierra y medio ambiente, espacio, historia, etimología, geografía, configuración electrónica, razonamiento, condiciones múltiples y curiosidades. Mantener el ID de categoría entre idiomas.

**Lectura de datos.** Aplicar una propiedad verificable a los 118 registros. **Combinación.** Intersectar o unir condiciones y verificar fronteras. **Editorial.** Investigar candidatos y exclusiones documentando el universo cerrado. Si la falta de datos puede cambiar el conjunto, delimitar la pregunta o retirarla.

## Revisión, publicación e incidencias

### Secuencia de trabajo

1. **Delimitar.** Distinguir elemento, sustancia, ion, molécula, compuesto e isótopo. Aclarar si se habla de una propiedad medida o de una predicción. Fijar edición y condiciones antes de buscar candidatos.
2. **Resolver.** Acotar dominio, calcular soluciones, buscar contraejemplos y probar valores en los extremos. Verificar todas las exclusiones. Nunca interpretar «desconocido» como «falso».
3. **Redactar en paralelo.** Comparar ES y EN con la misma tabla. Revisar falsos amigos, nombres locales, decimales, negaciones, comparativos y superíndices. Si depende de ortografía, nombrar explícitamente el idioma de referencia.
4. **Jugar en papel.** Elegir una solución evidente, una sorprendente y un error típico. Comprobar qué ayuda regala el resultado y si la explicación enseña algo útil en los tres casos.
5. **Revisar de forma independiente.** Una segunda persona competente vuelve a resolver sin ver la clave. Guardar discrepancias, resolución, responsable y fecha. Revalidar generador, cobertura y traducciones tras cambios.
6. **Publicar por alcance.** Solo el banco aprobado entra en una competición. Un ejercicio docente cumple validaciones estructurales y lleva su etiqueta privada. Una errata de traducción debe contrastarse con el original antes de decidir si invalida el turno.

### Incidencias

Desde la revelación, adjuntar automáticamente ID, versión, idioma y condiciones relevantes. Permitir indicar «falta una solución», «respuesta discutible», «traducción» o «fuente» y ofrecer texto breve opcional sin datos personales. En local preparar un informe copiable. En línea confirmar únicamente tras persistirlo. El revisor puede suspender la versión, proponer corrección y someterla a segunda revisión.

### Plan de cobertura

En las 30 iniciales buscar variedad entre cuatro dificultades y al menos cinco categorías, con varias preguntas aptas para quinta ronda. Registrar una matriz pregunta × Z para detectar elementos imposibles de descubrir y categorías que desaparecen al limitar a los 20 primeros. Antes de llegar a 100 comprobar frecuencia de aparición, alternativas por configuración, equilibrio ES/EN y dominio alcanzable. Ampliar a 500 por lotes revisados con historial de cambios.
