# Alta de patrones normales

Procedimiento indicado por la usuaria y probado con **Flores / Geranio** el 21 de octubre de 2026.

1. Elegir un patrón gratuito de punto de cruz en DMC que no esté ya en `src/utils/data.js`.
2. Descargar su PDF desde la sesión de DMC. Conservar el contenido original y renombrarlo como `patron-{categoria}-{patron}.pdf` (minúsculas, sin tildes y con guiones).
3. Descargar la fotografía de portada de la ficha de DMC. Revisarla visualmente para no confundirla con las fotografías de los materiales. Guardarla como `patron-0`.
4. Revisar todas las páginas del PDF. Renderizar a alta resolución y recortar únicamente los gráficos del patrón, sin los encabezados, instrucciones ni pies de página. Mantener completos los símbolos y las anotaciones del gráfico. Si un gráfico es muy grande, dividirlo por la mitad horizontalmente y ordenar primero la parte superior y después la inferior.
5. Recortar también la caja de colores e hilos propia de cada patrón: incluir símbolos, referencias DMC, número de hebras e indicaciones de puntadas. Si un PDF incluye varios patrones con leyendas diferentes, guardar la leyenda correspondiente a cada uno. Crear en Cloudinary (`dvuvk6yrw`) la carpeta de categoría y la subcarpeta del patrón (por ejemplo, `Flores/Geranio`) y subir allí la portada y los recortes; no dejarlos en la raíz. Numerarlos desde `patron-0`, con la leyenda después de su gráfico. Registrar los `public_id` realmente devueltos, incluidos sus sufijos automáticos, en el orden de lectura. Comprobar que todos los archivos aparecen en la carpeta correcta y que sus enlaces siguen funcionando después de cualquier movimiento.
6. Subir el PDF original renombrado a Medios de WordPress. Comprobar previamente que no existe para evitar duplicados. Registrar la URL real y su carpeta de año/mes.
7. Añadir la lista de imágenes en `src/utils/pattern-resources.js`; la primera imagen se usa como portada. Añadir la entrada en la categoría correspondiente de `src/utils/data.js` con `getPatternCover`, `getPatternStepCount`, `fetch` e `isNew: true`. Crear categorías cuando sean necesarias.
8. Registrar la carpeta del PDF en `PDF_UPLOAD_FOLDERS` de `app/item.js`. Añadir el nombre en todos los diccionarios de `src/utils/locales/`.
9. Verificar los archivos publicados, el orden de las imágenes y las traducciones. `data.js` ya añade un paso adicional para descargar el PDF: no sumarlo otra vez al número de imágenes.

La subida de archivos no actualiza por sí sola el catálogo de las versiones instaladas: el catálogo está incluido en la app y requiere distribuir una actualización para que aparezcan las entradas nuevas.

## Primera prueba: Geranio

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-geranium-pattern
- Referencia DMC: `PAT2170`.
- Clave: `flores-geranio`; categoría existente `Flores`.
- Carpeta de Cloudinary: `Flores/Geranio` (los tres archivos están dentro; sus `public_id` y enlaces se conservaron al moverlos).
- Cloudinary, en orden: `patron-0_jxmes8` (portada), `patron-1_ff2w3e` (gráfico), `patron-2_cg7kyt` (caja de colores e hilos).
- Gráfico: página 3 del PDF; una imagen de 1859 × 1878 píxeles, sin división.
- Caja de colores e hilos: página 3 del PDF; una imagen independiente de 2313 × 860 píxeles.
- WordPress: medio `3082`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-flores-geranio.pdf`.
- Nombre traducido en los 55 idiomas de la app.
- Archivos, manifiesto y comprobante de subida locales: `out/normal-patterns/flores-geranio/` (excluidos de Git).
- Verificación: el PDF descargado de WordPress conserva el SHA-256 del original; la portada y el gráfico publicados en Cloudinary conservan los mismos píxeles que los archivos preparados.

## Segundo patrón: Trío de rosas

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-trio-of-roses
- Referencia DMC: `PAT2172`; clave `flores-trio-de-rosas`, categoría `Flores`.
- Carpeta de Cloudinary: `Flores/Trío de rosas`, con tres imágenes.
- Orden: `patron-0_xdec49` (foto original de portada), `patron-1_shhgzt` (gráfico), `patron-2_jrop7j` (caja de colores e hilos propia).
- Gráfico y leyenda de la página 3 del PDF: 2037 × 2037 y 2313 × 794 píxeles, respectivamente. El gráfico se mantiene entero por su tamaño moderado.
- WordPress: medio `3083`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-flores-trio-de-rosas.pdf`.
- Nombre traducido en los 55 idiomas; cuatro pasos en la app: portada, gráfico, leyenda y descarga del PDF.
- Archivos y manifiesto locales: `out/normal-patterns/flores-trio-de-rosas/`, excluidos de Git.
- Verificación: el PDF publicado conserva el SHA-256 del original; las tres imágenes de Cloudinary conservan los píxeles de los archivos preparados. Se comprobó visualmente que la carpeta contiene los tres archivos y que el catálogo muestra cuatro pasos.

