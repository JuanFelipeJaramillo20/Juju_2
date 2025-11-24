# Ejercicio 1 – Diseño del proceso de inscripción y gestión de cursos

## 1. Contexto y problemas del proceso actual

La empresa ofrece cursos de capacitación profesional en línea. Los usuarios deben poder:

- Registrarse y gestionar su perfil  
- Seleccionar uno o varios cursos  
- Pagar con diferentes medios de pago  
- Acceder al contenido  
- Hacer seguimiento de su progreso  
- Presentar evaluaciones y obtener certificado  
- Solicitar soporte y dejar retroalimentación

En el proceso actual se identifican los siguientes problemas:

1. **Correos duplicados**
   - No existe una restricción fuerte para evitar que dos usuarios se registren con el mismo email.
2. **Correos con formato inválido**
   - Se aceptan correos con estructura incorrecta (ej. `juan.com.co`) sin validación de formato.
3. **Estados de pago no validados**
   - La pasarela devuelve estados `1=exitoso`, `2=rechazado`, `3=problema`, pero el sistema actual no los interpreta correctamente.
4. **Medios de pago no validados**
   - No se verifica si el usuario tiene un medio de pago válido configurado antes de iniciar el cobro.
5. **Compra uno a uno**
   - El usuario solo puede comprar un curso a la vez; no existe carrito para agregar múltiples cursos.
6. **Sin seguimiento de progreso**
   - El usuario debe recordar manualmente en qué lección se quedó; la plataforma no registra progreso.
7. **Perfil y certificado desacoplados**
   - Si el nombre o datos del usuario están mal en el perfil, el certificado se genera con esos errores y no hay forma de corregirlos previo a emitirlo.
8. **No se puede quitar un curso antes del pago**
   - Si el usuario añade un curso por error, no lo puede eliminar en la etapa de pago salvo que cierre sesión o salga del flujo.

Estos problemas generan:

- Mala experiencia de usuario  
- Errores de facturación / inscripción  
- Dificultad para hacer soporte y trazabilidad de pagos

---

## 2. Arquitectura propuesta (visión general)

Para soportar el nuevo flujo, se propone una arquitectura **monolito modular** con capas:

- **Capa de presentación**: Frontend web (React u otra SPA) que consume la API.
- **API Backend** (Node.js/Express, por ejemplo) organizada en módulos:
  - `auth` (registro/login, perfil, verificación de email)
  - `courses` (catálogo de cursos y lecciones)
  - `cart` (carrito de compra, agregar/quitar cursos)
  - `orders` (órdenes generadas a partir del carrito)
  - `payments` (integración con pasarela y validación de estados 1/2/3)
  - `enrollments` (inscripciones a cursos)
  - `progress` (seguimiento de lecciones completadas)
  - `certificates` (generación y consulta de certificados)
  - `feedback` (retroalimentación de cursos)
  - `support` (tickets de soporte)
- **Base de datos relacional** (ej. PostgreSQL) con:
  - Tablas normalizadas para usuarios, cursos, órdenes, pagos, inscripciones, progreso, certificados, feedback, soporte.
  - Restricciones de integridad (FK, UNIQUE) para evitar inconsistencia.

Patrón de capas en el backend:

- `controller` → expone endpoints REST  
- `service` → reglas de negocio y orquestación  
- `repository` → acceso a datos  
- `model/domain` → modelos de dominio (User, Course, Order, etc.)

---

## 3. Mapeo de problemas vs. mejoras propuestas

| Problema detectado | Mejora en el nuevo diseño |
|--------------------|---------------------------|
| Correos duplicados | Restricción `UNIQUE` por email en la tabla de usuarios + validación en el registro para devolver error si ya existe. |
| Correos con formato inválido | Validación de formato de email en el formulario y en el backend antes de guardar. |
| Estados de pago ignorados | Módulo `payments` que procesa el webhook (status 1/2/3) y actualiza estados de `orders` (`PAID`, `REJECTED`, `ERROR`). Solo se crean inscripciones cuando el estado es `1`. |
| Medios de pago no validados | Antes de llamar a la pasarela, el servicio de pagos verifica si el usuario tiene un medio de pago válido registrado. Si no, se muestra mensaje y no se inicia la transacción. |
| Compra uno a uno | Módulo `cart` que permite agregar/quitar múltiples cursos, ver resumen y luego crear una sola orden con todos los ítems. |
| Usuario no ve progreso | Módulo `progress` + tabla de `lesson_progress` para marcar lecciones completadas y calcular porcentaje y última lección visitada. |
| No se puede cambiar datos de perfil antes de certificar | El usuario puede editar su perfil (`fullName`, etc.) antes de solicitar el certificado. En la tabla `certificates` se guarda un *snapshot* del nombre (`full_name_snapshot`) usado en ese momento. |
| No puede quitar curso del módulo de pagos | Mientras la orden no se haya creado, el usuario puede eliminar cursos del carrito (`DELETE item`). Solo al confirmar se genera la orden. |

