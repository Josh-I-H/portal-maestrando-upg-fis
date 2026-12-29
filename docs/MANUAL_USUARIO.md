# Manual de usuario — Portal del Maestrando (Prototipo UPG-FIS)

**Versión:** 1.0 · **Fecha:** 18 de diciembre de 2026  
**Usuario objetivo:** maestrandos, docentes, administradores y personal de soporte de la UPG-FIS.

## 1. Acceso
1. Abra el prototipo (modo demo: `frontend/index.html`; versión React: `npm run dev`, que abre `http://localhost:5173/react.html`).
2. Ingrese su **código** y **contraseña** y pulse **Iniciar sesión**.
3. Cuentas de demostración (contraseña `1234`):

| Código | Rol | Permite |
|---|---|---|
| MG-2026-014 | Maestrando | Portal, notas, asistencia, pagos, matrícula, aula virtual |
| DOC-0042 | Docente | Panel docente, mis cursos, estudiantes, notas, asistencia, actas y sílabo |
| ADM-0003 | Administrativo | Panel, usuarios, periodos, matrícula, actas, cursos, reportes y auditoría |
| SOP-0001 | Soporte | Mesa de ayuda y consulta de usuario |

Cada rol tiene su propio menú y solo puede acceder a las secciones que le corresponden.

## 2. Módulo del maestrando
- **Inicio:** resumen de asignaturas, créditos, promedio, accesos directos, próximas sesiones y anuncios.
- **Horario de clases:** sesiones por día y asignatura del ciclo vigente.
- **Notas:** calificaciones por unidad, promedio parcial y descarga de constancia.
- **Inasistencias:** horas dictadas/asistidas, porcentaje de faltas y justificación.
- **Situación académica:** historial por ciclo, créditos aprobados y promedio acumulado.
- **Plan de estudios:** malla por ciclos con créditos, prerrequisitos y avance.
- **Tesis y grado:** etapas del proyecto de investigación.
- **Pagos:** cronograma de pensiones y estado de cada cuota.
- **Aula virtual:** cursos activos, anuncios, fechas importantes, tareas y calificaciones.
- **Matrícula (4 pasos):** pago → habilitación → selección de asignaturas (cálculo de créditos y verificación de cruces) → ficha final.

## 3. Módulo del docente
- **Panel docente:** resumen de cursos asignados, estudiantes activos, actas abiertas y periodo.
- **Mis cursos:** asignaturas a cargo, modalidad, créditos, horario y prerrequisitos.
- **Estudiantes:** nómina de maestrandos matriculados en el curso con acceso a notas y asistencia.
- **Registro de notas:** ingreso y guardado de calificaciones por unidad.
- **Asistencia:** registro de asistencia por estudiante (Asistió, Falta, Justificada).
- **Actas:** estado de actas por curso y cierre de acta.
- **Sílabo y materiales:** contenido por semanas, recursos y publicación de materiales.

## 4. Módulo administrativo (ADESA)
- **Panel general:** indicadores, estado de servicios, alertas y actividad reciente.
- **Usuarios y roles:** crear, bloquear/activar y eliminar usuarios.
- **Periodos y programas:** vigencia de periodos, calendario y plan de estudios.
- **Matrícula:** oferta por asignatura, cupos, observaciones y exportación de nómina.
- **Actas y notas:** supervisar registro de notas/asistencia y editar calificaciones.
- **Cursos y aula virtual:** publicación, plantillas y permisos docentes.
- **Reportes:** generar PDF/Excel de matrícula, nómina, notas, asistencia y actas.
- **Auditoría:** registro de acciones, parámetros del sistema y copias de seguridad.

## 5. Módulo de soporte
- **Mesa de ayuda:** crear tickets por categoría y prioridad, cambiar estado y responder.
- **Consulta de usuario:** buscar por código/nombre, bloquear/desbloquear y ver resumen académico.

## 6. Salida y restauración
Use **Cerrar sesión** para volver al login. **Restablecer datos demo** devuelve la información inicial (solo modo demostración).
