# Firebase Analytics en Punto de Cruz

Proyecto: `punto-de-cruz-molly-2026`. Android e iOS usan el identificador `com.paulaymanu113.puntodecruz`.

## Qué se mide

Cada cambio real de pantalla registra `screen_view` con un `screen_name` estable: `inicio`, `explorar`, `herramientas`, `alijo`, `perfil`, `patron`, `libros_de_patrones`, `libro_de_patrones`, `conversor`, `calculadora`, `ajustes` o `privacidad`. La antigua ruta VIP registra `vip_patrones` antes de redirigir a los libros. La pantalla de un patrón cuenta como `patron` independientemente del patrón concreto.

Eventos adicionales: `search_used` (pantalla y cantidad de resultados, tras 800 ms sin teclear), `category_select`, `pattern_open`, `book_open`, `tool_used` (calculadora, conversor o alijo) y `ui_action` con una acción fija. Las acciones cubren navegación hacia libros y ajustes, pestañas e inventario del alijo, selección de tela, pasos y PDF de patrones, orden y páginas de libros, desbloqueo, y conversión, vista, reinicio y exportación del conversor. No se envían términos de búsqueda, parámetros de navegación, nombres de patrones, fotografías, códigos de hilos ni cantidades del inventario.

La recopilación está desactivada inicialmente. En el primer inicio se ofrecen **Aceptar** y **Rechazar** con el mismo nivel de visibilidad. El usuario puede cambiar su elección en **Perfil → Ajustes → Permitir estadísticas de uso** y también en Privacidad y datos. Al desactivarla se detiene la recopilación y se restablecen los datos de Analytics del dispositivo. Se conserva la decisión anterior de quienes ya la hubieran aceptado o rechazado.

## Consultar las pantallas

Desde Firebase Console, abre la propiedad vinculada de Google Analytics 4. En GA4, ve a **Informes → Interacción → Páginas y pantallas**. Usa la dimensión **Título de página y nombre de pantalla** y ordena por **Vistas** para ver las más y menos visitadas. Compara también **Usuarios activos** y **Tiempo medio de interacción**: una pantalla con pocas vistas no implica necesariamente un problema. Para analizar recorridos, usa **Explorar → Exploración de rutas**.

## Verificar una compilación nueva

Esta integración usa código nativo: requiere recompilar e instalar la app en Android o iOS, mediante EAS o las herramientas nativas locales. Expo Go y un cliente de desarrollo compilado antes de añadir Firebase no contienen sus módulos. El error `RNFBAppModule not found` indica que la instalación no tiene ese módulo; reiniciar Metro o actualizar solo JavaScript no lo incorpora.

Para desarrollo Android con EAS, ejecuta `npx eas-cli@latest build --platform android --profile development`, instala el APK y después ejecuta `npx expo start --dev-client --clear`. Para compilar localmente, necesitas Java y el SDK de Android; usa `npx expo prebuild --platform android --no-install` y `npx expo run:android`. No desinstales una app con datos que quieras conservar sin hacer antes una copia.

En una compilación de prueba, navega por varias pantallas, usa el buscador y una herramienta, y comprueba que llegan `screen_view`, `search_used`, `tool_used` y `ui_action` a **Analytics → DebugView**. Después desactiva las estadísticas en Ajustes y confirma que dejan de llegar eventos. En Android, activa el modo de depuración con `adb shell setprop debug.firebase.analytics.app com.paulaymanu113.puntodecruz`; al terminar, desactívalo con `adb shell setprop debug.firebase.analytics.app .none.`. Los informes agregados pueden tardar más que DebugView.

## Configuración local y de compilación

Los archivos de cliente `google-services.json` y `GoogleService-Info.plist` quedan fuera de Git. Conserva las copias locales en la raíz y comprueba que sus identificadores de aplicación coincidan con `app.json`. No uses un JSON de cuenta de servicio en su lugar ni incluyas claves privadas o credenciales de firma.

En EAS, configura variables de entorno de tipo **File** llamadas `GOOGLE_SERVICES_JSON` y `GOOGLE_SERVICES_PLIST` en el entorno de la compilación, con el archivo de cliente de cada plataforma. `app.config.js` toma las rutas proporcionadas por esas variables y, cuando no existen, usa las rutas locales de `app.json`. Como los archivos locales están ignorados, no llegarán a EAS automáticamente.

Ejecuta `npm run check:firebase` para probar consentimiento, valores predeterminados y configuración. Estas pruebas usan dobles del SDK y no sustituyen la comprobación en dispositivo ni la recepción de eventos en Firebase.

Antes de publicar, revisa las fichas de privacidad y seguridad de datos de App Store Connect y Google Play para reflejar el nuevo SDK de análisis y su carácter opcional.

**Revisión de privacidad para España/UE:** el flujo usa aceptación expresa antes de activar Analytics y mantiene el rechazo y la retirada disponibles. Referencias: [Guía de cookies de la AEPD](https://www.aepd.es/guias/guia-cookies.pdf) y [Directrices 05/2020 del Comité Europeo de Protección de Datos](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en).