---

## 4. Flujo mejorado (vista de negocio)

> Diagrama de flujo: ver archivo adjunto `Diagrama de flujo` (o la versión en draw.io/Mermaid que ya generaste).

Descripción paso a paso (resumen):

1. **Registro / Login**
   - El usuario llega al sitio, puede iniciar sesión o registrarse.
   - En el registro se valida:
     - Formato de email
     - Unicidad de email
     - Complejidad de contraseña
   - Se envía correo de verificación; solo usuarios verificados pueden comprar.

2. **Gestión de perfil**
   - El usuario accede a su perfil y puede actualizar datos personales.
   - Estos datos se utilizarán para el certificado (snapshot en el momento de emisión).

3. **Selección de cursos y carrito**
   - El usuario navega el catálogo de cursos.
   - Cada curso tiene botón “Agregar al carrito”.
   - El usuario puede:
     - Ver el carrito
     - Aumentar o disminuir cursos
     - Eliminar cursos antes de pagar
   - El carrito es persistente mientras esté en estado `OPEN`.

4. **Validación de medios de pago**
   - Antes de iniciar el pago, el sistema verifica si el usuario tiene un medio de pago registrado.
   - Si no lo tiene, se le redirige a una pantalla para registrar un nuevo método (tarjeta, etc.).

5. **Creación de orden**
   - Al hacer clic en “Ir a pagar”, se crea una **orden** a partir del carrito (`PENDING`).
   - El carrito cambia de estado `CONVERTED` para no usarse de nuevo.

6. **Integración con pasarela de pago**
   - La API llama al módulo `payments` que:
     - Registra intención de pago
     - Redirige a la pasarela con el monto total y referencia de la orden
   - La pasarela procesa el pago y luego envía un **webhook** al backend con:
     - `orderId`
     - `status` (1, 2, o 3)
     - `gatewayReference`
   - El sistema:
     - Registra el `payment`
     - Actualiza el estado de la orden según el status:
       - `1` → `PAID`
       - `2` → `REJECTED`
       - `3` → `ERROR`
     - Si `status = 1`, crea las inscripciones (`enrollments`) para todos los cursos de esa orden.

7. **Acceso al curso**
   - El usuario puede ir a “Mis cursos”.
   - Para cada curso inscrito:
     - Puede ver las lecciones disponibles.
     - El backend valida que el usuario tenga una `enrollment` activa antes de devolver contenido.

8. **Seguimiento de progreso**
   - Cada vez que el usuario completa una lección, el frontend llama a `/me/courses/:courseId/lessons/:lessonId/complete`.
   - El backend registra avance en `lesson_progress` (idempotente).
   - El usuario puede consultar:
     - Total de lecciones
     - Lecciones completadas
     - Porcentaje de avance
     - Última lección completada

9. **Evaluación y certificación**
   - Una vez completado el curso y aprobado el examen:
     - El usuario puede solicitar el certificado.
   - El sistema:
     - Verifica que exista una `enrollment` activa y examen aprobado.
     - Lee el `fullName` actual del usuario.
     - Genera un registro en `certificates` con:
       - `full_name_snapshot`
       - `issued_at`
       - Referencia al intento de examen aprobado.
   - El certificado puede descargarse en PDF (o consultarse desde la plataforma).

10. **Feedback y soporte**
    - Tras completar el curso, se invita al usuario a:
      - Dejar feedback (calificación 1–5, comentario)
      - Crear un ticket de soporte si tuvo problemas (pagos, acceso, contenido).

---

## 5. Diagrama de secuencia

> Diagrama de secuencia: ver archivo `mermaid-diagram-...png` (o el Mermaid que ya tienes).

El diagrama de secuencia detalla principalmente el flujo:

1. El usuario selecciona cursos y los agrega al carrito.  
2. El frontend interactúa con los servicios:
   - `Servicio Carrito` para agregar/quitar cursos.
   - `Servicio Órdenes` para crear la orden desde el carrito.
   - `Servicio Pagos` para iniciar la transacción.
3. La pasarela de pagos:
   - Redirige al usuario para ingresar datos de pago.
   - Envía un webhook al backend con el resultado.
4. El backend:
   - Registra el pago.
   - Actualiza la orden.
   - Crea las inscripciones en `Servicio Inscripciones`.
5. El frontend consulta:
   - Orden actualizada
   - Mis cursos
   - Progreso, etc.

Este diagrama muestra claramente quién habla con quién, en qué orden, y dónde se validan los estados de pago.

