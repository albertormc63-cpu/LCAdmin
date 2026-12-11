# LOS CARO - SISTEMA
## Actualización de continuidad — Backend y ciclo de vida
**Fecha:** 10 de diciembre de 2026

> Esta actualización complementa el `PLAN_MAESTRO_LOS_CARO_SISTEMA.md`.
> Debe integrarse al documento maestro conservando sus secciones anteriores.
> Los estados distinguen lo que el usuario confirmó localmente de lo que aún
> está pendiente de implementar o verificar.

---

## 1. Estado del backend

Se mantiene la estructura actual del backend dentro de `api/`. La posible
reorganización futura del repositorio en carpetas independientes como
`backend/`, `frontend/` y `deploy/` queda como tema para evaluar cuando exista
un frontend y más componentes. No se realizará una reorganización anticipada.

### Configuración y seguridad

- El usuario verificó que el archivo `.env` real no fue subido al repositorio.
- El único archivo de variables de entorno publicado es `api/.env.example`.
- `api/src/config/env.ts` centraliza la lectura y validación de variables.
- Se identificó que `PORT` debe conservar el valor predeterminado `3000` cuando
  no esté definido en el entorno. La corrección propuesta fue usar
  `process.env.PORT ?? "3000"` antes de convertirlo a número.

## 2. Ciclo de vida de Fastify y PostgreSQL

Se acordó el siguiente diseño:

| Archivo | Responsabilidad |
|---|---|
| `server.ts` | Iniciar Fastify, escuchar señales del sistema y solicitar el apagado. |
| `app.ts` | Construir Fastify, registrar rutas/plugins y coordinar el hook `onClose`. |
| `db/dbConnection.ts` | Crear el cliente PostgreSQL, exponer Drizzle y ofrecer una función para cerrar el cliente. |

### Cierre de PostgreSQL

El cliente `postgres` se mantiene encapsulado en `dbConnection.ts`.
Además de exportar `db` (Drizzle), el módulo ofrece una función asíncrona que
ejecuta `sqlConnection.end()`.

**Nombre real de la función:** confirmar en el código local antes de integrar
o copiar ejemplos posteriores. En la versión compartida en esta conversación
el usuario mostró `cerrarConnection()`.

### Hook `onClose`

El usuario informó que agregó el hook `onClose` a `app.ts` y que
`npm run typecheck` terminó correctamente.

El hook llama a la función de cierre de PostgreSQL. Cuando se ejecuta
`app.close()`, Fastify realiza su cierre y ejecuta los hooks registrados.

**Estado:** confirmado por el usuario en su entorno local; pendiente de una
prueba de ejecución del apagado completo.

### Señales del proceso

- `SIGINT`: señal que normalmente se recibe al presionar `Ctrl + C` en la terminal.
- `SIGTERM`: solicitud de terminación enviada por otro proceso o por el sistema.
- Ambas deben iniciar la misma rutina de apagado ordenado.
- Se propuso proteger la rutina con una bandera `cerrando` para impedir que dos
  señales provoquen dos cierres simultáneos.
- La rutina llama a `app.close()`, que dispara `onClose` y libera la conexión
  PostgreSQL.
- Se propone usar `process.exitCode` para establecer el resultado final sin
  terminar abruptamente el proceso.

**Estado:** propuesta de implementación compartida para `server.ts`;
pendiente de que el usuario la aplique y ejecute las pruebas.

## 3. WebSockets: decisión de arquitectura futura

Se mantiene WebSockets como tecnología prevista para notificaciones en tiempo
real entre los integrantes. No forma parte de la implementación actual.

Casos de uso previstos:
- Avisar cuando se agregue una nueva maqueta o audio.
- Notificar cambios en la letra vigente.
- Reflejar cambios de estado de un corrido.
- Actualizar vistas cuando se agreguen corridos a una tanda.

REST seguirá siendo el mecanismo para operaciones habituales. WebSockets se
estudiará e integrará cuando exista una necesidad funcional concreta. No se
requiere edición colaborativa carácter por carácter en la primera versión.

## 4. Criterios de verificación pendientes

Cuando se aplique el cambio en `server.ts`, verificar:

1. Ejecutar `npm run typecheck` desde `api/`.
2. Iniciar la API y comprobar que responde la ruta `GET /`.
3. Detenerla con `Ctrl + C` y revisar los logs de apagado.
4. Confirmar que el hook `onClose` se ejecuta y que PostgreSQL se cierra.
5. Si es posible, probar también el comportamiento ante `SIGTERM`.
6. Confirmar que una señal repetida no provoca una segunda rutina de cierre.

No considerar el ciclo de vida terminado hasta completar estas pruebas.

## 5. Siguiente paso de trabajo

1. Aplicar y revisar el cambio de `server.ts`.
2. Ejecutar `typecheck` y pruebas de arranque/apagado.
3. Actualizar el documento maestro con el resultado real de las pruebas.
4. Continuar con la siguiente sección de la Etapa 3 del backend, respetando el
   método acordado: objetivo, diseño, decisiones, implementación autorizada,
   verificación y documentación.

---

**Nota de control documental:** esta actualización no modifica el repositorio
ni sustituye el documento maestro. Es un complemento descargable para integrar
en `api/docs/PLAN_MAESTRO_LOS_CARO_SISTEMA.md` una vez confirmados los cambios.
