# Datos de candidatos y CV

## Qué se almacena

- **Datos de contacto y perfil:** nombre, apellido, correo, teléfono (opcional), dirección (opcional), educación (opcional), experiencia laboral (opcional).
- **CV:** el archivo subido (PDF o DOCX) se guarda en el directorio `uploads/candidates/` del servidor, con un nombre interno único. En base de datos solo se guarda la ruta relativa (`candidates/<nombre-interno>`) y el nombre original del archivo.

## Dónde

- Base de datos PostgreSQL, tabla `Candidate` (ver `prisma/schema.prisma`).
- Ficheros en disco bajo `backend/uploads/candidates/` (no se sirven como estáticos públicos).

## Acceso

- La creación de candidatos y la lectura de autocompletado están bajo `/api/candidates` y pueden protegerse con `RECRUITER_API_KEY` (cabecera `Authorization: Bearer <clave>`). Si la variable no está definida, el acceso queda abierto (típico en desarrollo local).

## Eliminación / retención

- No hay borrado automático en esta iteración. Para cumplir políticas de retención, habría que eliminar el registro en `Candidate` y el fichero en disco asociado a `cvStoredPath` (tarea de administración o futuro endpoint autorizado).

## Registros

- No registrar cuerpos de petición ni contenido de CV en logs de aplicación. Los errores internos se resumen sin exponer datos personales al cliente.
