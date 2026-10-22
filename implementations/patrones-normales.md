# Alta de patrones normales

Procedimiento indicado por la usuaria y probado con **Flores / Geranio** el 21 de octubre de 2026.

1. Elegir un patrón gratuito de punto de cruz en DMC que no esté ya en `src/utils/data.js`. Comparar también el diseño y la referencia DMC: un título distinto no garantiza que sea un patrón nuevo.
2. Descargar su PDF desde la sesión de DMC. Conservar el contenido original y renombrarlo como `patron-{categoria}-{patron}.pdf` (minúsculas, sin tildes y con guiones).
3. Descargar la fotografía de portada de la ficha de DMC. Revisarla visualmente para no confundirla con las fotografías de los materiales. Guardarla como `patron-0`.
4. Revisar todas las páginas del PDF. Renderizar a alta resolución y recortar únicamente los gráficos del patrón, sin los encabezados, instrucciones ni pies de página. Mantener completos los símbolos y las anotaciones del gráfico. Si un gráfico es muy grande, dividirlo por la mitad horizontalmente y ordenar primero la parte superior y después la inferior.
5. Recortar también la caja de colores e hilos propia de cada patrón: incluir símbolos, referencias DMC, número de hebras e indicaciones de puntadas. Si un PDF incluye varios patrones con leyendas diferentes, guardar la leyenda correspondiente a cada uno. Crear en Cloudinary (`dvuvk6yrw`) la carpeta de categoría y la subcarpeta del patrón (por ejemplo, `Flores/Geranio`) y subir allí la portada y los recortes; no dejarlos en la raíz. Numerarlos desde `patron-0`, con la leyenda después de su gráfico. Registrar los `public_id` realmente devueltos, incluidos sus sufijos automáticos, en el orden de lectura. Comprobar que todos los archivos aparecen en la carpeta correcta y que sus enlaces siguen funcionando después de cualquier movimiento.
6. Subir el PDF original renombrado a Medios de WordPress. Comprobar previamente que no existe para evitar duplicados. Registrar la URL real y su carpeta de año/mes.
7. Añadir la lista de imágenes en `src/utils/pattern-resources.js`; la primera imagen se usa como portada. Añadir la entrada en la categoría correspondiente de `src/utils/data.js` con `getPatternCover`, `getPatternStepCount`, `fetch` e `isNew: true`. Crear categorías cuando sean necesarias.
8. Registrar la carpeta del PDF en `PDF_UPLOAD_FOLDERS` de `app/item.js`. Añadir el nombre en todos los diccionarios de `src/utils/locales/`.
9. Verificar los archivos publicados, el orden de las imágenes y las traducciones. `data.js` ya añade un paso adicional para descargar el PDF: no sumarlo otra vez al número de imágenes.

Excepción solicitada por la usuaria para **Mini comidas**: publicar cada comida como entrada individual. Omitir los cinco motivos ya publicados (las dos piezas de sushi, la hamburguesa, el donut rosa y la pizza). Esta excepción no se aplica a otros conjuntos, como **Frutas y verduras**. Cada comida nueva conserva su portada y gráfico individuales, las dos hojas de leyendas del PDF y una copia íntegra del PDF original renombrada con el nombre de la comida.

Duplicados de Halloween identificados por la usuaria: **Spooky Season (`PAT1922`) corresponde a Gorro de bruja** y **Wicked Cute (`PAT1923`) corresponde a Fantasma**. No volver a importarlos.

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

## Segundo lote de cuatro categorías

### Alimentos / Mini comidas

- Ficha: https://www.dmc.com/ES/es/products/cross-stitch-pattern-mini-food; referencia `PAT2154`.
- Clave: `alimentos-mini-comidas`. Carpeta de Cloudinary: `Alimentos/Mini comidas`, con 19 imágenes.
- Orden: portada original, gráficos y cajas de colores e hilos. Dieciséis motivos individuales de la página 2, en orden de lectura, y dos cajas de colores y puntadas de las páginas 4 y 5.
- Cloudinary: `patron-0_adatvw`, `patron-1_hgp5fb`, `patron-2_t8mg1z`, `patron-3_wpn4sq`, `patron-4_pphj0p`, `patron-5_smnpkz`, `patron-6_awvz3m`, `patron-7_vmah28`, `patron-8_obfbua`, `patron-9_qgcfu8`, `patron-10_g8sume`, `patron-11_weassj`, `patron-12_ba6bw3`, `patron-13_ttoxtd`, `patron-14_yxifyk`, `patron-15_uawzvt`, `patron-16_dz209w`, `patron-17_ly1deq`, `patron-18_fkwjlz`.
- Recortes renderizados a 4800 píxeles de lado largo; gráficos completos, sin división horizontal por su tamaño moderado.
- WordPress: medio `3088`, `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-alimentos-mini-comidas.pdf`.
- Este conjunto se preparó inicialmente como una sola entrada y se retiró del catálogo por indicación de la usuaria. Se utiliza como fuente para las once comidas individuales restantes, conforme a la excepción descrita arriba.
- Verificado: carpeta correcta, PDF idéntico por SHA-256 y todas las imágenes idénticas por píxeles.
- Archivos originales, recortes, manifiesto y comprobantes locales: `out/normal-patterns/alimentos-mini-comidas/`, excluidos de Git.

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