## Lote de cuatro categorías

### Modernos / Art Déco

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-art-deco; referencia `PAT2173`.
- Clave: `modernos-art-deco`. Carpeta: `Modernos/Art Déco`, con 3 imágenes.
- Cloudinary, en orden: `patron-0_elczas`, `patron-1_nxzzof`, `patron-2_urqoc2`.
- Recortes: 2181 × 1908, 2319 × 834 píxeles; gráficos completos y leyenda de hilos al final. Se conserva el gráfico original sin dividir por su tamaño moderado.
- WordPress: medio `3084`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-modernos-art-deco.pdf`.
- 4 pasos en la app, incluido el PDF; nombres en los 55 idiomas.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 e imágenes idénticas por píxeles.
- Archivos y manifiesto locales: `out/normal-patterns/modernos-art-deco/`, excluidos de Git.

### Animales / Pluma de arrendajo

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-jay-feather; referencia `PAT2171`.
- Clave: `animales-pluma-de-arrendajo`. Carpeta: `Animales/Pluma de arrendajo`, con 3 imágenes.
- Cloudinary, en orden: `patron-0_y6wbac`, `patron-1_exse5h`, `patron-2_szfk5q`.
- Recortes: 1953 × 1950, 2319 × 897 píxeles; gráficos completos y leyenda de hilos al final. Se conserva el gráfico original sin dividir por su tamaño moderado.
- WordPress: medio `3085`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-animales-pluma-de-arrendajo.pdf`.
- 4 pasos en la app, incluido el PDF; nombres en los 55 idiomas.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 e imágenes idénticas por píxeles.
- Archivos y manifiesto locales: `out/normal-patterns/animales-pluma-de-arrendajo/`, excluidos de Git.

### Navidad / Gato con luces

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-cat-christmas-lights; referencia `PAT2158`.
- Clave: `navidad-gato-con-luces`. Carpeta: `Navidad/Gato con luces`, con 3 imágenes.
- Cloudinary, en orden: `patron-0_qmzz9c`, `patron-1_msfdka`, `patron-2_xmdxoj`.
- Recortes: 2064 × 2853, 2322 × 2670 píxeles; gráficos completos y leyenda de hilos al final. Se conserva el gráfico original sin dividir por su tamaño moderado.
- WordPress: medio `3086`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-navidad-gato-con-luces.pdf`.
- 4 pasos en la app, incluido el PDF; nombres en los 55 idiomas.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 e imágenes idénticas por píxeles.
- Archivos y manifiesto locales: `out/normal-patterns/navidad-gato-con-luces/`, excluidos de Git.

### Perros / Jack Russell

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-pattern-jacky-the-russell; referencia `PAT2117`.
- Clave: `perros-jack-russell`. Carpeta: `Perros/Jack Russell`, con 4 imágenes.
- Cloudinary, en orden: `patron-0_uumtwa`, `patron-1_chchtt`, `patron-2_uqge3m`, `patron-3_nepl0i`.
- Recortes: 2358 × 2355, 2349 × 2355, 2322 × 2544 píxeles; gráficos completos y leyenda de hilos al final. Se conservan las versiones en color y con símbolos del gráfico.
- WordPress: medio `3087`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-perros-jack-russell.pdf`.
- 5 pasos en la app, incluido el PDF; nombres en los 55 idiomas.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 e imágenes idénticas por píxeles.
- Archivos y manifiesto locales: `out/normal-patterns/perros-jack-russell/`, excluidos de Git.

