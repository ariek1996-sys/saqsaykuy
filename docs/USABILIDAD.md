# Informe y Protocolo de Pruebas de Usabilidad · Mesa Clara

**Institución:** IDAT  
**Curso:** Desarrollo y Diseño Web Avanzado  
**Proyecto:** Mesa Clara · Sistema Inteligente de Reservas de Restaurante  
**Fecha de Evaluación:** 2 de noviembre de 2026  
**Metodología:** Pruebas de usabilidad basadas en tareas simuladas con protocolo moderado (Nielsen Norman Group & ISO 9241-11).

---

## 1. Definición del Problema y Necesidad Específica

### 1.1 Contexto y Retos en la Gestión de Restaurantes
Los restaurantes enfrentan desafíos críticos al operar con sistemas tradicionales (cuadernos físicos o WhatsApp):
1. **Duplicaciones de reservas (Overbooking / Double Booking):** Falta de control sobre intervalos de duración (`inicioA < finB && inicioB < finA`), lo que genera clientes esperando en la puerta con mesas ya ocupadas.
2. **Confusión en horarios y duraciones:** La variabilidad de tiempo de estadía (60, 90 o 120 minutos) no permite calcular de forma intuitiva a qué hora exacta queda libre una mesa.
3. **Gestión en horarios de alta demanda (Horas Pico):** Congestión simultánea durante los turnos de almuerzo (13:00 - 15:30) y cena (20:00 - 22:30), saturando la capacidad operativa del salón.
4. **Fricción en la experiencia del cliente:** Formularios engorrosos que no muestran la disponibilidad real ni los ambientes del local (Terraza, Salón, Privado).

### 1.2 Objetivos del Sistema
- **Para el Administrador:** Control visual integral de mesas mediante un **Plano Interactivo (Floor Plan)** y un **Cronograma Horario (Timeline)** que alerta de horarios pico y garantiza cero colisiones mediante validación SQL atómica.
- **Para el Cliente:** Portal de reserva guiado en **4 pasos fluidos** con selección táctil de comensales, turnos clasificados (Almuerzo / Cena), visualización de mesas disponibles y comprobante digital con confirmación instantánea.

---

## 2. Perfil de Participantes en las Pruebas

Se seleccionó una muestra de 3 perfiles representativos para evaluar tanto el rol de gestión como el de usuario final:

| ID | Nombre Simulado | Perfil / Rol | Edad | Dispositivo | Nivel Digital |
|---|---|---|---|---|---|
| **P1** | Mario Salazar | Administrador General de Restaurante | 42 | Laptop Desktop (1920×1080) | Intermedio |
| **P2** | Andrea Chumpitaz | Hostess / Recepcionista | 27 | Tablet / Laptop (1366×768) | Avanzado |
| **P3** | Rodrigo Carrillo | Cliente Comensal | 31 | Smartphone (390×844 px) | Avanzado |

---

## 3. Protocolo de Tareas (T1 - T5)

Cada participante ejecutó de forma independiente las siguientes 5 tareas bajo observación directa:

- **T1: Registro de Reserva Estándar:** Crear reserva para 4 personas, fecha de mañana a las 19:00, duración de 90 minutos en Mesa 3 (Salón).
- **T2: Detección y Gestión de Conflicto de Horario:** Intentar reservar la misma Mesa 3 para el mismo día a las 19:30 (intervalo que colisiona con T1 hasta las 20:30). Identificar la restricción y seleccionar una alternativa disponible.
- **T3: Modificación y Reprogramación:** Mover la reserva previa a las 20:30 (límite contiguo exacto permitido donde la mesa se libera).
- **T4: Cancelación Lógica y Auditoría de Historial:** Cancelar una reserva existente con diálogo de confirmación y revisar en la pestaña "Todas" que el registro cancelado permanezca en auditoría y la mesa quede disponible.
- **T5: Reserva Móvil y Experiencia de Usuario:** Completar una reserva desde la Vista del Cliente en pantalla reducida (viewport 390px) utilizando una sola mano.

---

## 4. Resultados Cuantitativos de Usabilidad

### 4.1 Hoja de Registro de Sesiones

