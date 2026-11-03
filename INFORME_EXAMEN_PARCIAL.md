# INFORME DE EXAMEN PARCIAL

**Unidad Didáctica:** Desarrollo de Aplicaciones Web / Frontend con React  
**Proyecto:** Sistema Web Gastronómico y Gestión de Reservas en Tiempo Real — *Restaurante Saqsaykuy*  
**Institución:** Instituto de Educación Superior IDAT  
**Fecha de Presentación:** Noviembre de 2026  

---

## 1. Integrantes y Responsabilidades

| Integrante | Rol en el Proyecto | Responsabilidades Principales |
| :--- | :--- | :--- |
| **Diego [Apellidos]** | **Líder Técnico & Desarrollador Frontend** | • Arquitectura de componentes en React / Next.js.<br>• Motor de lógica de reservas y prevención de solapamientos (`reservations.mjs`).<br>• Implementación del plano arquitectónico interactivo de mesas.<br>• Sincronización de estado con `useSyncExternalStore` y pruebas unitarias (12/12). |
| **[Nombre de Integrante 2]** | **Diseñador UI/UX & Prototipado** | • Creación del sistema de diseño y paleta cromática en Figma.<br>• Diseño de wireframes de baja y media fidelidad.<br>• Elaboración del prototipo navegable e interactivo.<br>• Diseño de componentes adaptativos (*mobile-first*). |
| **[Nombre de Integrante 3]** | **Analista QA & Documentación** | • Análisis y especificación de requerimientos funcionales.<br>• Pruebas de usabilidad y pruebas de interfaz (*responsive design*).<br>• Elaboración del informe técnico y recopilación de evidencias de desarrollo. |

---

## 2. Descripción del Proyecto

### 2.1 Visión General
**Saqsaykuy** (*del quechua: "saciar el apetito", "comer a gusto"*) es una plataforma digital de vanguardia diseñada para digitalizar la experiencia de un restaurante de alta cocina peruana tradicional ubicado en el distrito gastronómico de Barranco, Lima. 

El proyecto resuelve la desconexión existente entre la experiencia del comensal y la gestión operativa interna del establecimiento, ofreciendo una solución de dos capas totalmente integradas:

```mermaid
flowchart LR
    A["Comensal (Sitio Web Público)"] --> B["Exploración de Carta y Ambientes"]
    B --> C["Reserva de Mesa con Filtro de Horario"]
    C --> D["Pasarela de Garantía (Yape / Tarjeta)"]
    D --> E["Emisión de Ticket Digital"]
    E --> F["Motor Central de Agenda (reservations.mjs)"]
    F --> G["Panel de Administración (Backoffice)"]
    G --> H["Plano Arquitectónico de Salones"]
    G --> I["Control de Aforo y Gestión de Carta"]
```

### 2.2 Objetivos del Sistema
1. **Para los Comensales:** Proporcionar una experiencia inmersiva con identidad visual peruana, permitiendo consultar la carta categorizada con precios transparentes, reservar mesas en tiempo real con validación inmediata de disponibilidad, abonar la garantía mediante métodos de pago locales (Yape, Plin, Tarjeta) y obtener un ticket digital de confirmación.
2. **Para la Administración del Restaurante:** Disponer de un panel centralizado (*backoffice*) con indicadores clave (KPIs), plano interactivo de mesas agrupadas por salones reales (Salón Principal, Terraza al Aire Libre, Salón Privado Cava), control de turnos en vivo y gestión de disponibilidad de productos en cocina.

---

## 3. Análisis de las Necesidades

### 3.1 Administración del Restaurante
La administración requiere automatizar la asignación de mesas para evitar el problema más común en el rubro gastronómico: la **sobreventa de mesas (*overbooking*)** y la pérdida de ingresos por mesas vacías debido a inasistencias (*no-shows*).

#### Los 4 Reportes Clave del Panel Administrativo:
1. **Reporte de Ventas Diarias y Tendencia Semanal:**
   * *Objetivo:* Monitorear los ingresos acumulados del día y compararlos respecto al día anterior y a la semana previa.
   * *Métricas visibles:* Ingresos del día actual (ej. **S/ 3,248** con crecimiento de **+12.5%**), comparativo semanal en gráfico de barras (**S/ 18,460**) y desglose por día.
