# Pruebas EP3

Ver Informe_Pruebas_Cobertura_Checkpoint_Games.docx para entorno, casos y reproducción.
Frontend: npm test (40 casos), npm run build y npm run test:e2e con servidores iniciados.
Backend: mvn test (23 casos); H2 por defecto en test, MySQL en base aislada.
No usar una base con datos reales: el perfil test crea y elimina tablas.
El paquete de entrega incluye evidencias con registros, JSON de resultados y capturas.
