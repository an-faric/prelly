# Operación y costes

## Fase 3 · Preparación

La [guía del backend](../supabase/README.md) cubre el entorno local, la migración, las variables públicas y los permisos. El envío del código a GitHub conserva el repositorio privado. No configura un alojamiento, un proyecto Supabase remoto ni Google OAuth. Las credenciales y los datos de las pruebas locales quedan fuera del repositorio.

## Presupuesto orientativo

Importes en euros por mes, como **reservas de planificación** para comparar escenarios. No son tarifas de proveedores ni presupuestos comerciales. Sin impuestos, trabajo editorial, desarrollo, revisiones jurídicas, auditoría externa ni dominio. La fase 0 no requiere contratar servicios.

| Escenario | Web y ejecución | Base de datos, identidad y eventos | Correo, registros y copias adicionales | Total propuesto |
|---|---:|---:|---:|---:|
| F1–2 en dispositivo de desarrollo | 0 | 0 | 0 | 0 |
| Demostración estática autorizada | 0–15 | 0 | 0 | 0–15 |
| F3 piloto privado, unas 500 cuentas y 5 000 partidas/mes | 0–25 | 25–50 | 0–15 | 25–90 |
| F4–5 centro, 2 000 cuentas, 20 000 partidas/mes y hasta 5 salas a la vez | 20–60 | 30–120 | 10–40 | 60–220 |

**Volumen.** Cinco rondas por partida implican 25 000 entregas al mes en el piloto y 100 000 en el centro. A modo de sensibilidad, a 1 KB por entrega y sus índices iniciales serían unos 100 MB/mes para el segundo escenario, sin contar copias, sesiones ni registros. Medir filas reales antes de fijar retención.

**Pico.** Cinco salas de 35 jugadores y un anfitrión por sala suman 180 conexiones, además de otras sesiones activas. Con 35 envíos individuales retransmitidos a los 36 dispositivos se generarían hasta 1 260 entregas de eventos por ronda y sala solo para el contador. Limitar a 10 avisos agregados lo reduce a 360. Sumar aperturas, cierres y reconexiones al dimensionar.

**Complejidad.** Media en el prototipo por tabla y accesibilidad. Alta en MVP por contenido bilingüe. Muy alta en servidor y en directo por concurrencia, integridad y plazos. Muy alta en aula por permisos y privacidad. La revisión de 400 preguntas adicionales, a una hipótesis de 1–2 horas por pregunta entre redacción y doble control, añade 400–800 horas fuera del MVP.

**Antes de aprobar gasto.** Recalcular con usuarios activos, transferencia, mensajes, almacenamiento, picos de conexiones, proyectos separados, región y copias. Comprobar condiciones de uso y tarifas en [Vercel](https://vercel.com/pricing) y [Supabase](https://supabase.com/pricing). Acordar un tope y alertas al 50, 80 y 100 %. Si se supera el límite de salas, cerrar nuevas admisiones antes de degradar sesiones activas.

## Ruta de despliegue eventual

**Estado actual.** Hay un prototipo local ejecutable. No se han creado proyectos de proveedor, aplicado migraciones ni publicado un sitio. Este procedimiento es una propuesta para fases posteriores y exige autorización antes de contratar o desplegar.

### De F1 al MVP local

El MVP se prueba desde una exportación estática de Next.js y un HTML autónomo. Las dos ediciones incorporan las fuentes, los datos y las traducciones. No usan IA ni servicios externos. La exportación necesita un servidor HTTP local. El HTML se puede abrir sin instalaciones. El progreso depende del origen, las políticas de almacenamiento del navegador y la conservación de sus datos. Ninguna de las dos ediciones se ha publicado.

### A partir de F3

1. Confirmar región, funciones de tiempo real, derechos de uso del plan, encargados y tratamiento de menores. Presupuestar entornos de prueba y producción separados. No replicar alumnos reales en pruebas.
2. Fijar versiones y ejecutar instalación reproducible, tipos, unidades, revisión del banco, compilación, E2E y controles de accesibilidad y seguridad. Registrar artefacto y versión de esquema.
3. Configurar dominios de retorno, acceso por correo y Google, remitente, cuotas y secretos en el gestor del proveedor. Solo el URL de proyecto y la clave publicable pueden llegar al cliente con RLS habilitada.
4. Tomar copia antes de cada migración. Aplicar primero cambios compatibles y políticas. Ensayar restauración en entorno separado y comprobar aislamiento antes de activar escrituras.
5. Con autorización, liberar progresivamente y verificar sesión, reto, reintento, cierre de sala y exportación con datos de prueba. Medir latencia, errores, reconexiones y coste sin registrar enunciados privados, tokens ni correos.
6. Si falla la integridad, congelar nuevas partidas oficiales, conservar recibos, volver al artefacto anterior compatible y conciliar entregas antes de reabrir. Una restauración con pérdida de eventos requiere autorización e informe.

### Decisiones de operación

Fijar responsables de incidencias científicas y de privacidad, objetivos de pérdida de datos tolerable y tiempo de recuperación, retención y frecuencia de simulacros antes de abrir un piloto con datos reales. El acceso a proveedores, la publicación y un dominio personalizado quedan fuera de la fase actual.
