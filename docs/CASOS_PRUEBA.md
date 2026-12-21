# Casos de prueba funcionales — Prototipo UPG-FIS

**Fecha de ejecución:** 18/12/2026 · **Entorno:** modo demostración (`frontend/index.html`) en Chrome/Edge.  
**Resultado global:** 12/12 casos satisfactorios.

| N.º | Caso de prueba | Pasos | Resultado esperado | Estado |
|---|---|---|---|---|
| CP-01 | Inicio de sesión válido | Ingresar MG-2026-014 / 1234 | Accede como maestrando al panel | OK |
| CP-02 | Credenciales inválidas | Ingresar código inexistente | Mensaje “Credenciales inválidas” | OK |
| CP-03 | Cuenta bloqueada | Ingresar MG-2026-022 | Acceso denegado por estado bloqueado | OK |
| CP-04 | Visualización de notas | Menú Info. académica → Notas | Listado de 5 asignaturas con U1 y promedio | OK |
| CP-05 | Asistencia | Menú Inasistencias | Muestra 6.3 % de faltas y registro de sesiones | OK |
| CP-06 | Plan de estudios | Menú Plan de estudios | Mallas de los ciclos I–III con créditos | OK |
| CP-07 | Pagos | Menú Pagos | 5 cuotas, 1 pendiente, importes correctos | OK |
| CP-08 | Matrícula — pago | Menú Matrícula → Verificar pago | Paso 1 completado y selección habilitada | OK |
| CP-09 | Matrícula — selección | Seleccionar 5 asignaturas y finalizar | Estado “CONFIRMADA” y ficha con 19 créditos | OK |
| CP-10 | Aula virtual y tareas | Menú Aula virtual → Tareas | Listado de tareas con estados y nota | OK |
| CP-11 | Administración de usuarios | Ingresar ADM-0003 → crear usuario | Usuario nuevo en la tabla y registro en auditoría | OK |
| CP-12 | Mesa de ayuda | Ingresar SOP-0001 → crear ticket y marcar resuelto | Ticket creado y estado actualizado | OK |

## Observaciones
- Las operaciones del modo demo persisten en `localStorage`; la API PHP ofrece los mismos recursos REST para el entorno XAMPP.
- La verificación de prerrequisitos y de cruces de horario se representa en los mockups (Anexo 7); en el prototipo, el flujo de matrícula controla el pago, la habilitación y la selección de cinco asignaturas (19 créditos) antes de confirmar, mientras que la validación automática de prerrequisitos y cruces queda prevista como regla de negocio (RN-03) para la versión desplegada.

## Evidencias
Capturas disponibles en `../EVIDENCIAS/` y archivo original de mockups `Portal del Maestrando · Posgrado FIS.html`.

## Pruebas de la versión React + API PHP + MySQL (XAMPP)

**Fecha de ejecución:** 21/12/2026 · **Entorno:** XAMPP (Apache 2.4.58, PHP 8.2.12, MariaDB 10.4.32), frontend React 18 con Vite 6 en `http://localhost:5173/react.html` y base `upg_fis_academico`.
**Resultado global:** 14/14 casos satisfactorios.

| N.º | Caso de prueba | Acción / endpoint | Resultado esperado | Estado |
|---|---|---|---|---|
| CA-01 | Inicio de sesión válido (API) | POST `?login` con MG-2026-014 / 1234 | HTTP 200 con datos del maestrando | OK |
| CA-02 | Contraseña incorrecta | POST `?login` con MG-2026-014 / 0000 | HTTP 401 "Credenciales invalidas" | OK |
| CA-03 | Cuenta bloqueada | POST `?login` con MG-2026-022 / 1234 | HTTP 403 "Cuenta no activa" | OK |
| CA-04 | Hash de contraseña | Alta de usuario y consulta en MySQL | `clave_hash` bcrypt (60 caracteres), no texto plano | OK |
| CA-05 | Alta y baja de usuario | POST `?usuarios` y DELETE `?usuarios/CODIGO` | HTTP 201 y 200; usuario eliminado | OK |
| CA-06 | Bloqueo y activación | PUT `?usuarios/CODIGO` | HTTP 200; login 403 y luego 200 | OK |
| CA-07 | Consulta de cursos | GET `?cursos` | 14 cursos con tildes correctas | OK |
| CA-08 | Actualización de curso | PUT `?cursos/A101` | HTTP 200; datos del curso conservados | OK |
| CA-09 | Notas del maestrando | GET `?notas&codigo=MG-2026-014` | 5 notas con nombre del curso | OK |
| CA-10 | Registro/actualización de nota | POST `?notas` | HTTP 200; sin duplicados (clave única) | OK |
| CA-11 | Matrícula y pagos | GET `?matricula` y `?pagos` con codigo | 5 asignaturas (18 créditos) y 5 cuotas | OK |
| CA-12 | Tickets: alta y estado | POST `?tickets` y PUT `?tickets/T-XXXX` | HTTP 201 y 200; numeración consecutiva | OK |
| CA-13 | Auditoría y reportes | GET `?auditoria` y `?reportes` | Registro de acciones e indicadores | OK |
| CA-14 | Frontend React + MySQL | Abrir `react.html` e iniciar sesión | Panel con 5 asignaturas y 18 créditos desde MySQL | OK |

> Nota: en la versión PHP/MySQL las contraseñas se almacenan con hash bcrypt (`password_hash`/`password_verify`); en el modo demostración (archivo local) se mantiene la clave de prueba `1234`.
