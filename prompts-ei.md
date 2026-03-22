# IDE utilizado Cursor

# 1 Prompt inicial en el chat de Cursor:

@prompts-ei.md Define en el archivo actual 3 tickets para realizar la siguientes historia de usuario que hay que trabajar:

Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:

Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.

Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.

Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.

Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.

Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.

Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.

Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.

Notas:

La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.

Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:

Implementar la interfaz de usuario para el formulario de añadir candidato.

Desarrollar el backend necesario para procesar la información ingresada en el formulario.

Asegurar la seguridad y privacidad de los datos del candidato.

# Resultado del prompt inicial:

# Tickets — Añadir Candidato al Sistema (ATS)

**Historia de usuario:** Como reclutador, quiero añadir candidatos al sistema ATS para gestionar sus datos y procesos de selección de manera eficiente.

---

## Ticket 1 — Interfaz y experiencia: entrada desde el dashboard, formulario y validación en cliente

**Objetivo:** Implementar la interfaz de usuario para el alta de candidato y la validación básica antes del envío al servidor.

**Alcance:**

- Botón o enlace claramente visible en la página principal del dashboard del reclutador que navegue al flujo de “Añadir candidato”.
- Formulario con campos: nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.
- Selector de archivo para CV en **PDF o DOCX** (con feedback visual del archivo elegido y restricción de tipos en el cliente).
- Validación en cliente: campos obligatorios no vacíos, formato de correo electrónico válido; mensajes de error claros junto a los campos o en resumen accesible.
- Mensaje de confirmación tras envío exitoso (cuando el backend responda OK) indicando que el candidato fue añadido.
- Mensajes de error en fallos de red o respuestas de error del API (texto comprensible para el usuario).
- Diseño **responsive** y uso de patrones accesibles (etiquetas, foco, contraste razonable, navegación por teclado en el formulario).

**Criterios de aceptación cubiertos:** accesibilidad de la función; formulario de ingreso; validación de datos (cliente); carga de documentos (UI); confirmación; errores en UI; accesibilidad y compatibilidad (nivel interfaz); nota de interfaz intuitiva.

**Notas:** Evaluar autocompletado para educación y experiencia laboral (p. ej. datalist o componente que consuma datos existentes) como mejora incremental dentro de este ticket o subtarea opcional.

**Dependencias:** Contrato de API acordado con el Ticket 2 (o mocks hasta integración).

---

## Ticket 2 — Backend: API, persistencia y procesamiento del CV

**Objetivo:** Desarrollar el backend necesario para recibir, validar y almacenar la información del candidato y su documento.

**Alcance:**

- Endpoint(s) REST (o equivalente del proyecto) para crear candidato, incluyendo multipart o flujo acordado para **subida de CV** (PDF/DOCX).
- Validación en servidor: mismos criterios que en cliente (obligatoriedad, email, tipos MIME/extensiones permitidas, tamaño máximo razonable).
- Persistencia del candidato en la base de datos del ATS según el modelo del dominio (campos de contacto, educación, experiencia, referencia al archivo almacenado).
- Almacenamiento seguro del archivo (ruta privada, bucket, etc., alineado con el Ticket 3).
- Respuestas HTTP coherentes: éxito con datos mínimos necesarios para la UI; errores con códigos y cuerpos que permitan al frontend mostrar mensajes adecuados.

**Criterios de aceptación cubiertos:** validación de datos (servidor); persistencia y procesamiento del formulario; soporte real de carga de CV; base para confirmación y errores correctos end-to-end.

**Dependencias:** Esquema de datos y política de almacenamiento de ficheros acordada con seguridad (Ticket 3).

---

## Ticket 3 — Seguridad, privacidad y endurecimiento transversal

**Objetivo:** Asegurar la seguridad y privacidad de los datos del candidato y cerrar brechas entre UI y backend.

**Alcance:**

- Protección de datos personales: acceso acotado al recurso de candidatos y CV (autenticación/autorización del reclutador según el modelo del proyecto).
- Almacenamiento de CV con permisos restringidos; evitar exposición pública directa de URLs si aplica; considerar antivirus/escaneo según política del entorno.
- HTTPS en entornos desplegados; no registrar datos sensibles en logs en claro.
- Revisión de cabeceras y CORS si el front y back están separados.
- Completar accesibilidad y compatibilidad: pruebas en navegadores principales y ajustes finos (lectores de pantalla, tamaños táctiles).
- Documentación breve interna: qué datos se guardan, dónde y cómo se revoca/borra si el producto lo requiere.

**Criterios de aceptación cubiertos:** seguridad y privacidad; refuerzo de errores y excepciones (mensajes seguros, sin filtrar detalles internos); accesibilidad y compatibilidad (cierre).

**Dependencias:** Tickets 1 y 2 desplegados o en rama integrada para pruebas E2E.

---

## Resumen de reparto

| Ticket | Enfoque principal |
|--------|-------------------|
| 1 | UI, formulario, validación cliente, subida en UI, mensajes, responsive/a11y |
| 2 | API, validación servidor, BD, almacenamiento de CV |
| 3 | Seguridad, privacidad, endurecimiento y cierre de calidad |


# 2 Prompt
Genera un imput para pedirte que empieces a planificar y ejecutar los tickets

# Prompt sugerido

Actúa sobre los 3 tickets definidos en prompts-ei.md (historia: añadir candidato al ATS).

Fase 1 — Planificación: revisa el repositorio (frontend, backend, modelo de datos, auth si existe) y elabora un plan breve por ticket: tareas concretas, archivos o módulos probables, dependencias entre tickets y riesgos.

Fase 2 — Ejecución: implementa en orden lógico (Ticket 2 puede anticipar contratos API; integra con Ticket 1), cumpliendo los criterios de aceptación de cada ticket.
Al terminar cada ticket, resume qué quedó hecho y qué falta para el siguiente. Si algo del diseño no encaja con el código existente, propón el mínimo cambio coherente con el proyecto.

![Añadir Candidato](./image.png)