# Guion de Sustentación Técnica · Mesa Clara
**Duración Total:** 8 a 10 minutos · **Proyecto IDAT** · **Calificación Esperada: 20/20**

---

## Estructura de la Presentación y Reparto de Roles

```
[00:00 - 02:45] Integrante 1: Problema, Retos, Usabilidad y Prototipo en Figma
[02:45 - 06:15] Integrante 2: Arquitectura React, Componentes JSX, Hooks y Prevención SQL
[06:15 - 09:00] Integrante 3: Pruebas Técnicas (18 tests), Usabilidad (SUS 92.5) y Conclusiones
[09:00 - 10:00] Rondas de Preguntas del Docente / Jurado
```

---

### Integrante 1 · Diseño UX/UI, Retos y Figma (2 a 3 minutos)

**Apertura:**
> *"Buenos días profesor y compañeros. Nuestro proyecto se titula **Mesa Clara**, una solución web avanzada para la gestión inteligente de reservas en restaurantes gastronómicos.
>
> Al analizar la problemática real del sector, identificamos tres retos críticos:
> 1. **Duplicaciones de reservas:** Cuando dos meseros o canales toman reservas sobre la misma mesa sin validar intervalos cruzados.
> 2. **Confusión en horarios y duraciones:** La falta de cálculo automático para visitas de 60, 90 o 120 minutos genera desajustes en el salón.
> 3. **Congestión en horas punta:** Turnos de alta demanda entre 13:00-15:30 (almuerzo) y 20:00-22:30 (cena) donde el restaurante colapsa sin previsión visual.
>
> Para resolverlo, diseñamos dos experiencias: la **Vista del Administrador**, enfocada en el control visual y prevención de colisiones; y el **Portal del Cliente**, un flujo amigable y guiado en 4 pasos para comensales."*

**Demostración del Prototipo Figma:**
> *"En Figma desarrollamos un sistema de diseño profesional con 17 pantallas interactivas, 8 wireframes nativos y 40 conexiones de transición `Dissolve` (180ms), organizadas en tres flujos: Administrador, Manejo de Conflictos y Cliente Móvil.
>
> Como observamos en el prototipo, aplicamos principios de usabilidad:
> - **Prevención de errores de Nielsen:** Las mesas ocupadas se deshabilitan proactivamente en lugar de permitir el error.
> - **Visibilidad del estado del sistema:** Código cromático en tiempo real (Verde para libre, Rojo para ocupada, Ámbar para próxima a ocuparse).
> - **Diseño Adaptable (Responsive):** Controles táctiles optimizados a 44px de altura mínima para pantallas de 390px."*

---

### Integrante 2 · React 19, Componentes JSX, Hooks y Prevención SQL (3 a 4 minutos)

**Demostración en Vivo en la Aplicación React:**
> *"Ahora pasamos a la aplicación funcional desarrollada en **React 19**, construida con una arquitectura modular de componentes JSX reutilizables:
> 
> 1. **`Calendar`:** Calendario interactivo con navegación mensual, chips de fecha rápida (Hoy, Mañana, Pasado) y puntos de conteo de aforo por fecha.
> 2. **`TimelineSchedule`:** Cronograma horizontal que proyecta la ocupación de 12:00 a 23:00 con bloques de color y etiquetas de **Hora Punta**.
> 3. **`TableFloorPlan`:** Mapa interactivo de las 6 mesas divididas por zonas (Salón, Terraza, Salón Privado), con inspección horaria dinámica.
> 4. **`ClientBookingPortal`:** Flujo guiado para comensales con selección de personas, turnos clasificados y ticket de confirmación imprimible.
> 5. **`ReservationForm` y `ReservationList`:** Formularios con validación en vivo y listas filtrables por estado, zona y búsqueda predictiva."*

