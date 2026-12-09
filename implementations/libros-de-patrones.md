# Libros de patrones

La sección está en **Inicio y Explorar → Revistas y libros de punto de cruz**. Carga un catálogo público
de WordPress con las páginas en orden y un botón **Descargar PDF**.
Las imágenes y PDF de `out` no se incluyen en la aplicación: las imágenes se
cargan por URL y el PDF se guarda en la carpeta de descarga al solicitarlo. La app guarda una
copia del catálogo para poder mostrar los libros conocidos sin conexión.

## Ordenar la colección

La pantalla de libros incluye un selector **Ordenar por**, con **Más recientes**
por defecto, **Más antiguos**, **Más páginas**, **Menos páginas**,
**Desbloqueados primero** y **Título: A–Z**. El orden por antigüedad utiliza la
fecha de publicación en WordPress (`publishedAt`), que corresponde a la
incorporación al catálogo y no al año de edición de la revista original.
Los catálogos antiguos guardados sin fechas utilizan los IDs de creación como
alternativa hasta que se actualizan desde la red.

La app guarda la preferencia en AsyncStorage, vuelve al principio de la lista al
elegir un orden y mantiene todos los libros visibles. La opción de desbloqueados
prioriza solo los accesos vigentes y se recalcula al conceder una recompensa,
caducar un acceso o volver a la colección. Los empates de páginas se resuelven
por antigüedad y los títulos se ordenan teniendo en cuenta el idioma y los números.

El importador de WordPress **1.1.0** añade `publishedAt` a las 38 entradas del
catálogo mediante el filtro REST, sin modificar las imágenes, PDF, identidades,
rewards ni la programación semanal. El plugin base del repositorio también
incluye el campo. Las aplicaciones anteriores pueden ignorarlo sin cambios.

El selector es un cambio de interfaz de la app: **requiere una nueva compilación
para aparecer en una versión instalada que todavía no lo incluya**. La
automatización del servidor sigue funcionando de manera independiente.
`npm run check:pattern-book-sort` verifica los seis criterios, accesos que
caducan, cachés sin fechas, títulos numéricos, persistencia, selecciones rápidas
y el funcionamiento del selector y la lista. La comprobación del catálogo real
está en `out/book-sort-verification.json`.

## Añadir novedades con un solo comando

```sh
# Previsualizar títulos y URLs sin descargar ni publicar:
npm run sync:pattern-books -- --dry-run --limit 3

# Con WP_USERNAME y WP_APP_PASSWORD definidos en el entorno:
npm run sync:pattern-books -- --limit 3
```

`sync:pattern-books` busca novedades, descarga y verifica las imágenes y el PDF,
divide cada publicación en volúmenes de hasta 25 páginas y publica las entradas
completas en WordPress. La app las recibe al abrir la colección o actualizarla,
sin recompilar. Cada entrada conserva el sistema existente de anuncio recompensado
para acceder a sus imágenes y PDF durante 30 días. Cada volumen tiene su propia
identidad y su propio desbloqueo.

El tema por defecto es `auto`: durante octubre, según la fecha de Europe/Madrid,
consulta primero Halloween y durante diciembre consulta primero Navidad; después
completa el lote con otros libros de punto de cruz. Solo selecciona publicaciones de punto de cruz; descarta otras manualidades
y omite las publicaciones ya importadas, incluso si están divididas en volúmenes.
La prioridad depende de que el título o las etiquetas identifiquen el tema; no
analiza el contenido visual de las páginas. Si el blog no ofrece suficientes
novedades, importa las disponibles; cero novedades termina sin publicar nada.

```sh
npm run sync:pattern-books -- --theme halloween --limit 3
npm run sync:pattern-books -- --theme christmas --limit 5
npm run sync:pattern-books -- --theme all --limit 3
npm run check:pattern-book-import
```

`--theme halloween` y `--theme christmas` fuerzan la prioridad en cualquier mes;
`--theme all` la desactiva. `--limit` indica publicaciones de origen, no volúmenes, y admite 1–100
(10 por defecto). Los libros anteriores conservan su orden, archivos e identidad;
las novedades se añaden al final. No se vuelve a escribir un libro publicado.
Los volúmenes comparten la portada, conservan todas sus páginas en orden y no
repiten la portada dentro de los PDF. El enlace de origen permanece en los
metadatos locales y no se publica en la app.

