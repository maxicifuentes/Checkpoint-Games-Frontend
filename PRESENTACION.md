# Guion de presentación EP3

Preparación: iniciar MySQL, API y frontend; abrir Swagger y el catálogo; comprobar
stock. Usar datos de demostración. Cada integrante debe explicar código y decisiones
que comprenda; asignar los tramos en conjunto, sin atribuir contribuciones ficticias.

| Tiempo | Demostración | Explicación técnica |
|---|---|---|
| 0–2 min | Caso, roles y arquitectura | React → API REST → servicios → JPA → MySQL |
| 2–5 min | Catálogo, login, carrito y compra | fetch, CSRF, cookie JWT, total y stock en servidor |
| 5–7 min | Historial y detalle | Relaciones de las cinco entidades y propiedad de boletas |
| 7–10 min | Vendedor y Administrador | Restricción de menús, rutas y endpoints; CRUD y estados |
| 10–12 min | Swagger y errores | Rutas versionadas, 200/201/204 y 400/401/403/404/409 |
| 12–14 min | Pruebas y MySQL | 23 backend, 40 frontend; concurrencia, rollback y persistencia |
| 14–15 min | Documentos y GitHub | Mostrar commits reales publicados y documentación EP3 |

Ronda de preguntas: 5 minutos. Todos deben poder responder:
1. ¿Por qué proteger una ruta React no protege la API? Spring autoriza cada solicitud.
2. ¿Dónde se guarda el JWT? Cookie HttpOnly; React no lo persiste en localStorage.
3. ¿Qué evita CSRF? El token exigido en mutaciones con cookies y SameSite.
4. ¿Cómo se invalida un JWT antes de vencer? sessionVersion en base; logout lo incrementa.
5. ¿Cómo se evita sobreventa? Transacción y bloqueo pesimista de productos ordenados.
6. ¿Por qué 401 y 403 son distintos? Sesión inválida frente a permiso o CSRF rechazado.
7. ¿Por qué MySQL y H2? MySQL para entrega persistente; H2 para pruebas rápidas aisladas.
8. ¿Qué conserva la boleta? Entrega, importes y líneas de compra, no una tarjeta bancaria.
9. ¿Qué falta verificar fuera de las pruebas? Publicación real, colaboración y defensa individual.

La presentación individual pesa 60% de esta evaluación. No basta con mostrar la interfaz:
abrir UsuarioService, BoletaService, SecurityConfig y StoreContext y explicar su función.
