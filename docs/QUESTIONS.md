# Diez preguntas bilingües verificadas

## Banco del prototipo

El [banco bilingüe de fase 2](../src/content/questions.ts) contiene los 100 enunciados y explicaciones operativos. Las fichas siguientes son los diez ejemplos originales de planificación. Para jugar se acortaron algunas frases sin alterar sus conjuntos válidos. El [patrón de comprobación](../tests/unit/reference.json) conserva las cien listas por orden de ID. No se ha aprobado ninguna para competición.

## Símbolos y composición

**Muestra de planificación v1.** Todas las listas son exhaustivas para su enunciado. El número anterior a cada símbolo es Z. Se permite elegir cualquiera de los 118 elementos. Los límites indicados en el enunciado son parte de la pregunta. La comprobación de datos está documentada en [Fuentes](SCIENTIFIC_SOURCES.md). La aprobación editorial para competir sigue pendiente.

### Q01 · Inicial · Símbolos

**ES** · Elige un elemento cuyo símbolo químico oficial actual tenga una sola letra.

**EN** · Choose an element whose current official chemical symbol is just one letter long.

**14 válidas** · 1 H, 5 B, 6 C, 7 N, 8 O, 9 F, 15 P, 16 S, 19 K, 23 V, 39 Y, 53 I, 74 W, 92 U.

**ES** · Solo cuenta el símbolo del elemento. El yodo se representa con I, mientras que el indio se representa con In. D y T identifican isótopos del hidrógeno.

**EN** · Only the element symbol counts. Iodine is I, whereas indium is In. D and T identify isotopes of hydrogen.

**Control** · S1 + S2. Contar caracteres del símbolo canónico. Ocultar símbolos antes de confirmar, mostrar nombres en una lista y en la selección. Los términos de búsqueda ocultos tampoco se pueden usar.

### Q02 · Inicial · Lectura de fórmulas

**ES** · Elige un elemento que aparezca en al menos una de estas fórmulas, NaHCO₃ o CaCO₃.

**EN** · Choose an element that appears in at least one of these formulas, NaHCO₃ or CaCO₃.

**5 válidas** · 1 H, 6 C, 8 O, 11 Na, 20 Ca.

**ES** · NaHCO₃ contiene sodio, hidrógeno, carbono y oxígeno. CaCO₃ añade calcio a la lista. El subíndice 3 indica cuántos átomos de oxígeno hay por unidad de fórmula.

**EN** · NaHCO₃ contains sodium, hydrogen, carbon and oxygen. CaCO₃ adds calcium to the list. The subscript 3 counts oxygen atoms per formula unit.

**Control** · S1 + S2. Separar símbolos por mayúscula y minúscula y tomar la unión. Na cuenta como un símbolo. No aceptar N. Mantener símbolos visibles.

## Leer la tabla

### Q03 · Inicial · Periodos

**ES** · Elige un elemento del tercer periodo de la tabla periódica.

**EN** · Choose an element in the third period of the periodic table.

**8 válidas** · 11 Na, 12 Mg, 13 Al, 14 Si, 15 P, 16 S, 17 Cl, 18 Ar.

**ES** · El periodo recorre una fila. El tercero empieza con el sodio y termina con el argón. El potasio ya abre la fila siguiente.

**EN** · A period runs across a row. The third starts with sodium and ends with argon. Potassium starts the next row.

**Control** · S1 + S2. Periodo = 3. Ocultar etiquetas de periodo, masa y Z. La posición espacial se conserva como apoyo intencionado.

### Q04 · Intermedio · Grupos

**ES** · Elige un elemento del grupo 17 de la tabla periódica.

**EN** · Choose an element in Group 17 of the periodic table.

**6 válidas** · 9 F, 17 Cl, 35 Br, 53 I, 85 At, 117 Ts.

**ES** · Es la columna situada inmediatamente antes del grupo 18. El teneso pertenece al grupo 17, aunque no se conozcan experimentalmente todas sus propiedades.

**EN** · This is the column immediately before Group 18. Tennessine belongs to Group 17 even though some of its properties have yet to be measured.

**Control** · S1 + S2. Grupo = 17 bajo numeración de 1 a 18. Ocultar números de grupo y colores de familia. No deducir reactividad ni estado físico a partir de la posición.

### Q05 · Intermedio · Estado físico

**ES** · Entre los elementos con Z de 1 a 36, elige uno cuya sustancia simple en su forma estable sea gaseosa a 25 °C y 1 atm.

**EN** · Among elements with Z from 1 to 36, choose one whose stable elemental form is a gas at 25 °C and 1 atm.

**9 válidas** · 1 H, 2 He, 7 N, 8 O, 9 F, 10 Ne, 17 Cl, 18 Ar, 36 Kr.

**ES** · En estas condiciones el cloro está como Cl₂ gaseoso, mientras que el bromo está como Br₂ líquido. Se elige el elemento, no la fórmula de la molécula.

**EN** · Under these conditions chlorine is Cl₂ gas, whereas bromine is liquid Br₂. Select the element rather than the molecular formula.

