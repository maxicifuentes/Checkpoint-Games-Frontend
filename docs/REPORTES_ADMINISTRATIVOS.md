# Reportes administrativos

Acceso: Administrador → Reportes (`/admin/reportes`).

- Pastel: cantidad de pedidos por estado, incluidas las cancelaciones.
- Barras: cinco productos más vendidos por unidades; excluye cancelados.
- Líneas: ventas de los últimos doce meses en CLP, con despacho, sin cancelados.
- Dona: cantidad de productos agotados, críticos y disponibles en el inventario actual.
- Indicadores: ventas simuladas, pedidos, ticket promedio y unidades vendidas.

El filtro usa fecha de creación: todo el historial o últimos 7, 30 y 90 días,
incluido el día actual. No filtra el stock: este siempre representa existencias actuales.
Actualizar datos consulta /boletas y /productos. No se generan datos ficticios.
Ver datos del gráfico muestra tablas accesibles; los segmentos tienen información al
pasar el puntero. En móvil la línea se desplaza horizontalmente.
El Vendedor no ve el enlace y tampoco puede abrir la ruta directamente.

Implementación: SVG y CSS, sin dependencias nuevas. No requiere modificar la API.
Pruebas: 40 frontend aprobadas; build correcto; navegación real contra MySQL,
filtro, actualización, permisos y móvil verificados.
