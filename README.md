# Prototipo de Sistema Académico — UPG FIS (UNCP)

Proyecto desarrollado durante las prácticas preprofesionales de **Inga Huamán, Joseph Jesús** (código 2023200625A), conforme al plan *“Implementación de Estrategias de Gestión Documental, Soporte Operativo y Desarrollo de Prototipo de Sistema Académico para la UPG FIS”*.

## Contenido
- `database/schema.sql` — base de datos relacional (MySQL/MariaDB) con 13 tablas y datos de prueba.
- `database/ER_Diagrama_upg_fis_academico.png` — diagrama entidad-relación (13 tablas, 11 claves foráneas) generado por ingeniería inversa desde la base MySQL; se regenera con `python database/generar_er_mysql.py`.
- `database/upg_fis_academico.mwb` — modelo ER de MySQL Workbench (13 tablas, 70 columnas, 11 claves foráneas) listo para abrir con MySQL Workbench 8.0.
- `backend/api.php` + `backend/config.php` — API REST en PHP (PDO) para login, usuarios, cursos, notas, matrícula, pagos, tickets, auditoría y reportes.
- `frontend/index.html` — prototipo funcional de demostración (sin instalación, usa localStorage); su interfaz replica las 29 pantallas de los mockups aprobados.
- `frontend/react.html` + `frontend/src/` — versión React (Vite) conectada a la API PHP, con el mismo diseño visual de los mockups (login y panel del maestrando; las demás secciones del menú abren el prototipo funcional completo con la sesión iniciada); se abre con `npm run dev`.
- `frontend/assets/` — logo institucional y fuentes IBM Plex Sans locales para uso sin conexión.
- `docs/` — manual de usuario, guía de instalación y casos de prueba.
- `../EVIDENCIAS/` — capturas de los mockups y del prototipo.

## Ejecución rápida
Abra `frontend/index.html` con doble clic y use `MG-2026-014` / `1234`. Cada rol tiene su propio portal y menú: maestrando (`MG-2026-014`), docente (`DOC-0042`), administrativo (`ADM-0003`) y soporte (`SOP-0001`), todos con contraseña `1234`. Todos los datos mostrados son ficticios y sirven únicamente para demostrar el funcionamiento.

## Tecnologías
React · PHP 8 · MySQL/MariaDB · XAMPP · Node.js/npm · Git/GitHub · Figma · Postman.
