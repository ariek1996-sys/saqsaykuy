# Despliegue en XAMPP (Apache + PHP + MySQL) · Restaurante Saqsaykuy

Guía rápida para ejecutar y demostrar **Saqsaykuy** en un servidor local **Apache** con base de datos **MySQL / MariaDB** usando **XAMPP** y **phpMyAdmin**.

---

## Arquitectura desplegada en `C:\xampp\htdocs\saqsaykuy`

- **Frontend React SPA (`index.html` + `assets/`):** compilado con Vite (`vite.xampp.config.mjs`) con *code splitting* (`React.lazy`), Redux Toolkit, Context API y consumo de APIs externas vía Axios.
- **Servidor Apache (`.htaccess`):** rutas limpias para la API (`/api/reservations`, `/api/health`), compresión gzip y *fallback* SPA.
- **Backend PHP 8 + PDO (`api/config.php`, `api/reservations.php`, `api/health.php`):** expone `GET`, `POST`, `PUT` y `DELETE` conectados a MySQL con validación en zona horaria `America/Lima`, prevención de solapamientos (`409 Conflict`) y bloqueo optimista por `version`.
- **Base de datos MySQL (`database/saqsaykuy_mysql.sql`):** base `saqsaykuy_db` con tablas `reservations` y `menu_products`, restricciones `CHECK` y triggers `BEFORE INSERT` / `BEFORE UPDATE` (`reservations_no_overlap_insert`, `reservations_no_overlap_update`).

---

## Pasos para iniciarlo y mostrarlo al docente

1. Abre el **Panel de Control de XAMPP** (`C:\xampp\xampp-control.exe`).
2. Haz clic en **Start** en **Apache** y **Start** en **MySQL**.
3. Importa la base de datos (elige una opción):
   - **Opción A (automática por terminal):**
     ```powershell
     pnpm deploy:xampp
     ```
   - **Opción B (visual en phpMyAdmin):**
     1. Abre `http://localhost/phpmyadmin/`
     2. Ve a la pestaña **Importar**
     3. Selecciona `C:\xampp\htdocs\saqsaykuy\database\saqsaykuy_mysql.sql` y haz clic en **Importar**
4. Abre el proyecto en el navegador:
   - **Aplicación Web:** `http://localhost/saqsaykuy/`
   - **Estado Apache + MySQL:** `http://localhost/saqsaykuy/api/health.php`
   - **phpMyAdmin (`saqsaykuy_db`):** `http://localhost/phpmyadmin/`

---

## Comandos útiles tras editar el código

```powershell
# Recompilar el paquete estático para Apache (./dist-xampp)
pnpm build:xampp

# Recompilar, copiar a C:\xampp\htdocs\saqsaykuy e importar SQL en MySQL
pnpm deploy:xampp
```