## Comidas individuales restantes

Excepción solicitada para DMC `PAT2154`: once entradas independientes en Alimentos. No se vuelven a añadir los dos sushi, la hamburguesa, el donut rosa ni la pizza, ya publicados por la usuaria. Frutas y verduras conserva su entrada conjunta.

Cada entrada incluye una portada recortada de la imagen original de DMC, su gráfico y las dos leyendas completas de colores y puntadas. Orden de imágenes: `patron-0`, `patron-1`, `patron-2`, `patron-3`; cinco pasos en la app, incluido el PDF. El PDF es el documento original completo, sin modificar y renombrado para cada comida, siguiendo el procedimiento existente.

| Comida | Clave | Medio WordPress | Cloudinary, en orden |
| --- | --- | --- | --- |
| Tortitas | `alimentos-tortitas` | `3092` | `patron-0_d3xnkw`, `patron-1_ikvgov`, `patron-2_ewgt1z`, `patron-3_ofcjxj` |
| Café | `alimentos-cafe` | `3093` | `patron-0_kypidx`, `patron-1_s6de8d`, `patron-2_qnokqg`, `patron-3_ejesn3` |
| Taco | `alimentos-taco` | `3094` | `patron-0_ukh72r`, `patron-1_nxsbbx`, `patron-2_gmfjsp`, `patron-3_gjsv5y` |
| Huevo frito | `alimentos-huevo-frito` | `3095` | `patron-0_k97hpr`, `patron-1_c0zarm`, `patron-2_iq8m33`, `patron-3_vbhkyi` |
| Perrito caliente | `alimentos-perrito-caliente` | `3096` | `patron-0_azmjke`, `patron-1_gg1psi`, `patron-2_fqyvpt`, `patron-3_u5oypv` |
| Helado | `alimentos-helado` | `3097` | `patron-0_r3orka`, `patron-1_h31o6w`, `patron-2_gp783q`, `patron-3_oqkrsx` |
| Tarta | `alimentos-tarta` | `3098` | `patron-0_fwzi76`, `patron-1_slydye`, `patron-2_wdzwfd`, `patron-3_duec8y` |
| Galleta | `alimentos-galleta` | `3099` | `patron-0_pyrq4d`, `patron-1_aa9hmr`, `patron-2_vefqsa`, `patron-3_opofv3` |
| Queso | `alimentos-queso` | `3100` | `patron-0_jrv4vz`, `patron-1_vq8bg6`, `patron-2_oydwlv`, `patron-3_cwvv1o` |
| Refresco | `alimentos-refresco` | `3101` | `patron-0_ga1tnb`, `patron-1_ashzpu`, `patron-2_qwzu4e`, `patron-3_wjlmqg` |
| Cruasán | `alimentos-cruasan` | `3102` | `patron-0_r7mwfd`, `patron-1_tlzitg`, `patron-2_kotfv0`, `patron-3_mrasvg` |

Carpetas de Cloudinary: `Alimentos/<nombre de la comida>`. PDF: `https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-<clave>.pdf`.

Verificación: once carpetas con cuatro imágenes cada una; 44 imágenes idénticas por píxeles a los archivos locales; once PDF idénticos por SHA-256 al original; nombres en los 55 idiomas, claves del catálogo, portadas, orden y cinco pasos comprobados. Manifiestos y comprobantes locales: `out/normal-patterns/<clave>/`, excluidos de Git junto con los archivos descargados y las credenciales.

## Lote de ocho patrones de Halloween

Ocho patrones añadidos a la categoría Halloween el 22 de octubre de 2026, conservando sus tres entradas anteriores. Spooky Season y Wicked Cute quedan excluidos.

Orden por patrón: portada original de la ficha DMC (`patron-0`); mitad superior e inferior del gráfico en color (`patron-1` y `patron-2`); mitad superior e inferior del gráfico con símbolos (`patron-3` y `patron-4`); cajas de punto de cruz y de otras puntadas (`patron-5` y `patron-6`). Los cortes se alinean con la cuadrícula y comparten una fila de píxeles para conservar la línea de unión. Los tres gráficos con textos se giran 90° para leerlos en la misma orientación que su portada. Son siete imágenes y ocho pasos en la app, incluido el PDF original completo y renombrado, sin modificar.