2. **Reporte de Aforo en Vivo y Ocupación por Turnos:**
   * *Objetivo:* Supervisar la capacidad del restaurante por horario específico (`13:00` a `22:00`), previniendo colapsos en la cocina.
   * *Métricas visibles:* Total de comensales sentados vs. capacidad total del turno (ej. **8 / 26 personas, 31% de ocupación**), desglose de mesas **Libres**, mesas **Próximas a ingresar (<45 min)** y mesas **Ocupadas**.
3. **Reporte de Demanda de Carta y Rotación de Platos:**
   * *Objetivo:* Evaluar los platos y bebidas con mayor volumen de pedidos y detectar quiebres de stock en cocina.
   * *Métricas visibles:* Ranking de favoritos (ej. *Lomo Saltado:* 22 pedidos / S/ 1,530; *Ají de Gallina:* 14 pedidos / S/ 864; *Pisco Sour:* 18 pedidos / S/ 504) e identificación de insumos agotados (ej. *Picarones: Agotado*).
4. **Reporte de Ticket Promedio y Auditoría de Reservas:**
   * *Objetivo:* Analizar el gasto promedio por grupo y asegurar la liquidez recaudada por depósitos de garantía.
   * *Métricas visibles:* Ticket promedio por comensal (**S/ 58.00**), estado de reservas confirmadas, cancelaciones auditadas y registro de pagos por reserva (S/ 50.00 retenidos).

### 3.2 Necesidades de los Clientes (Comensales)
* **Transparencia y Riqueza Informativa:** Visualizar fotografías de alta calidad, descripción detallada de ingredientes tradicionales y precios claros de los platos.
* **Autonomía y Rapidez en la Reserva:** Elegir fecha, número de personas (1 a 8 comensales), horario y salón preferido (interior con música tenue, terraza ventilada o salón privado) sin intermediación telefónica.
* **Garantía y Seguridad:** Confirmación inmediata mediante comprobante digital oficial (ticket con código alfanumérico único, QR y desglose de consumo deducible).
* **Personalización del Servicio:** Espacio para registrar alergias, preferencias alimentarias o motivos especiales (cumpleaños, aniversarios).

---

## 4. Diseño de Wireframes

Durante la fase de diseño inicial se estructuró la arquitectura de información en baja y media fidelidad para validar la jerarquía de contenidos y los flujos de interacción del usuario antes del desarrollo en código.

