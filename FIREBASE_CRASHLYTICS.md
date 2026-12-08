# Firebase Crashlytics en Punto de Cruz

El SDK `@react-native-firebase/crashlytics` está configurado para Android e iOS en el proyecto Firebase `punto-de-cruz-molly-2026`. Captura fallos nativos y excepciones JavaScript no controladas. No se asigna ningún ID de usuario ni se añaden atributos que contengan fotos, búsquedas o datos del inventario.

La recogida está desactivada al instalar la app. En el primer inicio aparece una pregunta específica para permitir o rechazar informes de errores, separada de la pregunta de Analytics. También se puede cambiar en **Perfil → Privacidad y datos → Permitir informes de errores**. El SDK puede necesitar un reinicio para aplicar una revocación. Los informes pendientes en el dispositivo se eliminan al rechazar el permiso o al iniciar la app con el permiso denegado. Los informes ya enviados no se borran mediante este control.

## Verificación pendiente en dispositivo

Crashlytics requiere una compilación nativa nueva. `expo-dev-client` puede interceptar fallos durante el desarrollo, así que la prueba debe hacerse con una compilación `preview` o `production` sin cliente de desarrollo.

1. Instala la nueva compilación de prueba, acepta los informes de errores y cierra y vuelve a abrir la app para asegurar que el permiso esté aplicado.
2. En una copia de prueba temporal, invoca `crash(getCrashlytics())` desde `@react-native-firebase/crashlytics` mediante un botón de prueba. No incluyas ese botón en una versión publicada.
3. Reinicia la app después del cierre forzado y comprueba **Firebase Console → Crashlytics**. El primer informe puede tardar unos minutos.
4. En iOS, comprueba también que la compilación haya ejecutado la fase **[Firebase] Upload Crashlytics Symbols** y que la traza aparezca simbolicada. En Android, el plugin de Expo aplica el plugin Gradle de Crashlytics.

La configuración iOS de los símbolos está en `plugins/with-crashlytics-symbols.js`. RNFirebase 23.8.8 usa CocoaPods; la fase ejecuta `${PODS_ROOT}/FirebaseCrashlytics/run` e incluye las rutas de entrada de los dSYM. El plugin actualiza una fase previa con el mismo nombre en lugar de duplicarla. La plataforma web no usa Crashlytics.

Los archivos de cliente de Firebase se mantienen fuera de Git. Para las rutas locales y las variables de archivo de EAS, consulta `FIREBASE_ANALYTICS.md`. Las credenciales de firma y los AAB/APK/IPA tampoco se versionan.
