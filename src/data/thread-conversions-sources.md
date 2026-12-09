# Fuentes del conversor de hilos

- DMC ↔ Anchor y muestras DMC: [convertfloss](https://github.com/devfel/convertfloss), licencia MIT. Los nombres, colores hexadecimales y parejas DMC/Anchor proceden de su JSON. Véase [LICENSE.md](https://github.com/devfel/convertfloss/blob/master/LICENSE.md). Copyright de sus autores.
- Madeira ↔ DMC: [carta de color Mouliné de Madeira, página 2](https://garne.madeira.de/fileadmin/user_upload/home/Farbkarten_2024/Colour_Card_MOULINE.pdf). Se extrajeron las columnas de referencias; no se incluyen imágenes de la carta.
- Cosmo ↔ DMC: [Cosmo DMC Conversion Chart](https://siterepository.s3.amazonaws.com/5012/cosmo_dmc_conversion_chart.pdf). La propia carta indica que los parecidos no son exactos, señala ciertas parejas con ☆ y cubre los colores DMC disponibles en 2005.
- Muestras Cosmo: [CosmoToRGB](https://github.com/tallcoleman/CosmoToRGB), licencia MIT de Ben Coleman. Sus valores fueron muestreados de la carta Cosmo de 2020. Véase `cosmo-rgb-LICENSE.md`.

`thread-conversions.json` y `thread-brand-colors.json` se generan con `python build-scripts/build-thread-catalog.py` tras guardar esas fuentes en `tmp/convertfloss-source.json`, `tmp/madeira-colour-card.pdf`, `tmp/cosmo-dmc-chart.pdf` y `tmp/cosmo-rgb-source.csv`. Las muestras Madeira se toman de los rectángulos de color de la propia carta PDF. Las muestras Anchor usan el color DMC vinculado. Todos los colores de pantalla son orientativos y pueden diferir del hilo real.
