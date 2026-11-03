# Mesa Clara · Sistema Inteligente de Reservas de Restaurante

Aplicación web avanzada construida con **React 19 + JSX**, **Cloudflare D1 / SQLite**, **Next.js / Vite**, y diseño basado en principios de **Usabilidad (Nielsen) & Ergonomía Visual**.

Desarrollada para resolver de manera integral los tres grandes retos en la gestión de reservas de restaurantes: **duplicaciones (overbooking)**, **confusión en horarios y duraciones**, y **gestión en horarios de alta demanda (horas pico)**.

---

## Enlaces del Proyecto y Figma

- **Diseño Figma Editable (17 pantallas y wireframes nativos):**  
  [https://www.figma.com/design/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184](https://www.figma.com/design/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184)
- **Prototipo Figma Navegable e Interactivo:**  
  [https://www.figma.com/proto/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184&starting-point-node-id=4%3A184](https://www.figma.com/proto/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184&starting-point-node-id=4%3A184)
- **Documentación Técnica Completa:**
  - `docs/USABILIDAD.md`: Protocolo formal de pruebas con usuarios simulados (P1, P2, P3), tiempos cronometrados, escala SUS (92.5/100) y mejoras iterativas.
  - `docs/SUSTENTACION.md`: Guion técnico de 8 a 10 minutos dividido para los 3 integrantes con banco de preguntas frecuentes del jurado.
  - `docs/VERIFICACION.md`: Registro de ejecución de las 18 pruebas automatizadas y chequeo de accesibilidad.
  - `docs/FIGMA.md`: Detalle de componentes, flujos y arquitectura de pantallas en Figma.

---

## Funcionalidades Principales Implementadas

### 1. Panel del Administrador (Workspace Central)
- **Mapa Interactivo de Mesas (Floor Plan):** Visualización espacial de las 6 mesas por zonas (*Salón*, *Terraza al aire libre* y *Salón Privado*) con estado dinámico (*Disponible* en verde, *Ocupada* en rojo, *Próxima* en ámbar) e inspección horaria instantánea.
- **Cronograma de Flujo Horario (Timeline):** Gráfico horizontal de ocupación de 12:00 a 23:00 que proyecta reservas por mesa con etiquetas de **Horas Pico** (13:00 - 15:30 y 20:00 - 22:30).
- **Calendario Navegable:** Con selección rápida (*Hoy*, *Mañana*, *Pasado*) e indicadores de afluencia diaria (dots de aforo).
- **Métricas y Estadísticas en Vivo:** Reservas activas, total de comensales en sala, porcentaje de ocupación del salón y mesas habilitadas.
- **Buscador Predictivo y Filtros:** Búsqueda en tiempo real por nombre, teléfono o número de mesa; filtros por turnos (*Almuerzo / Cena*) y zonas.
- **Historial y Cancelaciones Lógicas:** Confirmación de cancelación accesible conservando el registro con badge *Cancelada* en auditoría.
- **Emisión de Comprobantes:** Generación de ticket digital imprimible/PDF con código de confirmación alfanumérico y políticas de tolerancia.

### 2. Portal Interactivo del Cliente (Comensales)
- **Experiencia de Reserva en 4 Pasos Guiados:**
  1. *Paso 1:* Selección táctil de comensales (1 a 8 personas) y fecha con calendario intuitivo.
  2. *Paso 2:* Elección de horario clasificado en turnos (*Almuerzo* y *Cena*) con advertencia de alta demanda.
  3. *Paso 3:* Selección visual de ambiente preferido (*Salón acogedor*, *Terraza exterior*, *Privado exclusivo*) con filtrado automático de mesas disponibles.
  4. *Paso 4:* Datos de contacto, notas especiales para la cocina y confirmación instantánea con comprobante.

### 3. Centro de Control de Usabilidad y Rúbrica IDAT Integrado
- Modal interactivo accesible desde la barra superior y lateral que presenta:
  - Definición de necesidades y retos del restaurante.
  - Resultados detallados de las tareas T1 a T5 con métricas de participantes.
  - Explicación de hooks React (`useState`, `useEffect`, `useRef`) y triggers SQL.
  - Botones para **simular en vivo cada tarea** (T1-T5) con datos precargados para demostración ante el docente.

---

## Arquitectura Técnica: React 19 + SQLite D1

- **Componentes JSX Modulares (`src/App.jsx`):**
  - `Calendar`, `TimelineSchedule`, `TableFloorPlan`, `ClientBookingPortal`, `ReservationForm`, `ReservationList`, `TicketModal`, `UsabilitySuiteModal`.
- **Uso riguroso de Hooks:**
  - `useState`: Estado reactivo de reservas, fecha activa en horario de Perú (`America/Lima`, UTC-5), filtros y modales.
  - `useEffect`: Sondeo periódico cada 5 segundos, resincronización automática con evento `focus`, listener de accesibilidad para tecla `Escape` y trampa de foco.
  - `useRef`: Contador incremental de secuencia para descartar respuestas asíncronas desordenadas (*Race Conditions*).
- **Triple Barrera contra Duplicaciones:**
  1. *Filtro en Cliente:* Función `available()` que descarta cruces antes de que el usuario envíe el formulario.
  2. *Validación en Servidor:* API Route valida formatos, límites de horario e intervalos de 15 minutos.
  3. *Triggers SQL Atómicos en Base de Datos:* Triggers en SQLite (`drizzle/0001_conflict_guard.sql`) que rechazan cualquier colisión a nivel atómico (`409 Conflict`), más control de concurrencia optimista con campo `version`.

---

## Ejecución y Pruebas Locales

```bash
# 1. Ejecutar las 18 pruebas automatizadas de reglas y SQL:
node --test tests/*.test.mjs

# 2. Iniciar el entorno de desarrollo:
npm run dev
# o con pnpm:
pnpm dev
```
Abrir la URL indicada en el navegador (por defecto `http://localhost:3000` o `http://localhost:5173`).