Todos los archivos se preparan antes de publicar las entradas. Si una subida se
interrumpe, la siguiente ejecución conserva y reanuda el lote pendiente antes de
buscar más novedades. Mantén `out` hasta completar ese lote. Los registros de
subida y los nombres deterministas permiten reutilizar los adjuntos existentes.
Un error al consultar WordPress detiene la búsqueda para evitar una importación
sin comprobar duplicados. Ejecuta una sola sincronización a la vez.

`WP_URL` permite seleccionar otro WordPress; por defecto se usa el catálogo ya
configurado de Molly Digital. El importador no cambia la URL de la app. Para otro
catálogo hay que configurar `EXPO_PUBLIC_PATTERN_BOOKS_URL` al compilar.
No se guardan contraseñas en texto plano. El comando realiza un lote por ejecución;
no instala ni activa una programación periódica por sí mismo.

### Programación semanal en WordPress

El plugin **Libros de patrones - Importación semanal**, instalado y activo en
WordPress, sustituye la ejecución local. Está programado los **jueves a las
10:00, Europe/Madrid**, con ajuste automático de horario de verano. Importa hasta
dos publicaciones de origen por semana; cada una puede generar varios volúmenes
de hasta 25 páginas. Halloween tiene prioridad durante octubre y Navidad durante
diciembre. La selección se completa con otros temas si faltan novedades del tema preferente.

La gestión está en **Libros de patrones → Importación semanal**:
`https://mollydigital.manu-scholz.com/wp-admin/edit.php?post_type=pdcr_book&page=pdcr-weekly-import`.
Permite activar o desactivar la programación, consultar el progreso y ejecutar
una importación manual, que también respeta el límite semanal. Se reservan las
identidades de los dos libros para impedir ejecuciones duplicadas; un libro
reanudado en otra semana también consume el cupo de esa semana al publicarse.

El trabajo se ejecuta por pasos cortos en una cola de WP-Cron, con bloqueo entre
procesos, reintentos acotados y conservación del progreso. La desactivación no
borra libros, adjuntos ni registros. Los endpoints de administración requieren
`manage_options`. El catálogo público y el reward independiente de 30 días de
la app conservan el mismo formato e identificadores.

El servidor no necesita Node ni credenciales de WordPress guardadas en el plugin;
usa las funciones internas de WordPress. El ordenador local puede estar apagado.
WP-Cron está habilitado en este servidor: si no hay visitas a WordPress, las
ejecuciones y sus pasos pueden retrasarse hasta la siguiente visita.

El 15 de octubre de 2026 se completó una prueba real enteramente en el servidor:
**Winnie Pooh (10 páginas)** y **Cartoon Network (34 páginas, dos volúmenes)**.
Son **tres entradas y 44 páginas nuevas**; el catálogo pasa a **38 entradas y
709 páginas**. Se verificaron los hashes de los PDF, dimensiones y orden de
las páginas, los JPEG incrustados sin recomprimir y la integridad de las 35
entradas anteriores. La API rechazó un nuevo intento por superar los dos libros
de la semana y negó el acceso anónimo a la administración. El informe está en
`out/wordpress-server-import-verification.json`.

Solo después de estas comprobaciones se dejó en estado **PAUSED** la
automatización de Codex `importar-dos-libros-cada-semana`. La próxima ejecución
del plugin está prevista para el **22 de octubre de 2026 a las 10:00 de Madrid**.
El instalador temporal de Code Snippets se eliminó: el nuevo plugin funciona de
forma independiente y no modifica los snippets anteriores.

El código está en `wordpress/pattern-books-importer` y el ZIP instalable en
`wordpress/pattern-books-importer.zip`. Incluye FPDF 1.9.0 bajo su licencia original,
con espacio de nombres propio y un adaptador para conservar la transparencia
parcial de PNG indexados. `npm run check:wordpress-importer` prueba la cola,
reanudación, cuotas, horario de Madrid/DST, exclusión de la plantilla de Blogger,
volúmenes y JPEG; necesita PHP CLI (`PHP_BINARY` permite indicar su ruta). También
se comparó el renderizado de 26 páginas PNG con sus píxeles y transparencia originales.

### Lanzador local conservado para operaciones manuales

La programación local de Codex está desactivada. El lanzador de PowerShell sigue
disponible para las importaciones manuales expresamente solicitadas:

```powershell
powershell.exe -NoProfile -File .\build-scripts\sync-pattern-books.ps1 -Limit 2 -Theme auto
```

Este comando local no instala ni reactiva la programación de Codex. La cuota del
plugin se aplica a las ejecuciones de WordPress; evita mezclar importaciones
manuales locales con el lote semanal salvo que se solicite añadir libros aparte.