**Control** · S1 + S3. 298,15 K y 101 325 Pa. Considerar H₂, N₂, O₂, F₂ y Cl₂ y los cuatro gases monoatómicos del intervalo. Ocultar estado y color de familia.

## Estructura e ionización

### Q06 · Intermedio · Estructura atómica

**ES** · Elige un elemento cuyos núcleos tengan más de 20 protones y como máximo 30.

**EN** · Choose an element whose nuclei contain more than 20 protons and at most 30.

**10 válidas** · 21 Sc, 22 Ti, 23 V, 24 Cr, 25 Mn, 26 Fe, 27 Co, 28 Ni, 29 Cu, 30 Zn.

**ES** · Z es el número de protones. Cambiar la carga del átomo no lo modifica. El calcio queda fuera por tener 20 y el zinc entra por tener 30.

**EN** · Z is the proton count. Changing the charge of an atom does not change Z. Calcium has 20 and is excluded, while zinc has 30 and qualifies.

**Control** · S1 + S2. Aplicar 20 < Z ≤ 30. Ocultar Z y masa.

### Q07 · Avanzado · Configuración electrónica

**ES** · Elige un elemento del periodo 4 cuyo átomo neutro aislado tenga exactamente un electrón 4s en su configuración fundamental.

**EN** · Choose a Period 4 element whose isolated neutral atom has exactly one 4s electron in its ground-state configuration.

**3 válidas** · 19 K, 24 Cr, 29 Cu.

**ES** · Tras el núcleo electrónico de argón, K tiene 4s¹, Cr tiene 3d⁵ 4s¹ y Cu tiene 3d¹⁰ 4s¹. En este intervalo los demás tienen 4s².

**EN** · Beyond the argon core, K has 4s¹, Cr has 3d⁵ 4s¹ and Cu has 3d¹⁰ 4s¹. The others in this period have 4s².

**Control** · S1 + S4. Comprobar los 18 átomos neutros de K a Kr. Ocultar configuración y colores. No extrapolar a iones.

### Q08 · Avanzado · Propiedades atómicas

**ES** · De los primeros 20 elementos, elige uno cuya primera energía de ionización supere 14 eV para el átomo neutro gaseoso en estado fundamental.

**EN** · Among the first 20 elements, choose one whose first ionization energy exceeds 14 eV for a neutral gas-phase atom in its ground state.

**5 válidas** · 2 He, 7 N, 9 F, 10 Ne, 18 Ar.

**ES** · Se mide la energía para retirar el primer electrón. El nitrógeno supera el corte con unos 14,53 eV. El oxígeno, con unos 13,62 eV, queda fuera.

**EN** · This measures the energy needed to remove the first electron. Nitrogen is above the cutoff at about 14.53 eV. Oxygen falls below it at about 13.62 eV.

**Control** · S4. Comparar valores sin redondear para Z ≤ 20. Ocultar energías y colores.

## Dos retos de experto

### Q09 · Experto · Excepciones a una tendencia

**ES** · En los periodos 2 y 3, elige un elemento cuya primera energía de ionización sea menor que la del elemento inmediatamente anterior del mismo periodo. Considera átomos neutros gaseosos en estado fundamental.

**EN** · In Periods 2 and 3, choose an element whose first ionization energy is lower than that of the preceding element in the same period. Consider neutral gas-phase atoms in their ground states.

**4 válidas** · 5 B, 8 O, 13 Al, 16 S.

**ES** · Al pasar de Be a B y de Mg a Al se empieza a ocupar un subnivel p. Al pasar de N a O y de P a S se forma el primer par de electrones en un orbital p de la capa externa. En esos pasos baja la energía necesaria para retirar un electrón.

**EN** · From Be to B and Mg to Al, a p subshell starts filling. From N to O and P to S, the first pair forms in an outer p orbital. At these steps it takes less energy to remove an electron.

**Control** · S1 + S4. Comparar los siete pares contiguos de cada periodo. Li y Na carecen de predecesor en su fila. Ocultar energía y configuración.

### Q10 · Experto · Historia de los nombres

**ES** · Elige un elemento cuyo nombre derive directamente del topónimo sueco Ytterby.

**EN** · Choose an element named directly after the Swedish place Ytterby.

**4 válidas** · 39 Y, 65 Tb, 68 Er, 70 Yb.

**ES** · Itrio, terbio, erbio e iterbio comparten este origen. Que un mineral proceda de esa localidad no basta para que el nombre de un elemento derive de ella.

**EN** · Yttrium, terbium, erbium and ytterbium share this origin. Finding a mineral there does not by itself mean that an element was named after the place.

**Control** · S1 + S5. Revisar la etimología y excluir coincidencias de lugar de hallazgo. Ocultar etimología, mapa y fuentes hasta la revelación. Conservar los nombres como parte de la pista lingüística.

**Límite común.** La comprobación de los conjuntos no sustituye la revisión docente de dificultad, redacción y equivalencia cultural. Los diez ejemplos son públicos y adecuados para ensayo. Cualquier uso en un banco cerrado exige ítems diferentes.