### 4.1 Enlace Oficial del Diseño en Figma
* **Figma File:** [Restaurante Saqsaykuy - Diseño](https://www.figma.com/design/gJIDhEGPXbfV2wJFnrRv6v/Restaurante-Saqsaykuy?node-id=0-1&p=f&t=3Xo0HYQPlgp3O11q-0)

### 4.2 Pantallas Diseñadas en Wireframes
1. **Wireframe Pantalla de Inicio:**
   * Cabecera con isotipo andino y navegación limpia.
   * *Hero Section* dividido: bloque tipográfico a la izquierda y composición gastronómica a la derecha.
   * Franja de valores corporativos (4 pilares andinos).
   * Secciones de historia culinaria, favoritos de la casa y selector de ambientes.
2. **Wireframe Pantalla de la Carta:**
   * Portada con cabecera en burdeos profundo.
   * Barra horizontal de filtros por categoría (*Todos, Platos criollos, Bebidas, Postres*).
   * Grilla modular de productos gastronómicos con precio, foto, descripción y botón de acción.
3. **Wireframe Panel Administrativo:**
   * Barra lateral fija (*Sidebar*) con marca, navegación por módulos y perfil de usuario (*Admin*).
   * Zona de trabajo principal (*Canvas*) con cabecera de estado, métricas en tarjetas y tablas de datos.

---

## 5. Prototipos Interactivos en Figma

El prototipo de alta fidelidad fue construido aplicando principios de diseño atómico, tokens de diseño y un sistema cromático coherente con la identidad peruana.

### 5.1 Enlace al Prototipo Interactivo en Figma
* **Prototipo Navegable:** [Restaurante Saqsaykuy - Prototipo Interactivo](https://www.figma.com/proto/OExAPJwmFr7U8B4dmmgnSu/Restaurante-Saqsaykuy--Copia-?node-id=2-5628&p=f&t=IucK4tv7zTe8BvrO-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A5628&show-proto-sidebar=1)

### 5.2 Sistema de Diseño e Identidad Visual
* **Paleta de Colores:**
  * **Vino Tinto / Burdeos (`#401824` / `#5c2333`):** Evoca el maíz morado, la chicha de jora y la calidez del hogar andino.
  * **Dorado Maíz / Ámbar (`#d97706` / `#b45309`):** Simboliza el solsticio incaico, el grano de maíz y los ajíes nativos.
  * **Blanco Hueso / Crema (`#faf7f2` / `#fffdfa`):** Fondo orgánico que reduce la fatiga visual y da sensación de mantel tradicional.
  * **Verde Salvia (`#16a34a` / `#eaf8ef`):** Indicador de disponibilidad y hierbas aromáticas (huacatay, hierbabuena).
* **Tipografía:**
  * Títulos: *Playfair Display / Georgia* (Serif elegante, editorial y gastronómica).
  * Textos funcionales y datos: *Inter / Plus Jakarta Sans* (Sans-serif con alta legibilidad en interfaces de usuario).

---

## 6. Presentación de la Aplicación con React

### 6.1 Usabilidad y Experiencia del Usuario (UX)
* **Arquitectura de Componentes Modulares:** Estructura limpia orientada a componentes reutilizables en `src/App.jsx`.
* **Diseño Totalmente Adaptativo (Responsive):** La interfaz se adapta dinámicamente desde pantallas de escritorio ultra-anchas hasta teléfonos móviles mediante media queries fluidas y contenedores en CSS Grid y Flexbox.
* **Microinteracciones y Feedback Inmediato:** Transiciones suaves (0.2s cubic-bezier) en botones, sombras envolventes al hacer hover sobre platos y mesas, y avisos de notificación temporales (*toast notices*).
* **Accesibilidad:** Uso de etiquetas semánticas (`<header>`, `<nav>`, `<section>`, `<aside>`, `<main>`), atributos `aria-label`, y soporte para teclado (cierre de modales con tecla `Escape`).

### 6.2 Interacciones Avanzadas Desarrolladas
1. **Plano de Mesas Arquitectónico Dinámico:**
   * Representación geométrica exacta de cada mesa:
     * **Mesas Redondas (M1, M2):** Tablero circular con sillas enfrentadas.
     * **Mesas Cuadradas (M3, M4):** Tablero con 4 sillas distribuidas en los cuatro costados (arriba, abajo, izquierda y derecha).
     * **Mesas Rectangulares (M5, M6):** Tableros extendidos para 6 y 8 comensales.
   * Asientos dinámicos con cambio de color en tiempo real según el estado de la reserva (verde = libre, ámbar = próxima en <45m, vino = ocupada).
2. **Selector de Turno / Viaje en el Tiempo:**
   * Pastillas de selección horaria inmediata (`13:00`, `14:00`, `15:00`, `19:00`, `20:00`, `21:00`, `22:00`) y selector de hora personalizada que recalculan instantáneamente la ocupación del salón.
3. **Selector de Vista por Salones vs. Cuadrícula:**
   * Modo **Plano por Salones**: agrupa visualmente las mesas por ambientes reales (*Salón Principal, Terraza Barranco y Salón Privado Cava*) con su propio contador de aforo.
   * Modo **Cuadrícula**: disposición matricial continua para monitoreo rápido.
4. **Búsqueda con Resaltado Inteligente (*Spotlight*):**
   * Al buscar el nombre o teléfono de un comensal, su mesa asignada se ilumina automáticamente en el plano con un halo dorado y el distintivo `★ Coincide`.
5. **Pasarela de Pago Simulada (Garantía de Reserva):**
   * Tres modalidades: **Yape / Plin** con código QR dinámico, **Tarjeta Débito/Crédito** con validación de numeración y CVV, y **Pago en Local**.
   * Emisión de ticket digital con función de impresión o guardado en PDF (`window.print()`).

### 6.3 Soluciones Técnicas Implementadas
* **Algoritmo de Detección de Cruces y Colisiones Horarias (`src/reservations.mjs`):**
  * Rechaza cruces parciales, reservas contenidas, envolventes y solapamientos en intervalos de 15 minutos.
  * Valida que la edición de una reserva excluya su propio registro para permitir cambios de horario sin generar falsos conflictos.
* **Manejo de Zona Horaria Consistente:**
  * Forzado a `America/Lima` en todas las conversiones de fecha y hora, asegurando que comensales o administradores en distintos husos horarios operen sobre la misma fecha local de Perú.
* **Eliminación de Discrepancias SSR / Cliente (Hydration Safe):**
  * Implementación del hook oficial `useSyncExternalStore` de React 18 para sincronizar la sesión administrativa desde `sessionStorage` sin causar errores de hidratación ni re-renderizados en cascada.
* **Cobertura de Pruebas Unitarias:**
  * 12 pruebas unitarias automatizadas con el test runner nativo de Node.js (`node --test`), evaluando casos límite como años bisiestos, formatos telefónicos peruanos y tipos de datos anómalos.

---

## 7. Configuración del Entorno de Desarrollo con React

### 7.1 Enlace al Repositorio de Código
* **Repositorio:** `https://github.com/Diego-Dev/Mesa_Clara_Proyecto` *(o enlace proporcionado en entrega)*

### 7.2 Requisitos del Sistema
* **Node.js:** Versión 18.0.0 o superior (recomendado v20.x o v24.x LTS).
* **NPM / PNPM:** Versión 9.0+
* **Navegador Web:** Google Chrome, Brave, Mozilla Firefox o Microsoft Edge.

### 7.3 Guía de Instalación y Ejecución Paso a Paso

```bash
# 1. Clonar el repositorio
git clone https://github.com/Diego-Dev/Mesa_Clara_Proyecto.git

# 2. Ingresar al directorio del proyecto
cd Mesa_Clara_Proyecto

# 3. Instalar dependencias del proyecto
npm install

# 4. Ejecutar la suite completa de pruebas unitarias
npm test
# (o directamente con node nativo):
node --test tests/reservations.test.mjs

# 5. Ejecutar el linter para validar calidad de código (0 errores)
npm run lint

# 6. Levantar el servidor de desarrollo local
npm run dev
```

El servidor estará activo en: `http://localhost:5173` o `http://127.0.0.1:5173`.

### 7.4 Credenciales de Acceso para Demostración
* **URL de acceso:** Clic en el botón **"Iniciar sesión"** en la barra superior o ingresar a `http://localhost:5173`.
* **Usuario:** `admin`
* **Contraseña:** `admin123`

---

### 7.5 Guía de Explicación del Código para la Exposición Oral

Para la defensa del examen parcial ante el jurado o docente, se sugiere estructurar la presentación en 4 partes fundamentales:

```mermaid
flowchart TD
    P1["1. Arquitectura y Stack Tecnológico<br>(React + Next.js + CSS Variables)"] --> P2["2. Motor de Validaciones<br>(reservations.mjs & 12 pruebas unitarias)"]
    P2 --> P3["3. Usabilidad & Prototipado<br>(Fidelidad Figma a React en Vivo)"]
    P3 --> P4["4. Backoffice e Interactividad<br>(Plano arquitectónico de mesas & Turnos)"]
```

1. **Explicación de la Arquitectura (`src/App.jsx`):**
   * Explicar cómo se maneja la vista dual (`view === 'web'` y `view === 'admin'`) bajo un mismo ecosistema SPA.
   * Destacar el uso de `useSyncExternalStore` para mantener la sesión del administrador sincronizada con `sessionStorage` sin causar parpadeos ni errores de hidratación en SSR.
2. **Explicación del Motor Matemático de Reservas (`src/reservations.mjs`):**
   * Mostrar cómo la función `available(rows, draft)` evalúa las mesas libres iterando sobre las reservas activas y calculando el tiempo de finalización (`minutes(r.time) + r.duration`).
   * Resaltar la función `getTableStatus(rows, tableId, date, timeStr)`, que distingue dinámicamente si una mesa está disponible, ocupada o en estado `"upcoming"` (próxima a ingresar dentro de los 45 minutos siguientes).
3. **Demostración de Pruebas Unitarias (`tests/reservations.test.mjs`):**
   * Abrir la terminal y ejecutar `node --test tests/reservations.test.mjs` frente a los evaluadores para demostrar que los 12 casos de prueba pasan al 100% en menos de 80 milisegundos.
4. **Demostración en Vivo de la Interfaz:**
   * Mostrar la navegación pública, la apertura de un modal de reserva, el flujo de pasarela con Yape (QR) y la generación del ticket.
   * Iniciar sesión como `admin` y presentar el **Plano de Salones** alternando horarios y zonas para evidenciar la reactividad del sistema.
