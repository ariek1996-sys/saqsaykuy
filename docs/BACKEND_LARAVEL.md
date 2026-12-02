# Backend API REST en Laravel 13 · Restaurante Saqsaykuy

Backend profesional en **Laravel 13 (PHP 8.5)** ubicado en `./laravel/`, diseñado para conectarse al mismo frontend React 19 de **Saqsaykuy** sobre **MySQL (XAMPP · `saqsaykuy_db`)**, manteniendo intacto el despliegue en la nube con **Render (Node.js)**.

---

## Arquitectura Implementada (`./laravel/`)

- **Modelos Eloquent (`app/Models/`):**
  - `Reservation`: UUID como clave primaria, scopes (`confirmed()`), generador de código de ticket (`#XXXXXXXX`) y serialización JSON compatible con React (`toApiArray()`).
  - `TableBlock`: gestión de bloqueos de mesas (M1–M6) con motivo y fecha/hora.
  - `MenuProduct`: catálogo de carta (9 platos tradicionales de Saqsaykuy con estado `disponible` / `agotado`).
- **Servicio de Dominio (`app/Services/ReservationDomainService.php`):**
  - Validación de reglas de negocio en zona horaria oficial de Perú (`America/Lima`, UTC-5), detección matemática de solapamientos (`inicioA < finB && inicioB < finA`), verificación de mesas bloqueadas y búsqueda por código de ticket (`#XXXXXXXX` o UUID).
- **Controladores REST (`app/Http/Controllers/Api/`):**
  - `ReservationController`: `GET`, `GET /lookup/{code}`, `POST`, `PUT` (bloqueo optimista por `version`), `PATCH` (bloquear/desbloquear mesas) y `DELETE` (cancelación lógica por `{ id, version }` o `{ code }`).
  - `MenuProductController`: `GET`, `POST`, `PUT /{id}` y `PATCH /{id}/toggle-status`.
  - `HealthController`: `GET /api/health` con diagnóstico de Laravel, PHP y conexión MySQL/SQLite.
- **Migraciones y Seeders (`database/migrations/`, `database/seeders/`):**
  - Tablas `reservations`, `table_blocks` y `menu_products` compatibles con `saqsaykuy_db` en XAMPP/phpMyAdmin.
  - `MenuProductSeeder` (9 platos) y `ReservationSeeder` (reservas demo).
- **CORS (`config/cors.php`):** Habilitado para conectar con el frontend React en `http://localhost:5173` o `http://localhost:3000`.
- **Pruebas Feature PHPUnit (`tests/Feature/SaqsaykuyApiTest.php`):** Suite ejecutable en SQLite `:memory:` sin requerir MySQL iniciado.

---

## Comandos para Ejecutar y Demostrar

### 1. Ejecutar pruebas automatizadas de Laravel (SQLite en memoria)
```powershell
pnpm laravel:test
```

### 2. Migrar y poblar la base MySQL de XAMPP (`saqsaykuy_db`)
*(Con MySQL iniciado en el Panel de Control de XAMPP y la base `saqsaykuy_db` creada en phpMyAdmin)*:
```powershell
pnpm laravel:migrate
```

### 3. Levantar Laravel + React conectados en vivo
En una terminal, inicia el backend Laravel (`http://127.0.0.1:8000`):
```powershell
pnpm laravel:serve
```

En una segunda terminal, inicia el frontend React conectado a la API de Laravel (`http://localhost:5173/index.xampp.html`):
```powershell
pnpm dev:laravel
```

### Endpoints Disponibles
- `GET http://127.0.0.1:8000/api/health`
- `GET http://127.0.0.1:8000/api/reservations`
- `GET http://127.0.0.1:8000/api/reservations/lookup/{code}`
- `POST http://127.0.0.1:8000/api/reservations`
- `PUT http://127.0.0.1:8000/api/reservations`
- `PATCH http://127.0.0.1:8000/api/reservations` *(bloquear / desbloquear mesa)*
- `DELETE http://127.0.0.1:8000/api/reservations` *(cancelación por `{ id, version }` o `{ code }`)*
- `GET http://127.0.0.1:8000/api/menu`
- `POST http://127.0.0.1:8000/api/menu`
- `PUT http://127.0.0.1:8000/api/menu/{id}`
- `PATCH http://127.0.0.1:8000/api/menu/{id}/toggle-status`