## Segundo lote de tres categorías

### Cocina / Frutas y verduras

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-pattern-mini-fruit-vegetables; referencia `PAT2153`.
- Clave: `cocina-frutas-y-verduras`. Carpeta de Cloudinary: `Cocina/Frutas y verduras`, con 19 imágenes.
- Orden: portada original, gráficos y cajas de colores e hilos. Dieciséis motivos individuales de la página 2, en orden de lectura, y dos cajas de colores y puntadas de las páginas 4 y 5.
- Cloudinary: `patron-0_yjbrwf`, `patron-1_jjhvdy`, `patron-2_sqwsxn`, `patron-3_kv5onu`, `patron-4_i1llno`, `patron-5_xl3xcd`, `patron-6_mm52sf`, `patron-7_tczyq5`, `patron-8_kea8xk`, `patron-9_aoqefs`, `patron-10_ejw9g1`, `patron-11_uimlss`, `patron-12_ozedwy`, `patron-13_ojxfhc`, `patron-14_krqepj`, `patron-15_cbvona`, `patron-16_q46w8t`, `patron-17_pecikf`, `patron-18_y7wlqp`.
- Recortes renderizados a 4800 píxeles de lado largo; gráficos completos, sin división horizontal por su tamaño moderado.
- WordPress: medio `3089`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-cocina-frutas-y-verduras.pdf`.
- Nombres en los 55 idiomas; 20 pasos en la app, incluido el PDF.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 y todas las imágenes idénticas por píxeles.
- Archivos originales, recortes, manifiesto y comprobantes locales: `out/normal-patterns/cocina-frutas-y-verduras/`, excluidos de Git.

### Sencillo / Monte Fuji

- Ficha: https://www.dmc.com/ES/es/products/mini-cross-stitch-red-fuji; referencia `PAT2184`.
- Clave: `sencillo-monte-fuji`. Carpeta de Cloudinary: `Sencillo/Monte Fuji`, con 3 imágenes.
- Orden: portada original, gráficos y cajas de colores e hilos. Gráfico de la página 2 y caja de colores y puntadas de la página 4.
- Cloudinary: `patron-0_dg4as6`, `patron-1_ghh6uj`, `patron-2_gd02il`.
- Recortes renderizados a 4800 píxeles de lado largo; gráficos completos, sin división horizontal por su tamaño moderado.
- WordPress: medio `3090`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-sencillo-monte-fuji.pdf`.
- Nombres en los 55 idiomas; 4 pasos en la app, incluido el PDF.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 y todas las imágenes idénticas por píxeles.
- Archivos originales, recortes, manifiesto y comprobantes locales: `out/normal-patterns/sencillo-monte-fuji/`, excluidos de Git.

### Modernos / El beso

- Ficha: https://www.dmc.com/ES/es/products/mini-cross-stitch-the-kiss; referencia `PAT2182`.
- Clave: `modernos-el-beso`. Carpeta de Cloudinary: `Modernos/El beso`, con 3 imágenes.
- Orden: portada original, gráficos y cajas de colores e hilos. Gráfico con símbolos de la página 3 y caja de colores y puntadas de la página 5.
- Cloudinary: `patron-0_awnohd`, `patron-1_cn9o28`, `patron-2_yyppcs`.
- Recortes renderizados a 4800 píxeles de lado largo; gráficos completos, sin división horizontal por su tamaño moderado.
- WordPress: medio `3091`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-modernos-el-beso.pdf`.
- Nombres en los 55 idiomas; 4 pasos en la app, incluido el PDF.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 y todas las imágenes idénticas por píxeles.
- Archivos originales, recortes, manifiesto y comprobantes locales: `out/normal-patterns/modernos-el-beso/`, excluidos de Git.
