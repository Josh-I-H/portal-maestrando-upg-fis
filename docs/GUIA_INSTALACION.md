# Guía de instalación y ejecución local

## A. Modo demostración (sin instalación)
1. Abra `frontend/index.html` en un navegador (Chrome/Edge).
2. Ingrese con `MG-2026-014` / `1234` (maestrando) o pruebe los portales de docente (`DOC-0042`), administrativo (`ADM-0003`) y soporte (`SOP-0001`), todos con contraseña `1234`.
3. Los cambios se guardan en `localStorage`; use **Restablecer datos demo** para volver al inicio.

## B. Versión React + API PHP + MySQL
### Requisitos
- Node.js 18+ y npm 9+
- XAMPP (Apache + PHP 8+ + MariaDB/MySQL) o equivalentes

### Pasos
1. **Base de datos**
   - Inicie Apache y MySQL en XAMPP.
   - Abra `http://localhost/phpmyadmin` y ejecute `database/schema.sql`.
   - Verifique la base `upg_fis_academico` y sus 13 tablas.
   - Las contraseñas se guardan con hash bcrypt (`password_hash` de PHP); la contraseña de demostración sigue siendo `1234`.
2. **Backend**
   - Copie la carpeta `backend/` dentro de `htdocs/upg_fis/backend/`.
   - Ajuste `DB_USER` y `DB_PASS` en `backend/config.php` si corresponde. Si el puerto 3306 está ocupado por otro MySQL (o las credenciales son distintas), cree `backend/config.local.php` con `<?php return ['port' => '3307'];` sin modificar `config.php`.
   - Pruebe: `http://localhost/upg_fis/backend/api.php?reportes` (debe devolver JSON con indicadores).
3. **Frontend**
   - En `frontend/`, ejecute `npm install` y luego `npm run dev`.
   - El comando abre automáticamente `http://localhost:5173/react.html` (versión React). El archivo `frontend/index.html` sigue siendo el modo demostración.
   - Si la API está en otra ruta, cree `frontend/.env` con: `VITE_API_URL=http://localhost/upg_fis/backend/api.php`
4. **Compilación (opcional):** `npm run build` genera `frontend/dist/` para publicación.

## C. Solución de problemas
| Síntoma | Acción |
|---|---|
| Error de conexión PDO | Verifique que MySQL esté activo, las credenciales en `config.php` y el puerto (`config.local.php`, por defecto 3306). |
| CORS en consola | Confirme que `config.php` envía las cabeceras `Access-Control-Allow-*`. |
| Pantalla en blanco en React | Revise la consola y que `VITE_API_URL` apunte a `api.php`. |
| Datos demo inconsistentes | Pulse **Restablecer datos demo** o vuelva a ejecutar `schema.sql`. |

## D. Regenerar el diagrama entidad-relación desde MySQL
1. Con Apache y MySQL de XAMPP activos (por ejemplo, en el puerto 3307) e instale Pillow (`pip install pillow`).
2. Ejecute `python database/generar_er_mysql.py --port 3307`.
3. El script consulta `information_schema` (tablas, columnas, claves primarias, claves foráneas, restricciones únicas e índices) y sobrescribe `database/ER_Diagrama_upg_fis_academico.png`.

También puede abrir el modelo `database/upg_fis_academico.mwb` directamente con **MySQL Workbench 8.0** (File > Open Model): muestra el diagrama físico con las 13 tablas y las 11 relaciones, y permite editarlo o exportarlo a SQL desde Database > Forward Engineer.