**Explicación de Hooks y Manejo de Concurrencia:**
> *"El corazón técnico de la aplicación aprovecha los hooks de React de forma óptima:
> - **`useState`:** Gestiona el estado reactivo de las reservas, la fecha seleccionada en horario de Perú (`America/Lima`, UTC-5), los filtros dinámicos y la apertura de modales.
> - **`useEffect` con función de limpieza (Cleanup):**
>   - Ejecuta la sincronización inicial y un **sondeo automático cada 5 segundos** contra la API compartida.
>   - Escucha el evento `window.addEventListener('focus')` para actualizar la agenda en cuanto el usuario vuelve a la pestaña.
>   - Limpia temporizadores y listeners al desmontar para evitar fugas de memoria.
>   - Gestiona la accesibilidad con teclado (captura de tecla `Escape` y trampa de foco `Tab`).
> - **`useRef`:** Lo utilizamos como contador de secuencia de petición (`sequence.current`) para descartar respuestas de red lentas que lleguen a destiempo (prevención de condiciones de carrera).
>
> **¿Cómo garantizamos cero duplicaciones?**
> La prevención funciona en 3 capas:
> 1. **Capa Visual (React):** La función `available()` filtra mesas que cumplan `inicioA < finB && inicioB < finA`.
> 2. **Capa Servidor (API Route):** Re-valida las reglas antes de ejecutar la transacción.
> 3. **Capa de Base de Datos (SQLite D1 Triggers):** Triggers `BEFORE INSERT` y `BEFORE UPDATE` que abortan con error SQL `409 Conflict` si dos usuarios guardan al mismo milisegundo. Además, la columna `version` implementa bloqueo optimista."*

---

### Integrante 3 · Verificación, Pruebas de Usabilidad y Conclusiones (2 a 3 minutos)

**Verificación Técnica:**
> *"Para garantizar la robustez del sistema, contamos con una suite de **18 pruebas automatizadas** que ejecutamos con Node.js y SQLite local.
> 
> *(Ejecutar `pnpm test` en terminal)*
> 
> Como vemos en pantalla, las 18 pruebas pasan en menos de 80 milisegundos, cubriendo:
> - Rechazo de duplicados y cruces parciales, contenidos o envolventes.
> - Aceptación de límites contiguos (una reserva termina a las 20:30 y otra empieza a las 20:30 en la misma mesa).
> - Validación estricta de la zona horaria de Perú sin depender de la hora del sistema del cliente.
> - Rechazo de fechas inexistentes como 30 de febrero y control de años bisiestos."*

**Resultados de Pruebas de Usabilidad:**
> *"Bajo el protocolo de usabilidad con 3 participantes simulados (Administrador, Hostess y Cliente), obtuvimos:
> - **100% de éxito** en las 5 tareas clave (T1 a T5).
> - **Puntuación SUS de 92.5 sobre 100**, equivalente a Grado A+ (Excelente).
> - **Mejoras iterativas reales:** Tras el primer ciclo donde los usuarios tenían dudas sobre la hora de liberación de mesas, incorporamos el cronograma visual horizontal y el plano de mesas interactivo, reduciendo el tiempo de resolución de conflictos de 46 a 16 segundos.
>
> En conclusión, Mesa Clara cumple a cabalidad con todos los lineamientos de la rúbrica IDAT, combinando rigor técnico en React y SQL con una experiencia de usuario sobresaliente. Muchas gracias y quedamos atentos a sus preguntas."*

---

## Banco de Preguntas Frecuentes del Docente

| Pregunta del Docente | Respuesta Clave |
|---|---|
| **¿Por qué usar `useEffect` para el sondeo en vez de solo cargar una vez?** | Porque en un restaurante varios dispositivos gestionan reservas simultáneamente (recepción, caja, web). El `useEffect` con intervalo de 5s y evento `focus` mantiene la agenda fresca sin recargar la página, y su función de retorno limpia el timer evitando memory leaks. |
| **¿Qué pasa si dos clientes dan clic en "Confirmar" al mismo milisegundo en la misma mesa?** | La UI permite enviar la petición, pero en la base de datos el trigger SQL atómico evalúa el intervalo. La primera transacción hace commit y la segunda es rechazada con código HTTP 409 y mensaje claro al usuario: *"Esta mesa ya fue reservada en ese horario"*. |
| **¿Por qué la columna `version`?** | Es el mecanismo de **bloqueo optimista** (Optimistic Concurrency Control). Si el administrador A abre una reserva (versión 1) y el administrador B la modifica primero (pasa a versión 2), cuando A intente guardar sus cambios, la condición `WHERE version = 1` no coincidirá y se evitará sobrescribir datos ajenos. |
| **¿Por qué forzar la zona horaria `America/Lima` en lugar de usar `new Date()`?** | Porque si un turista en Europa o Estados Unidos reserva para un restaurante en Lima, un `new Date()` local provocaría descalces de fechas y turnos (cambio de día por diferencia horaria). Al forzar `America/Lima`, tanto cliente como servidor operan siempre bajo la hora oficial de Perú (UTC-5). |
| **¿Qué diferencia hay entre el prototipo Figma y la aplicación React?** | Figma modela la arquitectura de información, transiciones visuales de 180ms y flujos de navegación; React ejecuta la lógica de negocio real, el cálculo de aforo, la reactividad de hooks y la persistencia en base de datos. |
