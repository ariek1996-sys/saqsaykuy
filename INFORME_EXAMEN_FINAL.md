# INFORME DE EXAMEN FINAL

**Institución:** Instituto de Educación Superior IDAT  
**Unidad Didáctica:** Desarrollo de Aplicaciones Web Frontend con React  
**Proyecto:** Sistema Web Gastronómico, Gestión de Reservas en Tiempo Real y Analítica Operativa — *Restaurante Saqsaykuy*  
**Versión del Software:** 2.0.0 (React 19 · Redux Toolkit · Context API · Fetch/Axios · SQLite/MySQL)  
**Repositorio Oficial:** [https://github.com/ariek1996-sys/saqsaykuy](https://github.com/ariek1996-sys/saqsaykuy)  
**Fecha de Presentación:** Diciembre de 2026  

---

## 1. Integrantes — Nombres y Responsabilidades

| Integrante | Rol en el Proyecto | Responsabilidades Principales |
| :--- | :--- | :--- |
| **Diego [Apellidos]** | **Líder Técnico & Arquitecto Frontend React** | • Diseño de la arquitectura modular en React 19 + JSX (`src/components/`, `src/context/`, `src/store/`, `src/services/`).<br>• Gestión global de estado con **Context API** (3 contextos especializados) y **Redux Toolkit + Reselect**.<br>• Motor matemático anti-overbooking (`src/reservations.mjs`), consumo de APIs (**Fetch API** y **Axios** con *Retry* y `AbortController`).<br>• Plano arquitectónico interactivo de mesas, optimización (*Code Splitting* con `React.lazy`) y despliegue dual (Render Cloud y XAMPP Apache/PHP/MySQL). |
| **[Nombre de Integrante 2]** | **Diseñador UI/UX & Especialista en Figma** | • Creación de la identidad visual de *Saqsaykuy*, paleta cromática andina y tokens de diseño.<br>• Elaboración de wireframes estructurales de baja y media fidelidad (escritorio y móvil 390 px).<br>• Construcción del prototipo interactivo navegable en Figma con flujos completos y microinteracciones (`Dissolve 180 ms`).<br>• Validación de diseño responsivo (*mobile-first*) y cumplimiento de accesibilidad WCAG 2.1 AA/AAA. |
| **[Nombre de Integrante 3]** | **Analista Funcional, QA & Documentación** | • Levantamiento de requerimientos funcionales del restaurante (administración, 4 reportes clave y comensales).<br>• Diseño y ejecución del protocolo de pruebas de usabilidad (tareas T1–T5, puntuación SUS 92.5/100 y ciclo iterativo de mejoras).<br>• Validación de la suite de **29 pruebas automatizadas** (reglas de negocio, cancelación por código, triggers SQL, Redux Toolkit, Fetch y Axios).<br>• Redacción del informe final, recopilación de evidencias visuales y guion de sustentación oral. |

---

## 2. Descripción del Proyecto

### 2.1 Visión General
**Saqsaykuy** *(del quechua: "saciar el apetito", "comer a gusto")* es una aplicación web *full-stack* moderna orientada a digitalizar de forma integral la experiencia de un restaurante de alta cocina peruana tradicional ubicado en **Barranco, Lima**.

A diferencia de una página informativa estática, el proyecto integra bajo una sola aplicación **SPA (Single Page Application)** en React 19 dos ecosistemas sincronizados en tiempo real contra una base de datos relacional compartida:

1. **Portal Público del Comensal:** Vitrina gastronómica con identidad visual peruana, catálogo interactivo de platos con disponibilidad actualizada desde cocina, flujo guiado de reserva con validación de horarios y feriados nacionales, pasarela de pago de garantía (Yape/Plin, Visa/Mastercard y Pago en Local) y emisión de ticket digital imprimible.
2. **Panel de Administración (Backoffice):** Centro de control operativo protegido por sesión que concentra KPIs ejecutivos, alerta proactiva de feriados peruanos de alta demanda, administración de la carta en tiempo real, plano arquitectónico interactivo de mesas por salones, calendario de agenda y tablero de reportes gerenciales.

```mermaid
flowchart LR
    subgraph Cliente["Portal Público (Comensal)"]
        A["Inicio y Ambientes"] --> B["La Carta (Filtros en Vivo)"]
        B --> C["Modal de Reserva<br/>(Hora Punta y Feriados)"]
        C --> D["Pasarela de Garantía<br/>(Yape / Tarjeta / Local)"]
        D --> E["Ticket Digital PDF"]
    end

    subgraph Nucleo["Arquitectura Frontend React 19"]
        CTX["Context API<br/>(Auth · Modal · UI)"]
        RDX["Redux Toolkit + Reselect<br/>(reservations · menu · externalApi)"]
        FETCH["Fetch API + AbortController"]
        AXIOS["Axios + Retry + AbortController"]
    end

    subgraph Backend["Persistencia y Servicios"]
        API["API REST<br/>(/api/reservations · PHP PDO)"]
        DB[("SQLite D1 / MySQL<br/>Triggers Anti-Overbooking")]
        NAGER["Nager.Date API<br/>(Feriados Oficiales PE)"]
    end

    subgraph Admin["Backoffice Administrativo"]
        R1["Resumen Ejecutivo"]
        R2["Gestión de Carta"]
        R3["Reservas y Plano de Mesas"]
        R4["Reportes y Analítica"]
    end

    E --> RDX
    C --> RDX
    RDX <--> FETCH <--> API <--> DB
    RDX <--> AXIOS <--> NAGER
    CTX <--> Admin
    RDX <--> Admin
```

### 2.2 Objetivos del Sistema
- **Eliminar el *overbooking* y errores de agenda:** Implementar una triple barrera de validación (Interfaz React + API REST + Triggers atómicos en base de datos) junto con control de concurrencia optimista (`version`).
- **Optimizar la toma de decisiones administrativas:** Centralizar métricas de facturación, ocupación por franja horaria, rotación de carta y auditoría de garantías en un panel de control inmediato.
- **Elevar la experiencia del comensal (UX):** Ofrecer reservas autónomas 24/7 con transparencia de disponibilidad, advertencias de horas punta o feriados nacionales y comprobante digital instantáneo.
- **Aplicar estándares profesionales de ingeniería Frontend:** Demostrar separación de responsabilidades, gestión avanzada de estado (Context API + Redux Toolkit), consumo resiliente de APIs (Fetch + Axios), optimización de rendimiento (*Code Splitting*, memoización, *debouncing*) y verificación automatizada (29/29 pruebas).

---

## 3. Análisis de las Necesidades

### 3.1 Administración del Restaurante
La gestión manual de reservas mediante cuadernos físicos, hojas de cálculo desconectadas o mensajes de WhatsApp ocasiona cinco problemas críticos en la operación diaria de un restaurante gastronómico:

1. **Sobreventa de mesas (*Overbooking*):** Dos encargados o canales asignan la misma mesa a horarios que se cruzan parcialmente al no verificar la fórmula matemática de intersección (`inicioA < finB && inicioB < finA`).
2. **Incertidumbre en horarios y duraciones:** Las estadías varían entre 60, 90 y 120 minutos; sin cálculo automático de hora de salida, resulta difícil programar turnos contiguos sin demorar al siguiente comensal.
3. **Congestión en horas pico y feriados nacionales:** Los turnos de almuerzo (`13:00–15:30`), cena (`20:00–22:30`) y días feriados peruanos (como Inmaculada Concepción, Batalla de Ayacucho, Navidad o Fiestas Patrias) saturan la cocina y los salones cuando no existe visibilidad anticipada del aforo.
4. **Inasistencias sin aviso (*No-Shows*):** Mesas reservadas que permanecen vacías representan lucro cesante directo para el local.
5. **Desfase entre cocina y carta pública:** Cuando un plato o postre se agota durante el servicio (p. ej., *Picarones*), la falta de actualización instantánea provoca reclamos en mesa.

#### Reportes: 4 Importantes del Panel Administrativo

Para dar respuesta analítica a estas necesidades operativas, el sistema contempla **4 reportes gerenciales clave** distribuidos entre el módulo **Reportes** (`src/components/admin/AdminReportesTab.jsx`), el **Resumen Ejecutivo** (`AdminResumenTab.jsx`) y la **Gestión de Carta** (`AdminCartaTab.jsx`):

| # | Nombre del Reporte | Objetivo Operativo | Indicadores y Métricas Clave en el Sistema | Ubicación en la App |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Reporte de Ventas Diarias y Tendencia Semanal** | Monitorear la facturación acumulada y evaluar el crecimiento frente a períodos previos para planificar compras y personal. | • Ingresos por periodo seleccionable: **Hoy (S/ 3,248)**, **Esta semana (S/ 18,460)**, **Este mes (S/ 74,920)**.<br>• Variación porcentual (**↑ +12.5%**).<br>• Gráfico de barras comparativo de lunes a domingo.<br>• Día pico histórico (**S/ 3,820 — Sábados turno noche**) y promedio diario (**S/ 2,637**). | `AdminReportesTab.jsx` (Card 1) y `AdminResumenTab.jsx` |
| **2** | **Reporte de Aforo en Vivo y Ocupación por Turnos** | Supervisar la saturación del restaurante por franja horaria (`13:00` a `22:00`) para evitar cuellos de botella en cocina y salón. | • Selector interactivo de franjas (`13:00`, `14:00`, `15:00`, `19:00`, `20:00`, `21:00`, `22:00`).<br>• Comensales sentados vs. capacidad instalada (**26 asientos totales**) y porcentaje de aforo con semáforo dinámico (óptimo / alto / crítico).<br>• Desglose en vivo: **Mesas Libres**, **Próximas (<45 min)** y **Ocupadas** calculado con Reselect (`selectReportTurnoMetrics`). | `AdminReportesTab.jsx` (Card 2) y `AdminReservasTab.jsx` |
| **3** | **Reporte de Demanda de Carta, Rotación de Platos y Stock** | Identificar los platos y bebidas con mayor salida comercial y detectar quiebres de inventario en cocina de inmediato. | • Ranking **Los favoritos de hoy**: *Lomo saltado* (**22 pedidos / S/ 1,530**), *Ají de gallina* (**14 pedidos / S/ 864**), *Causa limeña* (**11 pedidos / S/ 319**), *Pisco sour* (**18 pedidos / S/ 504**), *Chicha morada* (**28 pedidos / S/ 336**).<br>• Control de inventario en vivo: **9 productos en carta** en 3 categorías (**8 disponibles · 1 agotado**).<br>• Alerta operativa en pantalla: *Picarones agotados* con acceso directo a reactivación. | `AdminResumenTab.jsx` (Favoritos + Alertas) y `AdminCartaTab.jsx` |
| **4** | **Reporte de Ticket Promedio, Garantías y Auditoría Anti No-Show** | Medir la rentabilidad promedio por comensal, los medios de pago preferidos y la efectividad del depósito de reserva para erradicar inasistencias. | • Ticket promedio por comensal (**S/ 58.00**, ↑ +8.2% vs. ayer).<br>• Depósito de garantía por reserva (**S/ 50.00**, 100% deducible de la cuenta).<br>• Distribución de canales de abono: **Yape QR (65%)**, **Tarjeta (25%)**, **Plin (10%)**.<br>• Indicador de **Auditoría Anti No-Show (0% inasistencias sin aviso)** e historial completo con cancelación lógica auditable + exportación a PDF (`window.print()`). | `AdminReportesTab.jsx` (Card 3) y `AdminReservasTab.jsx` |

### 3.2 Necesidades de los Clientes (Comensales)
- **Carta visual transparente y actualizada:** Consultar fotografías de los platos, ingredientes tradicionales, distintivos de la casa y precios claros en soles peruanos (`S/ 48.00`), con filtros inmediatos (*Toda la carta, Platos criollos, Bebidas, Postres*) y visualización honesta de disponibilidad.
- **Autonomía y rapidez en la reserva:** Elegir fecha, cantidad de comensales (1 a 8 personas), hora en bloques de 15 minutos (`12:00` a `22:00`), duración (60, 90 o 120 minutos) y mesa según ambiente preferido (*Salón Principal, Terraza Barranco, Salón Privado Cava*) sin depender de atención telefónica.
- **Alertas preventivas claras:** Conocer al instante si la fecha corresponde a un **feriado nacional del Perú** o a una **hora punta**, además de recibir el cálculo automático de la hora estimada de salida.
- **Seguridad, confirmación tangible y autogestión de cancelación:** Abonar la garantía mediante métodos locales familiares (Yape/Plin QR, tarjeta o compromiso en local), recibir un **ticket digital numerado** con botón de copiado rápido de código (`#XXXXXXXX`) e impresión PDF, y contar con la opción de **cancelar la reserva en línea ingresando su número de reserva** para liberar la mesa de forma inmediata.
- **Personalización de la experiencia:** Registrar notas para cocina y salón (alergias alimentarias, celebraciones de cumpleaños o aniversarios, ubicación preferida).

---

## 4. Diseño de Wireframes

Antes de construir el diseño visual de alta fidelidad y el código React, se elaboraron wireframes estructurales de baja y media fidelidad para validar la arquitectura de información, la jerarquía de acciones, el manejo de estados de conflicto y la ergonomía en dispositivos móviles (`390 px`).

### 4.1 Enlace del Diseño en Figma
- **Diseño Oficial — Restaurante Saqsaykuy (Figma):**  
  [https://www.figma.com/design/gJIDhEGPXbfV2wJFnrRv6v/Restaurante-Saqsaykuy?node-id=0-1&p=f&t=3Xo0HYQPlgp3O11q-0](https://www.figma.com/design/gJIDhEGPXbfV2wJFnrRv6v/Restaurante-Saqsaykuy?node-id=0-1&p=f&t=3Xo0HYQPlgp3O11q-0)
- **Archivo Base de Wireframes Funcionales de Reservas (Fase 1, 8 wireframes SVG nativos):**  
  [https://www.figma.com/design/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184](https://www.figma.com/design/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184) · Respaldo local en `docs/wireframes/` (`01_admin.svg` a `08_mobile.svg`).

### 4.2 Estructura de Pantallas Diseñadas
1. **Inicio Público (Landing Gastronómica):** Barra de anuncio superior, navegación fija con CTA *Reservar mesa*, *Hero* dividido en dos columnas (editorial a la izquierda y plato estrella a la derecha), franja de 4 pilares andinos, historia culinaria, platos destacados, coctelería, postres y tarjetas de los 3 ambientes.
2. **Carta Gastronómica:** Portada en burdeos profundo, barra de filtros tipo píldora por categoría y grilla de tarjetas modulares de 3 columnas con precio, descripción y acción directa a reserva.
3. **Panel Administrativo y Agenda:** Barra lateral fija (*Sidebar*) con módulos operativos, tarjetas de métricas KPI, calendario interactivo, lista de agenda con acciones rápidas y gestión de conflictos cuando una mesa no tiene disponibilidad.
4. **Flujo Móvil (`390 px`):** Apilamiento vertical a una sola columna, botones táctiles accesibles de al menos `44 px` de altura y formularios optimizados para uso con una mano.

### 4.3 Imágenes de Wireframes del Proyecto

| Wireframe 1 — Panel Administrativo y Agenda | Wireframe 2 — Modal de Nueva Reserva |
| :---: | :---: |
| ![Wireframe Panel Admin](docs/wireframes/01_admin.svg) | ![Wireframe Formulario Reserva](docs/wireframes/02_form.svg) |
| *Distribución de barra lateral, tarjetas KPI, calendario mensual y agenda diaria.* | *Estructura de formulario de alta con selector de fecha, hora, duración y mesa.* |

| Wireframe 3 — Portal de Consulta del Cliente | Wireframe 4 — Gestión de Conflicto / Sin Disponibilidad |
| :---: | :---: |
| ![Wireframe Vista Cliente](docs/wireframes/03_client.svg) | ![Wireframe Conflicto Horario](docs/wireframes/04_no_availability.svg) |
| *Vista enfocada en el comensal ocultando datos privados de otros clientes.* | *Flujo de alerta temprana ante horarios colisionados para guiar cambio de turno.* |

| Wireframe 5 — Confirmación de Reserva | Wireframe 6 — Diseño Adaptativo Móvil (390 px) |
| :---: | :---: |
| ![Wireframe Confirmación](docs/wireframes/05_confirm.svg) | ![Wireframe Móvil](docs/wireframes/08_mobile.svg) |
| *Feedback inmediato tras confirmar la asignación de mesa.* | *Jerarquía móvil en una columna con calendario táctil y botones accesibles.* |

---

## 5. Prototipos Interactivos en Figma

Sobre la estructura validada en los wireframes se construyó el **prototipo interactivo de alta fidelidad en Figma**, integrando identidad de marca peruana, componentes reutilizables con *Auto Layout*, tokens de color/tipografía y transiciones fluidas (`Dissolve 180 ms`) para simular de extremo a extremo la experiencia del cliente y del administrador.

### 5.1 Enlace del Prototipo Interactivo en Figma
- **Prototipo Navegable — Restaurante Saqsaykuy:**  
  [Abrir Prototipo Interactivo en Figma ↗](https://www.figma.com/proto/OExAPJwmFr7U8B4dmmgnSu/Restaurante-Saqsaykuy--Copia-?node-id=2-5628&p=f&t=IucK4tv7zTe8BvrO-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A5628&show-proto-sidebar=1)

### 5.2 Sistema de Diseño e Identidad Visual (Design Tokens)
- **Paleta Cromática:**
  - **Vino Tinto / Burdeos (`#401824` / `#5c2333`):** Identidad principal inspirada en el maíz morado y la calidez de las casonas de Barranco.
  - **Dorado Maíz / Ámbar (`#d97706` / `#b45309`):** Acentos editoriales, avisos de alta demanda y estado *Próxima (<45 min)*.
  - **Blanco Hueso / Crema (`#faf7f2` / `#fffdfa`):** Fondo orgánico de baja fatiga visual.
  - **Verde Salvia / Laurel (`#16a34a` / `#eaf8ef`):** Estado *Disponible*, confirmaciones de pago y crecimiento positivo en KPIs.
- **Tipografía:**
  - **Editorial / Títulos:** *Playfair Display / Georgia* (serif gastronómica de alto contraste).
  - **Interfaz y Datos:** *Inter / Plus Jakarta Sans* (sans-serif legible en tablas, formularios y métricas).

### 5.3 Recorridos Interactivos Prototipados y Fidelidad Visual
El prototipo cubre **4 recorridos principales** trasladados con fidelidad **1:1** a la aplicación React:

| Recorrido en Figma | Pantallas y Transiciones (`Dissolve 180 ms`) | Evidencia de Fidelidad Implementada |
| :--- | :--- | :--- |
| **1. Experiencia Pública & Carta** | Inicio (Hero Split + Historia + Ambientes) → La Carta → Filtros por categoría (*Platos criollos, Bebidas, Postres*). | Ver capturas `01_inicio_publico.png` y `02_carta_publica.png` en Sección 8. |
| **2. Reserva y Garantía de Mesa** | CTA *Reservar mesa* → Formulario de reserva con validación → Pasarela de garantía (Yape QR / Tarjeta / Local) → Ticket Digital. | Ver capturas `03_modal_reserva.png`, `04_pasarela_pago.png` y `05_ticket_digital.png`. |
| **3. Gestión del Backoffice** | Login administrativo → Resumen ejecutivo (KPIs + Ventas + Favoritos) → Gestión de carta con panel lateral → Plano de mesas → Reportes. | Ver capturas `06_admin_resumen.png` a `09_admin_reportes.png`. |
| **4. Experiencia Móvil (`390 px`)** | Navegación compacta → Hero vertical → CTAs táctiles ≥44 px → Flujo de reserva móvil. | Ver captura `10_vista_movil.png`. |

> **Nota sobre capturas directas desde Figma:** En la versión HTML de este informe (`INFORME_EXAMEN_FINAL.html`) se incluye tanto el **visor embebido interactivo de Figma** como bloques dedicados para adjuntar exportaciones PNG directas del lienzo de Figma si se requiere impresión *offline*.

---

## 6. Presentación de la Aplicación con React

### 6.1 Usabilidad y Experiencia del Usuario (UX)
El diseño e implementación se validaron bajo las heurísticas de **Jakob Nielsen** y la norma **ISO 9241-11** mediante un protocolo moderado de pruebas con 3 perfiles representativos (**P1: Mario Salazar — Administrador**, **P2: Andrea Chumpitaz — Hostess**, **P3: Rodrigo Carrillo — Comensal**) sobre 5 tareas críticas (T1: Crear reserva, T2: Resolver conflicto, T3: Reprogramar en límite contiguo, T4: Cancelación lógica auditable, T5: Reserva móvil a 390 px):

| Indicador de Usabilidad | Resultado Obtenido | Benchmark / Meta |
| :--- | :---: | :---: |
| **Tasa de éxito sin asistencia** | **100% (15 / 15 tareas)** | ≥ 80% |
| **Puntuación SUS (System Usability Scale)** | **92.5 / 100 (Grado A+ · Excelente)** | ≥ 80.3 (Grado A) |
| **Facilidad media percibida** | **4.87 / 5.0** | ≥ 4.0 / 5.0 |
| **Tiempos medianos (T1 / T2 / T3 / T4 / T5)** | **26 s / 18 s / 20 s / 11 s / 31 s** | < 45 s / 30 s / 30 s / 20 s / 60 s |

**Mejoras iterativas incorporadas (Ciclo 1 → Ciclo 2):**
- **Cálculo automático de hora de salida:** Al elegir duración (`60`, `90` o `120 min`), el selector muestra dinámicamente `salida: 21:30`, reduciendo en 62% el tiempo de resolución de conflictos.
- **Plano arquitectónico de mesas con semáforo en vivo:** Sustituyó listas planas por formas geométricas reales agrupadas por salón (*Salón Principal, Terraza Barranco, Salón Privado Cava*) con código de color + texto (*Disponible, Próxima, Ocupada*).
- **Alertas preventivas de Hora Punta y Feriados Nacionales:** Badges visibles en el calendario y modal de reserva para anticipar alta demanda.
- **Accesibilidad WCAG 2.1 AA/AAA:** Contraste superior a `4.5:1`, semántica HTML5 (`<header>`, `<nav>`, `<main>`, `<aside>`), atributos `role="dialog"` y `aria-modal="true"` en `ModalShell.jsx`, cierre universal con tecla `Escape` y botones táctiles mínimos de `44 px`.

### 6.2 Interacciones Avanzadas
1. **Plano Arquitectónico Interactivo de Mesas (`TableCard.jsx` + `AdminReservasTab.jsx`):**
   - Representación geométrica diferenciada: mesas **redondas** (M1, M2 para 2 personas), **cuadradas** (M3, M4 para 4 personas con sillas en los 4 lados) y **rectangulares** (M5 para 6 personas, M6 para 8 personas en Privado).
   - **Estados en tiempo real:** Verde (*Disponible*), Ámbar (*Próxima a ingresar en <45 min*) y Vino (*Ocupada*).
   - **Acciones directas desde cada mesa:** Clic en mesa libre abre el modal precargado con esa mesa, turno y capacidad; en mesa ocupada permite ver **Recibo**, **Editar** o **Liberar** en un clic.
2. **Selector de Turno ("Viaje en el Tiempo") y Cambio de Vista:**
   - Pastillas rápidas (`13:00` a `22:00`) y selector de hora exacta (`step="900"`, cada 15 min) que recalculan instantáneamente el estado de todas las mesas y el porcentaje de aforo.
   - Alternancia inmediata entre **Plano por Salones** y **Cuadrícula**, más filtro por zona (*Todas, Salón, Terraza, Privado*).
3. **Búsqueda con *Debouncing* y Resaltado Inteligente (*Spotlight*):**
   - Custom hook `useDebounce` (`200 ms`) evita filtrar en cada pulsación; cuando un cliente coincide en el plano, su mesa se destaca con un halo dorado y el distintivo `★ Coincide`.
4. **Integración en Vivo de Feriados del Perú (`HolidayNoticeCard.jsx` + `InteractiveCalendar.jsx`):**
   - Consulta automática a la API externa **Nager.Date** para mostrar próximos feriados de alta demanda en el Resumen, agrega un chip de salto rápido en el calendario (ej. `PE Inmaculada Concepción`) y despliega una alerta contextual al reservar en fecha festiva.
5. **Pasarela de Garantía Multi-Método, Ticket Digital y Cancelación por Número de Reserva (`PaymentCheckoutModal.jsx` + `TicketModal.jsx` + `CancelReservationModal.jsx`):**
   - Soporta **Yape / Plin** (con QR y código de operación), **Tarjeta Visa / Mastercard** y **Pago en Local**, generando un comprobante digital con código alfanumérico único (`#XXXXXXXX`) y botón **Copiar** listo para imprimir o guardar como PDF.
   - Permite al cliente **cancelar su reserva en línea usando su número de reserva** (accesible desde la barra superior, el *Hero* y el pie de página): sincroniza la agenda, busca por código normalizado (`findReservationByCode`, aceptando con/sin `#`, minúsculas o ID completo), muestra el resumen para verificación y ejecuta la cancelación lógica (`DELETE /api/reservations` con control de `version`), liberando la mesa al instante.
6. **Gestión Dinámica de Carta con Edición Lateral (`AdminCartaTab.jsx`):**
   - Permite crear productos, editar foto/precio/descripción con contador de caracteres (`140 max`) y alternar el stock (`Disponible` / `Agotado`) con reflejo inmediato en la vista pública del cliente.

### 6.3 Soluciones Implementadas (Arquitectura e Ingeniería)

| Área Técnica | Solución Implementada en el Código | Archivos Clave |
| :--- | :--- | :--- |
| **Context API Especializado** | Estado transversal dividido en **3 contextos desacoplados** (`AuthContext`, `ModalContext`, `UIContext`) con valores memoizados (`useMemo`), callbacks estables (`useCallback`) y `useSyncExternalStore` para leer `sessionStorage` sin errores de hidratación SSR. | `src/context/AppContext.jsx` |
| **Redux Toolkit + Reselect** | Store global con **3 slices** (`reservations`, `menu`, `externalApi`), thunks asíncronos (`createAsyncThunk`) y **8 selectores memoizados (`createSelector`)** que preservan estabilidad referencial y evitan recálculos innecesarios. | `src/store/index.js`, `reservationsSlice.js`, `menuSlice.js`, `externalApiSlice.js` |
| **Fetch API Nativa** | Cliente HTTP para la agenda compartida (`/api/reservations` o `./api/reservations.php`) con `AbortController` (timeout de 8 s), `cache: 'no-store'` y manejo tipado de códigos HTTP (`409`, `400`, `503`). | `src/services/reservationsApi.js` |
| **Axios Avanzado (API Externa)** | Instancia dedicada `holidaysHttpClient` hacia `https://date.nager.at/api/v3` con interceptores de latencia, **reintentos automáticos (*Retry* con backoff hasta 2 veces)** ante fallos `5xx`/red, **cancelación con `AbortController` (`signal`)** para evitar *race conditions* y respaldo local oficial del calendario peruano. | `src/services/externalApi.js` |
| **Triple Barrera Anti-Overbooking** | 1) Filtrado reactivo en UI (`available()`).<br>2) Revalidación de negocio en servidor (`validate()`).<br>3) **Triggers SQL atómicos** `BEFORE INSERT` y `BEFORE UPDATE` en SQLite/D1 y MySQL (`reservation_conflict` → HTTP `409`) más **bloqueo optimista** por columna `version`. | `src/reservations.mjs`, `app/api/reservations/route.ts`, `xampp/database/saqsaykuy_mysql.sql` |
| **Optimización de Rendimiento** | **Code Splitting** con `React.lazy` + `Suspense` (`AdminLayout` 39.1 KB, `CancelReservationModal` 5.7 KB, `PaymentCheckoutModal` 5.1 KB, `TicketModal` 2.9 KB, `MenuPage` 2.5 KB), `React.memo` en 6 componentes visuales, `useDebounce` (`200 ms`) y `loading="lazy"` en imágenes. | `src/App.jsx`, `src/hooks/useDebounce.js`, `src/components/ui/*` |
| **Zona Horaria Oficial de Perú** | Todas las fechas y validaciones fuerzan `America/Lima` (UTC-5) vía `Intl.DateTimeFormat`, evitando desfases si el dispositivo está en otro huso horario. | `src/reservations.mjs`, `xampp/api/config.php` |
| **Calidad y Pruebas Automatizadas** | **29/29 pruebas automatizadas aprobadas** (`node --test tests/*.test.mjs`, ~340 ms) y **0 errores en ESLint** (`pnpm lint`). | `tests/reservations.test.mjs`, `database.test.mjs`, `store.test.mjs`, `services.test.mjs` |

---

## 7. Configuración de un Entorno de Desarrollo con React

### 7.1 Enlace al Repositorio de Código
- **Repositorio GitHub:** [https://github.com/ariek1996-sys/saqsaykuy](https://github.com/ariek1996-sys/saqsaykuy)

### 7.2 Stack Tecnológico y Requisitos del Sistema
- **Node.js:** v22.13.0 o superior (LTS) con soporte nativo para `node:sqlite` y `node:test`.
- **Gestor de Paquetes:** `pnpm` 11.25.0 (compatible con `npm`).
- **Dependencias Principales (`package.json`):** `react 19.2.6`, `react-dom 19.2.6`, `next 16.3.4`, `vite 8.0.13`, `vinext 1.0.0-beta.5`, `@reduxjs/toolkit 2.15.0`, `react-redux 9.3.1`, `axios 1.21.1`, `lucide-react 1.31.0`, `drizzle-orm 0.45.2`.
- **Navegador Web:** Google Chrome, Microsoft Edge, Brave o Firefox actualizado.

### 7.3 Estructura de Carpetas del Proyecto
```text
saqsaykuy/
├── app/
│   ├── api/reservations/route.ts   # API REST (GET/POST/PUT/DELETE) + SQLite / D1 + Triggers
│   ├── globals.css                 # Tokens de diseño, estilos públicos, backoffice y print
│   └── page.tsx                    # Entrada Next.js / Vinext
├── src/
│   ├── App.jsx                     # Raíz Redux + Context API + Code Splitting (React.lazy)
│   ├── reservations.mjs            # Motor de reglas de negocio, horarios y no-solapamiento
│   ├── context/AppContext.jsx      # AuthContext, ModalContext, UIContext (SSR-safe)
│   ├── store/                      # Redux Toolkit (reservationsSlice, menuSlice, externalApiSlice)
│   ├── services/                   # reservationsApi.js (Fetch) y externalApi.js (Axios)
│   ├── hooks/useDebounce.js        # Custom hook de debouncing (200 ms)
│   ├── data/constants.js           # Catálogo inicial, ambientes, turnos y formato en Soles
│   └── components/
│       ├── public/                 # PublicNavbar, HomePage, MenuPage, PublicFooter
│       ├── admin/                  # AdminLayout, Resumen, Carta, Reservas, Reportes, TableCard, Calendar
│       ├── modals/                 # AdminLoginModal, ReservationModal, PaymentCheckoutModal, TicketModal, CancelReservationModal
│       └── ui/                     # ModalShell, DishCard, KpiCard, StatusBadge, HolidayNoticeCard
├── xampp/                          # Backend PHP 8 + PDO, .htaccess y script MySQL (saqsaykuy_db)
├── tests/                          # 4 suites con 29 pruebas unitarias e integración
└── docs/                           # Wireframes SVG, capturas reales, usabilidad y arquitectura
```

### 7.4 Instalación, Pruebas y Ejecución Paso a Paso
```bash
# 1. Clonar el repositorio oficial
git clone https://github.com/ariek1996-sys/saqsaykuy.git

# 2. Ingresar al directorio del proyecto
cd saqsaykuy

# 3. Instalar dependencias
pnpm install

# 4. Ejecutar la suite completa de 29 pruebas automatizadas
pnpm test
# Resultado verificado: tests 29 | pass 29 | fail 0 (~340 ms)

# 5. Validar calidad de código con ESLint (0 errores)
pnpm lint

# 6. Iniciar el servidor de desarrollo local
pnpm dev
```

### 7.5 Despliegue Dual (Nube Render y Servidor Local XAMPP)
- **Despliegue en Render Cloud (`render.yaml`):** Configurado con `NODE_VERSION=22.13.0`, comando de compilación `pnpm install --no-frozen-lockfile && pnpm build` y arranque `pnpm start`, utilizando SQLite nativo persistente.
- **Despliegue Local en XAMPP (Apache + PHP 8 + MySQL):**
  ```bash
  # Compilar paquete estático SPA con Code Splitting en ./dist-xampp
  pnpm build:xampp

  # Desplegar automáticamente a C:\xampp\htdocs\saqsaykuy e importar saqsaykuy_mysql.sql
  pnpm deploy:xampp
  ```
  URLs locales en XAMPP: `http://localhost/saqsaykuy/`, salud de API `http://localhost/saqsaykuy/api/health.php` y base `saqsaykuy_db` en `http://localhost/phpmyadmin/`.

### 7.6 Credenciales de Acceso para Demostración
- **Acceso al Panel Admin:** Clic en **"Iniciar sesión"** en la barra superior.
- **Usuario:** `admin`
- **Contraseña:** `admin123`

---

## 8. Pantallazos del Proyecto Construido en React

Las siguientes **11 capturas reales** fueron tomadas directamente de la aplicación React *Saqsaykuy* en ejecución, evidenciando tanto la experiencia del comensal (incluyendo la cancelación autónoma con número de reserva) como los módulos operativos y analíticos del administrador:

### 8.1 Portal Público del Comensal

| 1. Portada Principal (Hero Split & Navegación) | 2. Nuestra Carta Gastronómica con Filtros |
| :---: | :---: |
| ![Inicio Público Saqsaykuy](docs/capturas/01_inicio_publico.png) | ![Carta Pública Saqsaykuy](docs/capturas/02_carta_publica.png) |
| *Identidad visual en vino burdeos, fotografía gastronómica, pilares andinos y acceso directo a carta y reservas.* | *Catálogo numerado por categorías con precios en soles, distintivos de casa y botón de reserva inmediata.* |

| 3. Modal de Reserva con Validación en Vivo | 4. Pasarela de Garantía (Yape/Plin QR, Tarjeta, Local) |
| :---: | :---: |
| ![Modal de Reserva](docs/capturas/03_modal_reserva.png) | ![Pasarela de Pago](docs/capturas/04_pasarela_pago.png) |
| *Detección de Turno de Alta Demanda, cálculo de salida (21:30) y filtrado exclusivo de mesas disponibles.* | *Resumen de reserva, abono deducible de S/ 50.00, QR Yape/Plin, tarjeta o compromiso en local.* |

| 5. Ticket Digital de Confirmación (Imprimible/PDF) | 6. Cancelación de Reserva por Número (Portal Cliente) |
| :---: | :---: |
| ![Ticket Digital](docs/capturas/05_ticket_digital.png) | ![Cancelación por Número de Reserva](docs/capturas/11_cancelar_reserva_cliente.png) |
| *Comprobante con código único, botón Copiar, garantía pagada y tolerancia de 15 min listo para imprimir.* | *Autoservicio del cliente: búsqueda por código de ticket (`#SAQE9JMB`), validación de datos y liberación inmediata de mesa.* |

| 7. Vista Adaptativa Móvil (390 × 844 px) |
| :---: |
| ![Vista Móvil](docs/capturas/10_vista_movil.png) |
| *Diseño responsivo mobile-first con botones táctiles accesibles y enlace directo para cancelar con número de reserva.* |

### 8.2 Panel de Administración (Backoffice)

| 8. Resumen Ejecutivo y Feriados del Perú (Axios + Nager.Date) | 9. Gestión de Carta y Editor Lateral en Vivo |
| :---: | :---: |
| ![Admin Resumen Ejecutivo](docs/capturas/06_admin_resumen.png) | ![Admin Gestión de Carta](docs/capturas/07_admin_carta.png) |
| *4 KPIs superiores, barra en vivo de feriados nacionales vía Axios, ventas semanales, favoritos y alertas.* | *Tabla con búsqueda debounced, filtros de categoría/estado, stock en vivo y panel lateral de edición.* |

| 10. Agenda de Reservas y Plano Arquitectónico de Mesas | 11. Módulo de Reportes y Analítica del Restaurante |
| :---: | :---: |
| ![Admin Reservas y Plano](docs/capturas/08_admin_reservas_plano.png) | ![Admin Reportes y Analítica](docs/capturas/09_admin_reportes.png) |
| *Mesas redondas, cuadradas y rectangulares por salón con estados Disponible, Próxima y Ocupada + chip de feriado.* | *Reportes interactivos por periodo y franja horaria, aforo sobre 26 asientos, ticket promedio y exportación PDF.* |

---

## 9. Explicación del Código en Exposición

### 9.1 Distribución de la Sustentación Oral (10 minutos)

```mermaid
flowchart LR
    B1["Bloque 1 (00:00–02:30)<br/>Integrante 2<br/>Problema, 4 Reportes<br/>y Prototipo Figma"] --> B2["Bloque 2 (02:30–06:30)<br/>Integrante 1<br/>Demo React en Vivo,<br/>Context, Redux, Axios y SQL"]
    B2 --> B3["Bloque 3 (06:30–09:00)<br/>Integrante 3<br/>27 Pruebas, SUS 92.5<br/>y Despliegue XAMPP/Render"]
    B3 --> B4["Bloque 4 (09:00–10:00)<br/>Equipo Completo<br/>Preguntas del Jurado"]
```

| Tiempo | Responsable | Qué Mostrar y Explicar en Pantalla |
| :--- | :--- | :--- |
| **00:00 – 02:30** | Integrante 2 (UI/UX) | Contextualizar la problemática del restaurante (overbooking, horas pico, no-shows), presentar los **4 reportes gerenciales**, recorrer brevemente los wireframes y el **prototipo interactivo en Figma**, resaltando la fidelidad 1:1 con React. |
| **02:30 – 06:30** | Integrante 1 (Líder Técnico) | **Demo en vivo en React:** crear una reserva desde el portal público con Yape y generar el Ticket; luego ingresar como `admin` (`admin123`), mostrar **Resumen** (Feriados Axios), **Gestión de Carta** (alternar stock), **Plano de Mesas** (cambiar turnos y zonas) y **Reportes**. Explicar los 5 bloques clave de código detallados abajo. |
| **06:30 – 09:00** | Integrante 3 (QA) | Abrir terminal y ejecutar `pnpm test` en vivo para evidenciar las **29/29 pruebas aprobadas** (~340 ms) y `pnpm lint` (0 errores); presentar resultados de usabilidad (**SUS 92.5/100**, 100% éxito) y despliegue en **XAMPP / Render**. |
| **09:00 – 10:00** | Todo el equipo | Respuesta a preguntas técnicas del docente. |

### 9.2 Cinco Bloques Clave de Código para Mostrar en Vivo

#### 1) Raíz de la Aplicación, Code Splitting y Cancelación de Efectos (`src/App.jsx`)
```jsx
// Carga diferida (Code Splitting) de módulos pesados bajo demanda
const MenuPage = lazy(() => import('./components/public/MenuPage.jsx'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const PaymentCheckoutModal = lazy(() => import('./components/modals/PaymentCheckoutModal.jsx'));
const TicketModal = lazy(() => import('./components/modals/TicketModal.jsx'));

// Consumo de API Externa con limpieza automática (evita race conditions)
useEffect(() => {
  const req = dispatch(loadPeruHolidays({ year: selectedYear }));
  return () => req.abort(); // Cancela la solicitud Axios anterior si cambia el año
}, [dispatch, selectedYear]);
```
*Punto clave a explicar:* Combinamos `<Provider store={store}>` (Redux Toolkit para datos de negocio y APIs) con `<AppProvider>` (Context API para sesión, navegación y modales), reduciendo el *bundle* inicial mediante `React.lazy` + `Suspense`.

#### 2) Context API Desacoplado y Sesión SSR-Safe (`src/context/AppContext.jsx`)
```jsx
const isAdminStored = useSyncExternalStore(
  emptySubscribe,
  getAdminClientSnapshot,
  getAdminServerSnapshot
);
```
*Punto clave a explicar:* Separar en 3 contextos (`AuthContext`, `ModalContext`, `UIContext`) con `useMemo` evita que abrir un modal re-renderice componentes suscritos únicamente a autenticación, y `useSyncExternalStore` sincroniza `sessionStorage` sin errores de hidratación en SSR.

#### 3) Selectores Memoizados con Redux Toolkit + Reselect (`src/store/reservationsSlice.js`)
```js
export const selectFloorCapacityMetrics = createSelector(
  [selectAllReservations, selectSelectedDate, selectTableTime],
  (items, date, tableTime) => {
    const occTables = TABLES.filter(
      (t) => getTableStatus(items, t.id, date, tableTime).status === 'occupied'
    );
    const upcTables = TABLES.filter(
      (t) => getTableStatus(items, t.id, date, tableTime).status === 'upcoming'
    );
    const occSeats = occTables.reduce((acc, t) => acc + t.seats, 0);
    const totalSeats = TABLES.reduce((acc, t) => acc + t.seats, 0);
    return {
      occCount: occTables.length,
      upcCount: upcTables.length,
      freeCount: TABLES.length - occTables.length,
      occSeats,
      totalSeats,
      pct: totalSeats > 0 ? Math.round((occSeats / totalSeats) * 100) : 0
    };
  }
);
```
*Punto clave a explicar:* Si el administrador cambia un plato en `menuSlice`, `selectFloorCapacityMetrics` conserva la misma referencia en memoria sin recalcular (verificado por prueba unitaria en `tests/store.test.mjs`).

#### 4) Axios con Interceptores, Reintentos y AbortController (`src/services/externalApi.js`)
```js
// Nunca reintentar si la petición fue cancelada con AbortController
if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
  return Promise.reject(Object.assign(new Error('Solicitud cancelada'), { isCanceled: true }));
}
// Reintento automático con backoff ante fallos de red o HTTP 5xx / 429
if (config && isRetryable && (config.__retryCount = (config.__retryCount || 0) + 1) <= maxRetries) {
  await new Promise((r) => setTimeout(r, retryDelayMs * config.__retryCount));
  return instance(config);
}
```
*Punto clave a explicar:* Si Nager.Date falla momentáneamente (HTTP 503), Axios reintenta automáticamente; si el usuario cambia rápido de año, `AbortController` cancela la solicitud en vuelo sin desperdiciar reintentos; y si no hay internet, entra en acción `buildFallbackPeruHolidays(year)`.

#### 5) Regla Matemática Anti-Overbooking y Triggers SQL (`src/reservations.mjs` + `app/api/reservations/route.ts`)
```js
export function overlaps(a, b) {
  return (
    a.date === b.date &&
    Number(a.table) === Number(b.table) &&
    a.status !== 'cancelled' &&
    b.status !== 'cancelled' &&
    minutes(a.time) < minutes(b.time) + Number(b.duration) &&
    minutes(b.time) < minutes(a.time) + Number(a.duration)
  );
}
```
*Punto clave a explicar:* Una reserva `19:00–20:30` bloquea `19:30` pero permite otra contigua a las `20:30`. La misma ecuación se replica dentro de los triggers `BEFORE INSERT` y `BEFORE UPDATE` en SQLite y MySQL, además del campo `version` (`WHERE id=? AND version=?`) para impedir sobrescrituras concurrentes (`HTTP 409 Conflict`).

### 9.3 Banco de Preguntas Frecuentes del Jurado
1. **¿Por qué utilizar Context API y Redux Toolkit juntos en el mismo proyecto?**  
   *Respuesta:* Context API gestiona estado ligero de interfaz y sesión (`Auth`, `Modals`, `UI`) evitando *prop drilling*, mientras Redux Toolkit gestiona estado complejo de dominio, peticiones asíncronas (`createAsyncThunk`) y métricas derivadas memoizadas con Reselect.
2. **¿Qué ocurre si dos personas reservan la misma mesa al mismo milisegundo?**  
   *Respuesta:* Aunque ambas vean la mesa disponible en su pantalla, la base de datos ejecuta los triggers atómicos `reservations_no_overlap_insert`: la primera transacción confirma (`201 Created`) y la segunda recibe `409 Conflict` con un mensaje claro para elegir otra mesa u horario.
3. **¿Cómo previenen fugas de memoria y respuestas desordenadas (*race conditions*)?**  
   *Respuesta:* Todos los `useEffect` retornan funciones de limpieza (`clearInterval`, `removeEventListener`, `req.abort()`) y las peticiones Axios y Fetch utilizan `AbortController` para cancelar solicitudes obsoletas o fuera de tiempo.
4. **¿Por qué se fuerza la zona horaria `America/Lima`?**  
   *Respuesta:* Para garantizar que comensales extranjeros o servidores en la nube (UTC) evalúen siempre la fecha y hora oficial de Perú (UTC-5), evitando rechazos erróneos o desfases de día.