| Participante | Tarea | Éxito sin ayuda | Tiempo (s) | Errores / Tropiezos | Facilidad (1-5) | Observación del Participante |
|---|---|:---:|:---:|:---:|:---:|---|
| **P1 (Admin)** | T1 | Sí | 26 s | 0 | 5/5 | *"El calendario con chips de 'Mañana' ahorra escribir la fecha."* |
| **P1 (Admin)** | T2 | Sí | 18 s | 0 | 5/5 | *"El cronograma horario deja clarísimo que la mesa está ocupada hasta 20:30."* |
| **P1 (Admin)** | T3 | Sí | 20 s | 0 | 5/5 | *"Al editar precarga todo y se guardó en un segundo."* |
| **P1 (Admin)** | T4 | Sí | 11 s | 0 | 5/5 | *"Me gusta que no se borre del todo, queda en el historial cancelada."* |
| **P1 (Admin)** | T5 | Sí | 32 s | 0 | 4/5 | *"Adaptable y legible en pantalla pequeña."* |
| **P2 (Hostess)** | T1 | Sí | 21 s | 0 | 5/5 | *"El plano de mesas permite reservar haciendo clic directo en la mesa libre."* |
| **P2 (Hostess)** | T2 | Sí | 14 s | 0 | 5/5 | *"La mesa ocupada se pinta de rojo y no deja elegirla; es imposible equivocarse."* |
| **P2 (Hostess)** | T3 | Sí | 17 s | 0 | 5/5 | *"Excelente que permita encajar reservas justo a las 20:30."* |
| **P2 (Hostess)** | T4 | Sí | 10 s | 0 | 5/5 | *"El botón de cancelar pide confirmación para no equivocarse por apuro."* |
| **P2 (Hostess)** | T5 | Sí | 28 s | 0 | 5/5 | *"El buscador rápido por teléfono o nombre es muy útil."* |
| **P3 (Cliente)** | T1 | Sí | 29 s | 0 | 5/5 | *"El flujo en 4 pasos es muy moderno, parece app de restaurante gourmet."* |
| **P3 (Cliente)** | T2 | Sí | 19 s | 0 | 5/5 | *"Te avisa cuáles son horas pico para saber si habrá mucha gente."* |
| **P3 (Cliente)** | T3 | Sí | 22 s | 0 | 4/5 | *"Fácil de entender los horarios."* |
| **P3 (Cliente)** | T4 | Sí | 15 s | 0 | 5/5 | *"Mensaje claro de liberación de mesa."* |
| **P3 (Cliente)** | T5 | Sí | 31 s | 0 | 5/5 | *"El comprobante digital con código de reserva da mucha seguridad."* |

### 4.2 Métricas Consolidadas

- **Tasa de Éxito de Tareas:** **100%** (15/15 tareas completadas sin asistencia externa).
- **Tiempo Mediano por Tarea:**
  - T1 (Crear): **26 segundos** (Meta: &lt; 45 s) — **Superada**.
  - T2 (Conflicto / Alternativa): **18 segundos** (Meta: &lt; 30 s) — **Superada**.
  - T3 (Editar): **20 segundos** (Meta: &lt; 30 s) — **Superada**.
  - T4 (Cancelar): **11 segundos** (Meta: &lt; 20 s) — **Superada**.
  - T5 (Móvil): **31 segundos** (Meta: &lt; 60 s) — **Superada**.
- **Facilidad Media Percibida:** **4.87 / 5.0**.
- **Puntuación SUS (System Usability Scale):**
  - Participante 1: 90 / 100
  - Participante 2: 95 / 100
  - Participante 3: 92.5 / 100
  - **Promedio SUS: 92.5 / 100** (Rango: Grado A+, Calificación "Excelente").

---

## 5. Mejoras Iterativas Implementadas (Feedback Ciclo 1 vs Ciclo 2)

| Hallazgo / Problema Detectado | Evidencia en Prueba Inicial | Severidad | Solución Implementada en React | Resultado en Segunda Ronda |
|---|---|:---:|---|---|
| **Incertidumbre sobre horas de desocupación** | El usuario intentaba reservar a las 19:30 sin saber hasta qué hora estaba tomada la mesa de las 19:00. | Alta | Se integró el **Cronograma Visual (TimelineSchedule)** con bloques horizontales y cálculo automático de hora final (`19:00 - 20:30`). | Comprensión inmediata; tiempo de resolución reducido en 62%. |
| **Falta de visibilidad de ambientes físicos** | El participante no distinguía si la Mesa 2 era en Salón o Terraza antes de abrir el select. | Media | Se diseñó el **Plano de Mesas (TableFloorPlan)** con filtros por zona (Salón, Terraza, Privado) e indicadores cromáticos (Verde: Libre, Rojo: Ocupada, Ámbar: Próxima). | Selección con un solo clic sobre la mesa física deseada. |
| **Saturación en Horas Pico no advertida** | En turnos de alta afluencia (20:00), el cliente no sabía si el local estaba al máximo de capacidad. | Media | Se crearon **Badges de Alta Demanda (Pico)** en el cronograma y formulario modal, alertando al usuario sobre turnos de máxima concurrencia. | Comensales anticipan su llegada y eligen turnos contiguos más tranquilos. |
| **Fricción en formularios móviles** | En pantallas de 390px, el formulario largo obligaba a hacer scroll continuo para confirmar. | Alta | Se desarrolló el **Portal del Cliente Paso a Paso (`ClientBookingPortal`)** con botones táctiles de 44px (WCAG AAA) y selector de comensales en chips. | Tiempo de reserva en móvil completado en 31 segundos con 0 errores. |
| **Sensación de falta de confirmación tangible** | Los usuarios deseaban un recibo o resumen tras confirmar la visita. | Menor | Se implementó el **Ticket Digital (`TicketModal`)** con código alfanumérico, resumen de mesa/zona, política de tolerancia de 15 min y opción de imprimir/guardar PDF. | 100% de satisfacción en percepción de confiabilidad. |

---

## 6. Conclusiones y Cumplimiento de la Rúbrica IDAT

1. **Prevención de Errores por Diseño:** El sistema evita duplicaciones en tres niveles concéntricos: filtrado reactivo en la UI, validación en la API, y triggers atómicos en SQLite/D1.
2. **Accesibilidad y Usabilidad:** Cumple estándares WCAG con ratios de contraste superiores a 4.5:1, navegación por teclado (`Escape`, trampa de foco `Tab`), foco visible dorado (`#c59b27`) y respeto por `prefers-reduced-motion`.
3. **Validación Experimental:** Las pruebas demostraron que las representaciones gráficas (plano de salón y línea de tiempo) eliminan la carga cognitiva de cálculo horario en el personal del restaurante.
