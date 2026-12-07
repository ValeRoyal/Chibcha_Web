# ChibchaWEB

Aplicación académica para gestión de dominios, hosting, clientes, distribuidores y soporte. El proyecto usa Spring Boot, React, Vite y PostgreSQL. Las pantallas del HTML entregado se reunieron en una sola aplicación React con navegación por rol.

## Alcance conectado

- **Cliente:** perfil, dominios, solicitudes de registro/transferencia, tarjetas, tickets, recibos e historial.
- **Administrador de usuarios:** búsqueda, consulta, creación, edición, desactivación y asignación individual de rol a cuentas existentes sin rol.
- **Analista de dominios:** consulta y detalle de solicitudes, aceptación/rechazo y vista previa del archivo XML.
- **Distribuidor:** conteo administrado, categoría, tasa y cheques.
- **Analista de distribuidores:** búsqueda, conteo, categoría, comisión porcentual y cheques.
- **Soporte técnico:** cola de tickets, detalle, historial, prioridad, estado, comentarios y escalamiento a administración.
- **Landing pública:** catálogo de servicios/planes y acceso al registro e inicio de sesión.

El registro de dominio genera una solicitud pendiente y un registro de dominio asociado al cliente; la decisión del analista actualiza el estado. Aún no existe conexión con un registrador real, proveedor de pagos ni envío real de cheques. La categoría del distribuidor es Básico hasta 100 dominios y Premium desde 101; las tasas son 10% y 15%. No se relacionan distribuidores con dominios, de acuerdo con la decisión del proyecto, por lo que el sistema presenta el conteo registrado y no calcula una liquidación desde recibos.

## Control de acceso

No se usa Spring Security. El inicio de sesión guarda el UUID de la cuenta en una sesión HTTP. El interceptor obtiene el usuario de la sesión y comprueba que su entidad `Rol` tenga un `Permiso` para el módulo solicitado antes de ejecutar la operación. Los seis roles del modelo reciben permisos iniciales al iniciar la aplicación. El administrador demo tiene acceso a todos los módulos disponibles.

El bloqueo sigue el requerimiento no funcional vigente: tres intentos consecutivos fallidos y 15 minutos de bloqueo; un acceso correcto reinicia el contador. El contador se guarda en memoria y se reinicia si se detiene el backend. El token de recuperación se usa solo para restablecer contraseñas, vence en una hora y se invalida tras su uso.

## Datos de demostración

Con `app.demo-data.enabled=true` (activado por defecto localmente), el backend crea roles, permisos y una cuenta de demostración para cada rol. También inserta ejemplos relacionados de dominios, solicitudes, tarjetas enmascaradas, recibos, pagos, tickets, historial y cheque. Se crea un token de recuperación usado y vencido para que la tabla tenga un registro sin dejar un token de acceso activo. El proceso reconoce sus datos demo y no los duplica en cada inicio.

Todas las cuentas demo usan la contraseña `ChibchaDemo2026!`:

| Rol | Correo |
|---|---|
| Administrador (permisos de todos los módulos) | `admin.demo@chibchaweb.local` |
| Cliente | `valearpawork5@gmail.com` |
| Distribuidor | `distribuidor.demo@chibchaweb.local` |
| Analista de dominios | `analista.dominios.demo@chibchaweb.local` |
| Analista de distribuidores | `analista.distribuidores.demo@chibchaweb.local` |
| Soporte técnico | `soporte.demo@chibchaweb.local` |

Los datos son ficticios y están destinados al entorno local. Para desactivar el sembrado automático, define `DEMO_DATA_ENABLED=false`.

No se implementa una migración de datos ni se importan usuarios del sistema anterior. Hibernate actualiza la estructura necesaria de las tablas al arrancar; conserva las filas existentes. Una cuenta antigua sin `id_rol` puede recibir su rol individualmente desde el administrador. Si una cuenta tiene una contraseña BCrypt creada por la iteración anterior, el backend puede verificarla; las contraseñas nuevas y restablecidas usan PBKDF2. Para que una cuenta antigua pueda entrar, debe tener un rol asociado.

## Ejecución local paso a paso

Requisitos: JDK 21, Node.js/npm y Docker Desktop para levantar PostgreSQL con Compose.

1. Abre PowerShell en la raíz del repositorio y define la clave local que usará PostgreSQL. Usa la misma clave al configurar el backend:

   ```powershell
   $env:DB_PASSWORD = "ChibchaLocal2026"
   ```

2. Inicia PostgreSQL desde esa misma ventana:

   ```powershell
   docker compose up -d postgres
   ```

   Compose crea la base `CHIBCHAWEB` en `localhost:5432` y conserva sus datos en el volumen `chibchaweb_data`.

3. Abre otra ventana de PowerShell en la raíz y configura el entorno del backend. `DB_PASSWORD` debe coincidir con la que usaste al iniciar PostgreSQL:

   ```powershell
   $env:DB_URL = "jdbc:postgresql://localhost:5432/CHIBCHAWEB"
   $env:DB_USERNAME = "postgres"
   $env:DB_PASSWORD = "ChibchaLocal2026"
   $env:DEMO_DATA_ENABLED = "true"
   $env:MAIL_FROM = "valearpa1403@gmail.com"
   $env:MAIL_HOST = "smtp.gmail.com"
   $env:MAIL_PORT = "587"
   $env:MAIL_USERNAME = "valearpa1403@gmail.com"
   $env:MAIL_SMTP_AUTH = "true"
   $env:MAIL_SMTP_STARTTLS = "true"
   $env:MAIL_PASSWORD = "<App Password de Gmail>"
   ```