El lanzador de PowerShell carga `.wordpress-import.credentials.local.xml`,
ignorado por Git. Windows DPAPI cifra la contraseña para el usuario de Windows
y este equipo; la credencial debe regenerarse si se cambia de usuario o equipo.
No depende de `out`, que contiene los archivos descargados y los registros de
subida. El lanzador limita las credenciales al proceso de importación y restaura
las variables de entorno al terminar. La previsualización se puede ejecutar con
`-DryRun`. El 15 de octubre se comprobó que encuentra dos novedades sin publicar.

### Importación publicada el 15 de octubre de 2026

Se ha ejecutado la sincronización y publicado **10 nuevas publicaciones de origen**
como **17 libros/volúmenes**, con **312 páginas nuevas**. El catálogo pasa de 18
a **35 entradas**, con **665 páginas** en total. La búsqueda priorizó Halloween,
sin encontrar novedades de punto de cruz con ese tema en la fuente actual.

Se comprobó que las 18 entradas anteriores siguen intactas, que los 17 PDF
publicados coinciden por SHA-256 con los archivos locales y que las nuevas
identidades aplican el desbloqueo independiente de 30 días. También pasaron los
12 controles de recompensa y acceso. El informe está en
`out/import-verification.json`, ignorado por Git; no contiene credenciales.

## Generar la colección

```sh
npm install
npm run scrape:pattern-books
npm run check:pattern-books
```

El script consulta el catálogo actual de WordPress y la búsqueda pública de
https://revistasgratisdemanualidades.blogspot.com/ para preparar hasta diez
publicaciones nuevas cuyo título o etiquetas coinciden con punto de cruz.
Aplica la misma prioridad estacional que `sync:pattern-books`. Para cada publicación:

1. Crea `out/<título>/`, adaptando caracteres incompatibles con Windows.
2. Descarga las imágenes del artículo como `1.jpg`, `2.jpg`, etc. (o `.png`
   según el formato real), en el orden del HTML. Utiliza la resolución original
   de Blogger, excluye la miniatura duplicada de la plantilla y omite etiquetas
   `img` vacías que no contienen una imagen.
3. Crea `<título>.pdf` dentro de esa carpeta, con una imagen por página, en el
   mismo orden y sin recortar, deformar ni volver a comprimir los JPEG.
4. Guarda `metadata.json` con la publicación de origen, URLs, dimensiones y
   sumas SHA-256 de las imágenes. `out/catalog.json` registra la colección local.
   El scraping nunca genera referencias estáticas a estos archivos para Metro.

Los títulos repetidos reciben un sufijo derivado de la URL para evitar
sobrescrituras en Windows. Una ejecución posterior reutiliza las imágenes de
los libros completos si coinciden sus URLs y sumas de comprobación. Una
descarga fallida detiene el proceso; no se publica un PDF incompleto ni se
actualiza el catálogo local hasta terminar todos los libros.

Se admiten cuatro descargas simultáneas por libro, con tiempo límite y
reintentos acotados. El comando permite otro límite con `-- --limit N`.

## Comprobaciones

`npm run check:pattern-books` comprueba los libros del lote local, la numeración,
las sumas de comprobación, los títulos y el número de páginas de cada PDF.
También compara cada JPEG incrustado con el archivo correspondiente, de modo
que verifica directamente el contenido y el orden del PDF. Para los PNG compara
los píxeles y, cuando existe, la transparencia. Se ha revisado el renderizado
de las 353 páginas y completado una exportación de Android con Metro.

Esta primera colección contiene **353 imágenes y 10 PDF**. Los originales y
los PDF ocupan aproximadamente **382 MiB en disco**, fuera del paquete móvil.
La visualización y la exportación móvil necesitan una compilación de Expo con
sus módulos nativos habituales. No se han creado commits.

## WordPress

`wordpress/pattern-books.zip` contiene el plugin de esta colección. Registra la
sección **Libros de patrones** con un icono de libro en el menú de administración.
Cada libro permite ordenar las páginas arrastrándolas, seleccionar su PDF,
editar el enlace de origen y asignar el orden del libro en Atributos de página.
El catálogo público es `/wp-json/pattern-books/v1/books` y la gestión por API
está en `/wp-json/wp/v2/pattern-books`.

La subida utiliza variables de entorno, sin guardar contraseñas en archivos:

