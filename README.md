# Checkpoint Games EP3 — frontend

Tienda React integrada con Spring Boot y MySQL. La API es la fuente de productos,
usuarios y compras. Solo el carrito se guarda en localStorage; la sesión se valida
con una cookie JWT HttpOnly y el endpoint /auth/me.

## Inicio
1. Instalar Node.js 22.12 o superior y Chrome o Edge.
2. Iniciar el backend siguiendo su README (puerto 8080).
3. Abrir PowerShell en esta carpeta y ejecutar `.\Start-Frontend.ps1`.
   Alternativa: `npm ci` y `npm run dev`.
4. Abrir http://localhost:4173 usando localhost, no 127.0.0.1.

La URL predeterminada es http://localhost:8080/api/v1. Para cambiarla, crear
`.env.local` con `VITE_API_URL=https://servidor/api/v1` y reiniciar/recompilar.
El backend debe permitir el origen mediante CORS_ORIGINS.

## Permisos
- Cliente: tienda, checkout y compras propias.
- Vendedor: solo lista y detalle de productos y órdenes.
- Administrador: productos, usuarios y gestión de estados de órdenes.
Los permisos se validan también en la API; modificar localStorage no los concede.

## Verificación
`npm test`: 40 pruebas Jasmine/Karma; genera `coverage/`.
`npm run build`: genera `dist/`.
`npm run test:e2e`: usa la API y el frontend iniciados, con las cuentas de semilla.
En Windows requiere Edge; fuera de Windows ejecutar `npx playwright install chromium`.
El E2E crea una compra y cambia datos: utilizar únicamente una base de demostración
con stock suficiente. Los resultados y capturas se guardan en `evidence/`.
La configuración CHROME_BIN permite elegir el navegador de Karma.

## Documentación
`docs/` contiene ERS EP3, manual con capturas, Excel de APIs, integración e informe
de pruebas. La cobertura medida es 72,21% sentencias y 81,86% líneas; no es 100%.
`PRESENTACION.md` incluye un guion de demostración de 15 minutos y preguntas.

Repositorio: https://github.com/maxicifuentes/Fullstack
El paquete local corregido debe publicarse para que el repositorio refleje esta versión.

## Reportes administrativos
Administrador → Reportes: pastel, barras, líneas y dona con datos reales de la API.
Filtros de 7/30/90 días, actualización y tablas accesibles. Ver docs/REPORTES_ADMINISTRATIVOS.md.