| Patrón DMC | Nombre en español | Referencia | Clave | Medio WordPress |
| --- | --- | --- | --- | --- |
| Too Cute to Spook | Demasiado adorable para asustar | `PAT1920` | `halloween-too-cute-to-spook` | `3132` |
| One Cool Ghoul | Fantasma genial | `PAT1921` | `halloween-one-cool-ghoul` | `3133` |
| Ghoul Gang | Pandilla de fantasmas | `PAT1924` | `halloween-ghoul-gang` | `3134` |
| Calavera de animal | Calavera de animal | `PAT1768` | `halloween-calavera-de-animal` | `3135` |
| Pitón silbante | Pitón silbante | `PAT1767` | `halloween-piton-silbante` | `3136` |
| Calavera con flores | Calavera con flores | `PAT1770` | `halloween-calavera-con-flores` | `3137` |
| Gato esqueleto | Gato esqueleto | `PAT1769` | `halloween-gato-esqueleto` | `3138` |
| Peace | Paz | `PAT0796` | `halloween-peace` | `3139` |

- **Too Cute to Spook**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-too-cute-to-spook; carpeta `Halloween/Too Cute to Spook`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-too-cute-to-spook.pdf. Cloudinary, en orden: `patron-0_yyck59`, `patron-1_seb7oj`, `patron-2_tricof`, `patron-3_evi8jk`, `patron-4_vuihdy`, `patron-5_csr9og`, `patron-6_ztkvjj`.
- **One Cool Ghoul**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-one-cool-ghoul; carpeta `Halloween/One Cool Ghoul`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-one-cool-ghoul.pdf. Cloudinary, en orden: `patron-0_avesjw`, `patron-1_hcdst2`, `patron-2_v3myyh`, `patron-3_psjazp`, `patron-4_rnw3it`, `patron-5_a76oem`, `patron-6_rjaz5y`.
- **Ghoul Gang**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-ghoul-gang; carpeta `Halloween/Ghoul Gang`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-ghoul-gang.pdf. Cloudinary, en orden: `patron-0_hptgvr`, `patron-1_c1zjiu`, `patron-2_hebpcl`, `patron-3_craoce`, `patron-4_hdhvid`, `patron-5_nac7d3`, `patron-6_os3llg`.
- **Calavera de animal**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-animal-skull; carpeta `Halloween/Calavera de animal`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-calavera-de-animal.pdf. Cloudinary, en orden: `patron-0_wuiip4`, `patron-1_h0flzu`, `patron-2_b8xf6o`, `patron-3_jt2qki`, `patron-4_eib0ld`, `patron-5_mk3qkq`, `patron-6_aatuwf`.
- **Pitón silbante**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-hissing-python; carpeta `Halloween/Pitón silbante`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-piton-silbante.pdf. Cloudinary, en orden: `patron-0_ze8f1q`, `patron-1_oynjf0`, `patron-2_ngbdzh`, `patron-3_sadghj`, `patron-4_gps5wd`, `patron-5_feq6iw`, `patron-6_elxnuv`.
- **Calavera con flores**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-wild-skull; carpeta `Halloween/Calavera con flores`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-calavera-con-flores.pdf. Cloudinary, en orden: `patron-0_jnowa6`, `patron-1_lzvpgo`, `patron-2_yiu9uw`, `patron-3_i6wy8e`, `patron-4_t9drbi`, `patron-5_kobnv6`, `patron-6_jifrv6`.
- **Gato esqueleto**: ficha https://www.dmc.com/ES/es/products/cross-stitch-pattern-skeletal-cat; carpeta `Halloween/Gato esqueleto`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-gato-esqueleto.pdf. Cloudinary, en orden: `patron-0_rgvffj`, `patron-1_zisxu6`, `patron-2_yoh0sx`, `patron-3_mneiya`, `patron-4_ss01c8`, `patron-5_wcztc7`, `patron-6_zbadtt`.
- **Peace**: ficha https://www.dmc.com/ES/es/products/peace; carpeta `Halloween/Peace`; PDF https://mollydigital.manu-scholz.com/wp-content/uploads/2026/10/patron-halloween-peace.pdf. Cloudinary, en orden: `patron-0_fkgfep`, `patron-1_vyahiv`, `patron-2_jn6k8b`, `patron-3_opqm17`, `patron-4_qy66hm`, `patron-5_bjytub`, `patron-6_wzz6es`.

Verificado: ocho carpetas con siete imágenes cada una; 56 imágenes idénticas por píxeles a los archivos preparados; ocho PDF idénticos por SHA-256 al original; nombres en los 55 idiomas; claves, portadas, orden y ocho pasos correctos. Manifiestos, comprobantes y archivos locales: `out/normal-patterns/<clave>/`, excluidos de Git. Las credenciales y los enlaces privados temporales no se añaden al repositorio.
