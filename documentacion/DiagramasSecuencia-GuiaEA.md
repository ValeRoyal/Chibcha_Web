# Diagramas de secuencia ChibchaWEB

Archivo: `DiagramasSecuencia-ChibchaWEB.xmi` (XMI 2.1, UML 2.1). Contiene dos interacciones, nombres de participantes, mensajes síncronos y de respuesta, y notas de trazabilidad al código:

1. **CU-01 Iniciar sesión**: flujo exitoso desde React hasta la sesión HTTP, pasando por `AccesoController`, `ProxyAutenticacion`, `ServicioAutenticacionReal` y `UsuarioRepository`. La nota documenta el rechazo y bloqueo después de tres intentos fallidos por 15 minutos.
2. **CU-02 Crear ticket de soporte**: flujo exitoso desde el cliente autenticado hasta el guardado del ticket y su primera entrada de historial. Incluye el control de sesión y `CLIENTE` mediante `ControlAccesoInterceptor`; la nota documenta las respuestas 401/403 y la transacción.

## Importar en Enterprise Architect

1. Abre o crea el proyecto `.qea` de Enterprise Architect.
2. En **Browser**, selecciona el paquete donde quieres agregar el contenido (o crea uno llamado `ChibchaWEB`).
3. Usa **Publish > Model Exchange > Import > XMI File**. En algunas versiones también está disponible con `Ctrl+Alt+I`.
4. Selecciona `DiagramasSecuencia-ChibchaWEB.xmi` y el tipo **UML 2.x (XMI 2.1)**. Activa el log de importación; deja desactivado **Strip GUIDs** si es la primera importación.
5. Confirma la importación. En el Browser deben aparecer el paquete `Módulo de acceso y cliente`, y las interacciones `CU-01...` y `CU-02...`, cada una con sus lifelines y mensajes.
6. Abre una interacción. Si tu versión no crea automáticamente una vista gráfica, crea un **Sequence Diagram** dentro del paquete/interacción correspondiente y representa sus lifelines y mensajes usando los elementos importados como referencia. La importación estándar de XMI puede importar elementos y diagramas cuando el archivo contiene la representación de diagramas correspondiente; este archivo prioriza el modelo UML portable, no la geometría visual específica de EA.
7. Guarda una copia del proyecto EA y corrige nombres, orden, etiquetas, fragmentos `alt` o apariencias según las convenciones de tu curso.

La opción de importación y el tipo UML 2.x (XMI 2.1) están documentados por Sparx Systems en [Import from XMI](https://www.sparxsystems.com/enterprise_architect_user_guide/17.2/model_exchange/importxmi.html). El flujo de menú **Publish > Model Exchange > Import > XMI File**, checkbox **Import Diagrams** y log también aparecen en su [guía Model Exchange](https://sparxsystems.com/resources/user-guides/17.1/publish/model-exchange.pdf).

## Correspondencia con el código

- `AccesoController.iniciarSesion`: recibe `InicioSesionRequest`, llama al proxy, crea/cambia la sesión y responde `UsuarioSesionResponse` con rol y permisos.
- `ProxyAutenticacion.autenticar`: aplica bloqueo de intentos y delega al servicio real.
- `ServicioAutenticacionReal.autenticar`: consulta por correo y verifica contraseña, estado activo y rol.
- `OperacionesClienteController.crearTicket`: endpoint `POST /api/cliente/tickets`, protegido por `@ModuloRequerido("CLIENTE")`.
- `ControlAccesoInterceptor.preHandle`: valida sesión, estado y permiso del rol antes de invocar el método.
- `OperacionesClienteService.crearTicket`: crea el ticket abierto con prioridad media y nivel de soporte técnico, guarda el historial inicial y devuelve el DTO.