```sh
# Configurar WP_URL, WP_USERNAME y WP_APP_PASSWORD en el entorno del terminal.
npm run upload:pattern-books
npm run check:wordpress-pattern-books
```

El script admite lotes de cualquier tamaño y exige el plugin activo antes de subir nada. Crea cada libro en borrador,
sube las imágenes con nombres deterministas y numerados, las vincula al libro,
sube su PDF y publica el registro completo. Guarda un registro reanudable en
`out/wordpress-upload-state.json` y busca por identificadores deterministas para
evitar duplicados. Cada PDF e imagen queda asociado a su libro en Medios, con un
título que incluye el nombre del libro y el número de página.

Al terminar verifica las publicaciones nuevas y el orden, dimensiones y acceso
público de sus archivos, además de comprobar que las entradas anteriores siguen
intactas. `EXPO_PUBLIC_PATTERN_BOOKS_URL` permite reemplazar
la URL del catálogo al compilar; nunca debe contener credenciales. `out/wordpress-catalog.json`
guarda la respuesta verificada. Los archivos y registros de `out` están ignorados
por Git.

La colección inicial se publicó en **https://mollydigital.manu-scholz.com/**:
**10 libros, 353 imágenes y 10 PDF**, agrupados por libro y con las páginas
ordenadas. El plugin ya estaba activo al iniciar la importación. El acceso al
catálogo y a los 363 archivos se ha comprobado sin credenciales, con dimensiones,
longitudes de archivo y tipos MIME coincidentes con los originales.

El catálogo configurado en la app es
`https://mollydigital.manu-scholz.com/wp-json/pattern-books/v1/books`.
La administración está en
`https://mollydigital.manu-scholz.com/wp-admin/edit.php?post_type=pdcr_book`.
Las credenciales de aplicación se usan solo para la API y no se guardan en
código ni en los registros de subida. La exportación Android se ha comprobado
sin imágenes ni PDF de libros dentro del paquete.

Después de verificar los 363 archivos en WordPress, se ha eliminado la carpeta
local `out` a petición del usuario. La app funciona sin ella. Los comandos de
comprobación de archivos locales y de subida requieren volver a generar el archivo local
con `npm run scrape:pattern-books`; no son necesarios para compilar ni usar la app.
`npm run check:wordpress-pattern-books` comprueba la colección remota actual sin
necesitar `out` ni credenciales de WordPress.

## Desbloqueo por libro

La tarjeta de Inicio conserva su diseño, con el naranja primario `#d35400`,
icono de libro y enlace a la colección. La antigua ruta `/vip-patterns` redirige
a la colección: se ha retirado el desbloqueo general VIP.

Cada libro requiere completar su propio anuncio recompensado. Se reutiliza la
unidad configurada `ca-app-pub-3738413299329691/1772975531`, con anuncios de prueba
en desarrollo. Solo el evento nativo `EARNED_REWARD` concede acceso a **las imágenes
y al PDF de ese libro durante 30 días**, contados desde la recompensa. No se
acumulan días ni se desbloquean otros libros. La portada es una vista previa.

La fecha de caducidad se guarda en AsyncStorage por catálogo e identificador de
importación del libro (o ID como alternativa). Persiste al cerrar y reabrir la app
en el mismo dispositivo. Se comprueba al entrar, al volver del segundo plano y
con un temporizador de caducidad. La pantalla de detalle también protege entradas
directas. El PDF comprueba de nuevo el acceso antes de descargar y de guardar.
Un anuncio cerrado antes de la recompensa, errores de anuncios y errores al guardar
mantienen el libro bloqueado. Los eventos de recompensa repetidos se consumen una vez.

El bloqueo se aplica dentro de la app. Los archivos de WordPress siguen siendo
públicos por URL, y un PDF ya exportado no se puede retirar al caducar el acceso.
Reinstalar la app o borrar sus datos elimina los desbloqueos locales.

`npm run check:pattern-book-access` verifica persistencia, independencia de libros,
caducidad exacta, anuncios incompletos/fallidos, eventos repetidos, errores de
almacenamiento, el bloqueo de la pantalla y la caducidad durante una descarga.
La entrega de anuncios y los eventos nativos deben comprobarse en una compilación
instalada en dispositivo; las pruebas automatizadas utilizan eventos simulados.

## Volúmenes y descarga directa