---

## 6. Manejo de concurrencia

En la propuesta, la concurrencia se maneja principalmente desde la base de datos y la idempotencia de operaciones críticas:

1. **Registros únicos**
   - `users.email` es único → evita usuarios duplicados.
   - `enrollments (user_id, course_id)` única → un usuario no queda inscrito dos veces al mismo curso.
   - `lesson_progress (user_id, lesson_id)` única → marcar una lección como completada varias veces no crea duplicados.
   - `course_feedback (user_id, course_id)` única → un solo feedback por curso por usuario.

2. **Operaciones idempotentes**
   - Endpoints como “completar lección” y “registrar feedback” usan `ON CONFLICT` para evitar duplicación en condiciones de reintento.

3. **Webhook de pagos**
   - Si la pasarela envía el webhook más de una vez:
     - El sistema registra el pago solo una vez.
     - Al inscribir al usuario, se controlan duplicados mediante las restricciones de `enrollments`.
   - Se puede añadir un control extra de “idempotency key” si se desea en producción.

4. **Transacciones**
   - Operaciones que afectan varias tablas (crear orden + ítems, procesar pago + actualizar orden + crear inscripciones) se pueden envolver en transacciones para garantizar consistencia.

---

## 7. Aspectos de seguridad

Principales aspectos de seguridad contemplados:

1. **Gestión de usuarios y autenticación**
   - Contraseñas hasheadas con algoritmo seguro (p. ej. bcrypt).
   - Autenticación basada en JWT (`Authorization: Bearer …`).
   - Endpoint de registro con:
     - Validación de formato y unicidad de email.
     - Validación de complejidad de contraseña.
   - Verificación de correo electrónico antes de permitir compras.

2. **Autorización por recurso**
   - Solo el usuario dueño de la información puede acceder a:
     - Sus órdenes
     - Sus pagos
     - Sus inscripciones y progreso
     - Sus certificados
     - Sus tickets de soporte
   - En cada endpoint se valida que el `userId` del token coincida con el dueño del recurso.

3. **Integración con pasarela de pagos**
   - Validación de firmas o tokens del webhook de la pasarela.
   - Nunca se almacenan datos sensibles de tarjeta, solo referencias (token/ID) provistas por la pasarela.
   - Validación estricta de los estados de pago (1,2,3) antes de dar acceso al curso.

4. **Validación de entrada**
   - Validación de parámetros y payloads (tipos, rangos, longitudes).
   - Sanitización de input para evitar inyección SQL/XSS del lado del backend.

5. **Protección de información sensible**
   - No se registran contraseñas ni datos de tarjeta en logs.
   - Mensajes de error genéricos hacia el cliente, con detalle solo en logs internos.

---

## 8. Monitoreo y observabilidad

La solución propuesta contempla varios puntos de observabilidad:

1. **Healthcheck**
   - Endpoint `GET /health` que reporta:
     - Estado de la API
     - Conectividad con la base de datos
   - Usado por orquestadores (Docker, Kubernetes) y herramientas de monitoreo.

2. **Logs estructurados**
   - Registro de eventos críticos:
     - Registro y login
     - Creación de órdenes
     - Inicio de pago
     - Recepción del webhook de pagos
     - Generación de certificados
     - Creación de tickets de soporte
   - Logs con:
     - Nivel (`info`, `warn`, `error`)
     - ID de usuario
     - ID de orden / pago / certificado
     - Timestamps

3. **Métricas**
   - Se pueden exportar métricas como:
     - Número de pagos exitosos vs rechazados
     - Tiempo medio entre “crear orden” y “pago exitoso”
     - Número de cursos completados
     - Cantidad de tickets de soporte por tipo
   - Integrables con herramientas como Prometheus + Grafana o similares.

4. **Trazabilidad**
   - Uso de IDs de correlación (por ejemplo, un `requestId` en cada llamada) para cruzar logs entre frontend, backend y pasarela.

---

## 9. Conclusión

La propuesta de flujo y arquitectura:

- Resuelve los problemas identificados en el sistema actual:
  - Validación de correo y unicidad
  - Manejo correcto de estados de pago
  - Carrito para múltiples cursos
  - Seguimiento de progreso
  - Corrección de perfil antes del certificado
  - Posibilidad de quitar cursos antes de pagar
  - Módulos de feedback y soporte
- Introduce buenas prácticas de:
  - Concurrencia e idempotencia
  - Seguridad (JWT, validaciones, snapshots)
  - Monitoreo y trazabilidad

Los diagramas de flujo y de secuencia acompañan esta explicación y permiten visualizar claramente:

- El recorrido completo del usuario desde registro hasta certificado.  
- La interacción entre frontend, backend, pasarela de pagos y módulos internos.
