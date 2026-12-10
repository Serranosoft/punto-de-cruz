# Firebase Analytics en Punto de Cruz

Proyecto: `punto-de-cruz-molly-2026`. Android e iOS usan el identificador `com.paulaymanu113.puntodecruz`.

## Qué se mide

Cada cambio real de pantalla registra `screen_view` con un `screen_name` estable: `inicio`, `explorar`, `herramientas`, `alijo`, `perfil`, `patron`, `libros_de_patrones`, `libro_de_patrones`, `conversor`, `conversor_hilos`, `calculadora`, `calculadora_hilo`, `ajustes` o `privacidad`. La antigua ruta VIP registra `vip_patrones` antes de redirigir a los libros. La pantalla de un patrón cuenta como `patron` independientemente del patrón concreto.

Eventos adicionales: `search_used` (pantalla y cantidad de resultados, tras 800 ms sin teclear), `category_select` y `category_view` (con `category_id` estable), `pattern_open`, `book_open` y `book_view` (con `book_id` del catálogo público), `tool_used` (con `tool`: `calc`, `conv` o `stash`) y `ui_action` con una acción fija. Las acciones cubren navegación hacia libros y ajustes, pestañas e inventario del alijo, selección de tela, pasos y PDF de patrones, orden y páginas de libros, desbloqueo, y conversión, vista, reinicio y exportación del conversor. No se envían términos de búsqueda, parámetros de navegación, nombres de patrones o revistas, fotografías, códigos de hilos ni cantidades del inventario.

En Android, Analytics comienza desactivado y lee `analytics_storage` de Google UMP después del formulario de AdMob. Se activa si el usuario lo concede o si UMP indica que el consentimiento no se aplica en su región. Se mantiene desactivado si se deniega, falta la señal o el usuario había rechazado expresamente las estadísticas en la app. En iOS permanece desactivado hasta que el usuario lo acepta en el primer inicio o desde Ajustes o Privacidad y datos. Crashlytics no forma parte del consentimiento de UMP: empieza desactivado y se activa en iOS desde la pregunta del primer inicio o desde Privacidad y datos.

En AdMob, **Privacidad y mensajes → Normativa europea → Consent Mode** debe estar activado para publicidad y estadísticas. Google aplica este ajuste a todas las apps y webs de la cuenta que tengan mensajes europeos, por lo que requiere revisar su alcance antes de activarlo. El SDK UMP incluido es 4.0.0. Sin esa configuración, el nuevo flujo Android no activa Analytics automáticamente en usuarios nuevos. El usuario puede cambiar las estadísticas en **Perfil → Ajustes → Permitir estadísticas de uso** y en Privacidad y datos. Si UMP denegó Analytics, intentar activarlas abre las opciones de privacidad de AdMob. Al desactivarlas se detiene la recopilación y se restablecen los datos de Analytics del dispositivo.

## Consultar las pantallas

Desde Firebase Console, abre la propiedad vinculada de Google Analytics 4. En GA4, ve a **Informes → Interacción → Páginas y pantallas**. Usa la dimensión **Título de página y nombre de pantalla** y ordena por **Vistas** para ver las más y menos visitadas. Compara también **Usuarios activos** y **Tiempo medio de interacción**: una pantalla con pocas vistas no implica necesariamente un problema. Para analizar recorridos, usa **Explorar → Exploración de rutas**.

En la propiedad GA4 están registradas las dimensiones de evento `category_id` (Categoría visitada), `book_id` (Revista abierta), `tool` (Herramienta usada), `screen` (Sección de la app) y `action` (Acción realizada). Para comparar categorías y revistas, crea una exploración filtrada por `category_view` o `book_view`, desglosa por la dimensión correspondiente y ordena por número de eventos. Las categorías o revistas que nunca se abren no aparecen en Analytics: compara el informe con la lista completa de categorías y el catálogo de revistas. Para herramientas y alijo, usa `tool_used` desglosado por `tool`, `screen_view` para `herramientas` y `alijo`, y `ui_action` filtrado por `screen=alijo` y desglosado por `action`. Los desgloses nuevos empezarán a poblarse tras instalar una compilación que envíe los parámetros; no reconstruyen el histórico anterior.

## Verificar una compilación nueva

Esta integración usa código nativo: requiere recompilar e instalar la app en Android o iOS, mediante EAS o las herramientas nativas locales. Expo Go y un cliente de desarrollo compilado antes de añadir Firebase no contienen sus módulos. El error `RNFBAppModule not found` indica que la instalación no tiene ese módulo; reiniciar Metro o actualizar solo JavaScript no lo incorpora.

Para desarrollo Android con EAS, ejecuta `npx eas-cli@latest build --platform android --profile development`, instala el APK y después ejecuta `npx expo start --dev-client --clear`. Para compilar localmente, necesitas Java y el SDK de Android; usa `npx expo prebuild --platform android --no-install` y `npx expo run:android`. No desinstales una app con datos que quieras conservar sin hacer antes una copia.

En una compilación de prueba, navega por varias pantallas, usa el buscador y una herramienta, y comprueba que llegan `screen_view`, `search_used`, `tool_used` y `ui_action` a **Analytics → DebugView**. Después desactiva las estadísticas en Ajustes y confirma que dejan de llegar eventos. En Android, activa el modo de depuración con `adb shell setprop debug.firebase.analytics.app com.paulaymanu113.puntodecruz`; al terminar, desactívalo con `adb shell setprop debug.firebase.analytics.app .none.`. Los informes agregados pueden tardar más que DebugView.

## Configuración local y de compilación

Los archivos de cliente `google-services.json` y `GoogleService-Info.plist` quedan fuera de Git. Conserva las copias locales en la raíz y comprueba que sus identificadores de aplicación coincidan con `app.json`. No uses un JSON de cuenta de servicio en su lugar ni incluyas claves privadas o credenciales de firma.

En EAS, configura variables de entorno de tipo **File** llamadas `GOOGLE_SERVICES_JSON` y `GOOGLE_SERVICES_PLIST` en el entorno de la compilación, con el archivo de cliente de cada plataforma. `app.config.js` toma las rutas proporcionadas por esas variables y, cuando no existen, usa las rutas locales de `app.json`. Como los archivos locales están ignorados, no llegarán a EAS automáticamente.

Ejecuta `npm run check:firebase` para probar consentimiento, valores predeterminados y configuración. Estas pruebas usan dobles del SDK y no sustituyen la comprobación en dispositivo ni la recepción de eventos en Firebase.

Antes de publicar, revisa las fichas de privacidad y seguridad de datos de App Store Connect y Google Play para reflejar el nuevo SDK de análisis y su carácter opcional.

**Revisión de privacidad para España/UE:** el flujo Android requiere que AdMob solicite aceptación expresa para Analytics donde se exige consentimiento y mantiene el rechazo y la retirada disponibles. Referencias: [nota de la AEPD sobre apps móviles](https://www.aepd.es/guias/nota-tecnica-apps-moviles.pdf) y [guía de UMP sobre Consent Mode](https://developers.google.com/admob/android/privacy/consent-mode).