Los cinco libros con más de 25 páginas se han dividido en **13 volúmenes de hasta
25 páginas**, conservando todas las imágenes y su orden. Los otros cinco libros
se mantienen completos. La colección pasa a **18 entradas, 353 imágenes y 18 PDF**.
Cada volumen usa el título original seguido de `- Volumen N`, la misma portada
de su serie y un PDF con únicamente sus páginas. No se repiten imágenes ni se
añade la portada como una página extra en los volúmenes posteriores.

Cada volumen se desbloquea por separado durante 30 días. El volumen 1 mantiene
el identificador del libro original; los posteriores tienen identificadores
propios. La tarjeta de Inicio ya no incluye la badge «Un anuncio por libro».
Se ha retirado el enlace a la publicación original de la app y vaciado ese campo
en los registros publicados de WordPress. Los metadatos del scraping conservan
su origen para administración, sin mostrar un enlace en la app.

En Android, la primera descarga solicita acceso a una carpeta mediante el selector
del sistema. La app recuerda esa carpeta para las siguientes descargas y guarda
el PDF directamente, sin menú de compartir. Si se revoca el permiso, vuelve a
solicitar la carpeta. Cancelar el selector no descarga nada. En iOS se guarda en
`Archivos → En mi iPhone → Punto de Cruz → Libros`; la visibilidad de esa carpeta
requiere una nueva compilación con `UIFileSharingEnabled` y
`LSSupportsOpeningDocumentsInPlace`. En web se descarga mediante un archivo Blob.
Los archivos temporales de descarga se eliminan al terminar o fallar.

La división de la colección se prepara y publica de manera reanudable con:

```sh
npm run split:wordpress-pattern-books -- --prepare
# Con WP_USERNAME y WP_APP_PASSWORD definidos en el entorno:
npm run split:wordpress-pattern-books -- --apply
```

El plan, la copia del catálogo original y el registro de subida se guardan en
`tmp/pattern-book-volumes`, ignorado por Git. La preparación copia páginas del PDF
original sin recomprimir las imágenes y verifica contenido y orden. La revisión
de esta colección también ha comparado píxel a píxel el renderizado de las **258
páginas repartidas entre volúmenes** con sus originales. La publicación verifica
las sumas SHA-256 de todos los PDFs nuevos descargándolos por su URL pública.
Los archivos originales de WordPress se conservan, pero las entradas de la app
apuntan a los PDFs de cada volumen.

## Ampliar las imágenes

Al tocar una página desbloqueada se abre un visor a pantalla completa con la imagen
original, sin reducir su resolución al tamaño de la miniatura. Permite pellizcar
para ampliar hasta 8×, doble toque para alternar el zoom, arrastrar, botones de
ampliar/reducir/restablecer y navegación entre páginas. Solo carga una página en
el visor cada vez y restablece el zoom al cambiar de página. Incluye estados de
carga y error con reintento, controles accesibles y cierre con el botón Atrás de
Android. Utiliza la biblioteca de zoom y gestos ya instalada, con su propia raíz
de gestos dentro del modal. El acceso se comprueba antes de abrir o cambiar de
página; al caducar se cierra el visor y vuelve a mostrarse el bloqueo del libro.

## Revisión del 21 de octubre de 2026

Se revisaron los cambios de importación y ordenación antes de separarlos en
commits. Pasaron las 11 pruebas de importación, cola PHP y ordenación, las 12
comprobaciones de acceso y anuncios y el análisis de sintaxis de JavaScript y PHP.
La exportación de producción para Android se completó con Hermes (2240 módulos);
no incorpora PDF ni páginas descargadas de los libros. Las interacciones nativas
de anuncios siguen requiriendo una comprobación en dispositivo.

La comprobación remota confirmó 38 libros/volúmenes, 709 páginas y 747 archivos
públicos accesibles. El importador estaba activo, sin errores ni trabajo en curso,
y las diez publicaciones del lote local ya estaban completamente publicadas.

Tras esas comprobaciones se eliminaron 480 archivos temporales o regenerables
(295,6 MiB): copias locales de los libros y volúmenes ya publicados, registros del
lote completado, instaladores generados, exportación Android y salidas de pruebas.
Se conservaron los informes pequeños de verificación, los archivos finales de
Geranio y la credencial local cifrada, que sigue excluida de Git. El runtime PHP
extraído se mantiene porque las pruebas y el instalador lo utilizan; se eliminó
su ZIP de descarga duplicado. Las carpetas temporales de pruebas y PHP están
excluidas de Git; las imágenes diminutas de `build-scripts/fixtures` son datos
sintéticos necesarios para las pruebas y sí forman parte del código versionado.
