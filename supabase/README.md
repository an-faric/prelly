# 118 · Backend de la fase 3

La web estática se conecta a Supabase Auth y PostgREST mediante el SDK oficial. Todas las decisiones competitivas se toman en PostgreSQL. El HTML autónomo y la web sin variables conservan el modo invitado. La sincronización del código en GitHub es independiente de la configuración de un proyecto Supabase.

## Preparar el entorno local

1. Instalar Node 24, las dependencias con `npm ci` y Docker. Desde la raíz ejecutar `npx supabase@3.7.0 start`. La configuración de la CLI está en `supabase/config.jsonc`. En una instancia local nueva se aplica la migración incluida. Para una base local ya existente revisar las migraciones y usar `npx supabase@3.7.0 migration up --local`. Evitar reiniciar bases que tengan datos útiles.
2. Consultar `npx supabase@3.7.0 status` y copiar solo la URL local del proyecto y su clave **publishable** en `.env.local`, archivo excluido de Git. La aplicación comprueba el prefijo `sb_publishable_`. No introducir contraseñas de PostgreSQL, secretos OAuth ni claves privilegiadas en variables públicas.
3. Ejecutar `npm run dev` y abrir la web en el puerto 3000. En **Cuenta y liga**, solicitar el enlace con un correo ficticio en el entorno local. Abrir el enlace de Mailpit, puerto 54324, en el mismo navegador para completar PKCE.
4. Sincronizar una partida libre terminada, comprobar su historial en otra sesión con la misma cuenta y cerrar sesión. La importación de invitado es voluntaria. Los guardados en curso, las preferencias del dispositivo y la práctica permanecen locales.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REEMPLAZAR
NEXT_PUBLIC_GOOGLE_LOGIN=false
```

El repositorio no incluye credenciales. Cualquier cambio de estas variables requiere reiniciar el servidor de desarrollo o recompilar la exportación.

## Proyecto remoto

Antes de conectar datos reales, acordar región, privacidad, copias, mantenimiento y política de uso con menores. Revisar la migración en una base de ensayo. En un proyecto autorizado, aplicar la migración mediante el flujo de cambios SQL del equipo. No exponer el esquema `atlas_private` en la API. Configurar el origen de la web como Site URL, limitar las redirecciones permitidas y activar correo con confirmación y un remitente ajustado al uso previsto. Desactivar cuentas anónimas en Auth. El modo invitado es local.

Para Google, configurar el proveedor en Supabase Auth y registrar en Google la URL de retorno que indica ese panel. Los secretos del proveedor se guardan en Supabase. Solo entonces activar `NEXT_PUBLIC_GOOGLE_LOGIN=true` y volver a compilar. El navegador recibe únicamente la URL, la clave publicable y el indicador del proveedor.

## Revisión y competición

El primer acceso crea un perfil privado con alias aleatorio. El jugador puede autorizar o retirar la aparición de su alias en la clasificación entre cuentas. Los perfiles educativos se mantienen ocultos. La asignación de permisos es administrativa y se hace desde SQL con un operador autorizado, después de que exista el perfil. Sustituir cada identificador de ejemplo por el UUID correspondiente y comprobar la fila modificada.

```sql
update atlas_private.profiles set reviewer=true, visible=false
where id = '<uuid-revisor>'::uuid;

update atlas_private.profiles set educational=true, visible=false
where id = '<uuid-educativo>'::uuid;
```

Un revisor puede enviar una pregunta y otra cuenta revisora debe aprobarla. La cola se abre desde **Cuenta y liga → Revisión científica**. La pregunta debe tener los campos siguientes en JSON.

| Campo | Contenido |
|---|---|
| `es`, `en` | Enunciados equivalentes |
| `why_es`, `why_en` | Explicaciones comprobadas |
| `source` | Fuente y condiciones de referencia |
| `hidden` | Lista de ayudas que se ocultan entre `number`, `symbol`, `group`, `period` y `family`. Conservar al menos un identificador. |
| `weights` | Objeto de soluciones con Z como clave de texto y peso editorial entero positivo de hasta cinco cifras. Incluir al menos dos elementos distintos. |

No hay preguntas precargadas en la liga. Se mantiene el banco competitivo separado del banco local descargable. La liga necesita cinco preguntas aprobadas que tengan, respectivamente, al menos 2, 2, 3, 4 y 5 soluciones disponibles en el banco antes de consumir elementos. El servidor elige las últimas posiciones primero. Si no alcanza el banco, el modo local sigue disponible. El contenido aprobado se conserva y cada corrección se tramita como una entrada nueva. Retirar una pregunta en uso anula el día abierto. El panel también permite resolver avisos y anular una fecha denunciada. Una anulación excluye los resultados del historial oficial, los rankings y los cálculos estadísticos futuros.

La liga mantiene historial propio y no alimenta el contador de XP de juego local. Se pueden consultar los resultados anteriores y el detalle del reto del día. La puntuación máxima por partida es 100. Las tablas semanal e histórica suman varias partidas y pueden superar 100 puntos.

## Comprobar la integración

- `npm test` ejecuta PostgreSQL integrado con PGlite. Prueba la migración, acceso entre cuentas, reintentos, baremos, votos comparables, revisión, privacidad y anulación. Los usuarios de prueba y sus preguntas se crean en memoria.
- En la web configurada, probar dos revisores y un jugador desechables. Confirmar que no se puede aprobar contenido propio y que las preguntas pendientes no aparecen. Usar material de prueba solo en una base aislada.
- Jugar una ronda, recargar, comprobar que no se puede repetir un elemento y terminar. Activar y desactivar la visibilidad. El perfil oculto debe desaparecer de las tres tablas. Enviar una incidencia y comprobar su recepción sin datos de identidad.
- Con una segunda sesión de la misma cuenta, consultar colección, historial local sincronizado y resultado de liga. Intentar continuar la liga ya terminada debe devolver el mismo resultado. Cerrar sesión y comprobar el aislamiento del invitado.
