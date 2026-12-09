=== Libros de patrones - Importación semanal ===
Requires at least: 6.0
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPL-2.0-or-later

Requiere el plugin Libros de patrones (pdcr_book). Importa hasta dos publicaciones
nuevas por semana desde revistasgratisdemanualidades.blogspot.com. Los jueves a
las 10:00 Europe/Madrid; Halloween tiene prioridad en octubre y Navidad en diciembre. Se completa con
otros temas. Funciona íntegramente en PHP, con una cola reanudable de WP-Cron.
Si no hay visitas a WordPress, la ejecución puede retrasarse. No necesita Node,
Codex ni un ordenador local encendido.

En Libros de patrones > Importación semanal se activa, consulta y ejecuta la
importación. El botón manual también respeta el máximo de dos libros por semana.
No se duplican las publicaciones conocidas. Los libros grandes se dividen en
volúmenes de hasta 25 páginas con portada compartida e identidades independientes;
la app aplica su desbloqueo existente por anuncio recompensado durante 30 días.
Los originales quedan en Medios. No se cambia ningún libro publicado anteriormente.
Los fallos se muestran en el panel y permiten reanudar la cola sin borrar archivos.

PDF: FPDF 1.9.0, commit 051b70e4c57dedc88df41b1eff1c62894e5f9ed0, repositorio
oficial https://github.com/Setasign/FPDF. Licencia original en vendor/FPDF-LICENSE.txt.
El archivo vendor/fpdf.php solo añade el espacio de nombres PDCR_Importer_Vendor
y la importación de Exception para evitar conflictos con otras instalaciones.
El adaptador includes/pdf.php conserva la transparencia parcial de PNG indexados.
JPEG se incrusta sin recomprimir y cada página mantiene sus dimensiones originales.

Los endpoints /wp-json/pattern-books-importer/v1/status, /settings y /run requieren
manage_options. El catálogo público incorpora publishedAt (fecha de publicación
en WordPress) para ordenar los libros por antigüedad en la app. Los restantes
campos conservan su formato y valores. La desactivación detiene
los eventos del importador y conserva los libros, los adjuntos y los registros.