4. En esa terminal, entra a la carpeta del backend y arranca Spring Boot:

   ```powershell
   cd .\Backend_ChibchaWeb
   .\mvnw.cmd spring-boot:run
   ```

   Hibernate crea/actualiza las tablas del modelo y el sembrador agrega los datos demo al iniciar.

5. En otra ventana de PowerShell, instala las dependencias del frontend y arráncalo:

   ```powershell
   cd .\ChibchaWeb
   npm install
   npm run dev
   ```

6. Abre `http://localhost:5173` y entra con uno de los correos demo de la tabla.

En PowerShell con políticas que impiden `npm.ps1`, usa `npm.cmd install` y `npm.cmd run dev`.

## Correo de recuperación

El origen predeterminado es `valearpa1403@gmail.com`; el destinatario de la cuenta cliente demo es `valearpawork5@gmail.com`. El sembrador actualiza el correo y el nombre de esa cuenta en la base existente al iniciar el backend, preservando sus relaciones y contraseña. Gmail requiere SMTP autenticado. Configura las variables en PowerShell **en la misma ventana desde la que iniciarás el backend**. Usa un App Password de Google (no la contraseña habitual):

```powershell
$env:MAIL_HOST = "smtp.gmail.com"
$env:MAIL_PORT = "587"
$env:MAIL_USERNAME = "valearpa1403@gmail.com"
$env:MAIL_FROM = "valearpa1403@gmail.com"
$env:MAIL_PASSWORD = "<App Password de Gmail>"
$env:MAIL_SMTP_AUTH = "true"
$env:MAIL_SMTP_STARTTLS = "true"
```

Activa la verificación en dos pasos de esa cuenta de Google y crea el App Password desde la configuración de seguridad de Google. Reemplaza el texto entre `< >` en tu equipo; no guardes esa clave en el código ni la compartas. Después ejecuta `cd .\\Backend_ChibchaWeb` y `.\mvnw.cmd spring-boot:run` desde esa misma ventana. Si cierras la ventana, tendrás que volver a definir las variables antes de iniciar el backend. El proyecto no guarda la clave SMTP. Sin credenciales válidas, el backend arranca, pero no se enviarán los correos.

## Patrones de diseño

- **Proxy:** `ProxyAutenticacion` envuelve `ServicioAutenticacionReal`. Antes de validar credenciales revisa el bloqueo; después del fallo cuenta intentos y bloquea al tercero. No contiene la consulta de usuario ni la comprobación de contraseña.
- **Factory Method:** `CreatorGestorEnvioCorreo` define `crearCorreo` y el flujo de envío. `CreatorCorreoRecuperacionContrasenia` construye `CorreoRecuperacionContrasenia`; `ServicioCorreoSmtp` solo envía el producto, con remitente y destinatario.
- **Template Method:** `ValidadorTarjeta.validar` fija los pasos comunes (longitud/dígitos, vencimiento y checksum Luhn) y delega la regla de franquicia en `ValidadorVisa`, `ValidadorMastercard` o `ValidadorDiners`. El código de seguridad se valida y no se almacena; el número guardado queda enmascarado.
- **Strategy:** `EstrategiaExportacionXmlSolicitud` tiene estrategias separadas para registro (`EstrategiaXmlRegistro`) y transferencia (`EstrategiaXmlTransferencia`). `ExportadorSolicitudDominio` selecciona la estrategia según el tipo de solicitud. Genera una vista previa XML; no transmite el archivo al registrador externo.

## Notas de implementación

- `Rol` y `Permiso` son entidades persistentes: un usuario tiene un rol y ese rol lista los nombres de módulos autorizados.
- El frontend usa el proxy de Vite para enviar `/api` a Spring Boot en el puerto 8081.
- Las vistas React reutilizan las plantillas originales suministradas en `ChibchaWeb/src/presentation/reference`. `ReferenceTemplate` conserva el HTML/CSS y elimina scripts incrustados; React controla la sesión, validación y llamadas a la API. La landing conserva el flujo de iniciar sesión, registrarse y recuperar acceso; cada rol abre su HTML y conecta sus controles con las operaciones existentes. Las páginas separadas de petición y recibo también se usan para mostrar formularios y recibos con información persistida, sustituyendo los datos estáticos de demostración.
- Los flujos conectados siguen las actividades disponibles: consulta de disponibilidad y envío de solicitud de dominio; captura/validación de tarjeta; lista, detalle y decisión del analista de dominios; lista, detalle y gestión de tickets; y consulta del resumen del distribuidor. El diagrama indica iniciar cobro al aceptar una solicitud, pero no hay integración de pagos para ejecutarlo. Tampoco se calcula una liquidación nueva del distribuidor: el modelo no asocia dominios ni recibos con distribuidores.
- `MAIL_FROM` admite sobrescritura por entorno; su valor predeterminado es el correo solicitado.
- La aplicación no obliga a HTTPS, de acuerdo con los RNF vigentes compartidos.
- La sesión de bloqueo es local al proceso. No usa Redis ni una tabla de bloqueos.

## Verificación conocida

La compilación del backend se ejecuta con `mvnw.cmd -DskipTests compile`. En este equipo el empaquetado/arranque de Vite puede quedar bloqueado por Windows Application Control al cargar el módulo nativo de Rollup. Tampoco se pudo insertar datos en una instancia real durante esta edición porque no hay PostgreSQL escuchando en `localhost:5432` ni está disponible Docker/psql; el sembrador queda conectado al inicio del backend para ejecutarse cuando se levante PostgreSQL.
