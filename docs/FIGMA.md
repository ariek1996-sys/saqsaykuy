# Mesa Clara · Diseño y prototipo Figma

- Diseño editable: https://www.figma.com/design/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184
- Prototipo navegable: https://www.figma.com/proto/7Kp5CqlryNmFzUUP1n1r8k?node-id=4-184&starting-point-node-id=4%3A184

## Contenido creado
Tres páginas: 01 Prototipo, 02 Wireframes y 03 Componentes. Hay 17 pantallas de prototipo, ocho wireframes nativos, tres puntos de inicio y 40 conexiones de clic con transición Dissolve de 180 ms. Las pantallas contienen textos, auto-layout e instancias editables; no usan capturas aplanadas de la interfaz.

La composición reutiliza Button e Input Field de Simple Design System, además de MC/Stat y MC/CalendarDay. Se añadieron tokens de la identidad de Mesa Clara y estilos de texto con DM Sans y Manrope.

## Recorridos
| Inicio | Secuencia | Qué demuestra |
| --- | --- | --- |
| Administrador | A → B → C → E | Agenda, formulario, mesa disponible y confirmación |
| Conflicto | A → B → D → C → E | Horario ocupado y cambio a una alternativa |
| Edición | A → F → G | Formulario precargado y aviso de actualización |
| Cancelación | A → H → I | Confirmación e historial cancelado |
| Fecha | A → K → A | Alternancia entre 5 y 6 de noviembre |
| Cliente | J → L → M → N | Consulta, reserva y confirmación del cliente |
| Móvil | O → P → Q | Agenda y alta a 390 px de ancho |

En Present se puede elegir Administrador, Cliente o Móvil. Los formularios tienen valores ficticios y rutas predeterminadas; el prototipo no ejecuta la API ni permite editar libremente todos los campos. Los cuadros con aspecto modal se simulan mediante pantallas completas enlazadas. El calendario navegable completo y la persistencia pertenecen a la aplicación React.

## Evidencia técnica de Figma
Se inspeccionaron las 17 pantallas: todas incluyen texto editable y componentes; no hay rellenos IMAGE en ellas. Se comprobaron 40 nodos con conexión ON_CLICK y tres puntos de inicio. No se detectaron fuentes distintas de DM Sans y Manrope. Se revisaron visualmente la agenda, el formulario y la pantalla móvil, y se corrigieron el tamaño de los días del calendario y el espacio de la barra lateral.

Esta inspección no equivale a sesiones de usabilidad con participantes. Ver docs/USABILIDAD.md para ejecutarlas.

## Ajuste pendiente por límite de la herramienta
Figma bloqueó nuevas llamadas al alcanzar el límite del plan Starter. El último ajuste de contraste no pudo aplicarse: en algunos wireframes, los textos blancos de las acciones principales y del día seleccionado quedan sobre gris claro. Para corregirlo manualmente, seleccionar las instancias con Variant=Primary y el día con State=Selected, y cambiar su fondo a #3B3B3B. El prototipo de alta fidelidad conserva contraste verde/blanco y ya fue revisado.

## Compartir con el docente
Abrir Share y comprobar que el docente tenga permiso de visualización del archivo y del prototipo. La creación del archivo no acredita acceso docente; ese permiso queda por verificar. Copiar los enlaces al entregable de EVA. Los SVG de docs/wireframes se conservan como respaldo importable.
