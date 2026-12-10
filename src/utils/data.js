
import { getPatternCover, getPatternStepCount } from './pattern-resources';

export function content(language) {
    const data = [
        {
            name: language.t("_dataAlimentos"),
            fetch: "Alimentos",
            subcategories: [
                {
                    name: language.t("_dataAlimentosMaki"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225373/alimentos/maki/patron.jpg",
                    steps: 3,
                    fetch: "Maki"
                },
                {
                    name: language.t("_dataAlimentosHamburguesa"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225373/alimentos/hamburguesa/patron.jpg",
                    steps: 3,
                    fetch: "Hamburguesa"
                },
                {
                    name: language.t("_dataAlimentosSushi"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225373/alimentos/sushi/patron.jpg",
                    steps: 3,
                    fetch: "Sushi"
                },
                {
                    name: language.t("_dataAlimentosTortitas"),
                    image: getPatternCover("alimentos-tortitas"),
                    steps: getPatternStepCount("alimentos-tortitas"),
                    fetch: "Tortitas",
                },
                {
                    name: language.t("_dataAlimentosCafe"),
                    image: getPatternCover("alimentos-cafe"),
                    steps: getPatternStepCount("alimentos-cafe"),
                    fetch: "Cafe",
                },
                {
                    name: language.t("_dataAlimentosTaco"),
                    image: getPatternCover("alimentos-taco"),
                    steps: getPatternStepCount("alimentos-taco"),
                    fetch: "Taco",
                },
                {
                    name: language.t("_dataAlimentosHuevoFrito"),
                    image: getPatternCover("alimentos-huevo-frito"),
                    steps: getPatternStepCount("alimentos-huevo-frito"),
                    fetch: "Huevo frito",
                },
                {
                    name: language.t("_dataAlimentosPerritoCaliente"),
                    image: getPatternCover("alimentos-perrito-caliente"),
                    steps: getPatternStepCount("alimentos-perrito-caliente"),
                    fetch: "Perrito caliente",
                },
                {
                    name: language.t("_dataAlimentosHelado"),
                    image: getPatternCover("alimentos-helado"),
                    steps: getPatternStepCount("alimentos-helado"),
                    fetch: "Helado",
                },
                {
                    name: language.t("_dataAlimentosTarta"),
                    image: getPatternCover("alimentos-tarta"),
                    steps: getPatternStepCount("alimentos-tarta"),
                    fetch: "Tarta",
                },
                {
                    name: language.t("_dataAlimentosGalleta"),
                    image: getPatternCover("alimentos-galleta"),
                    steps: getPatternStepCount("alimentos-galleta"),
                    fetch: "Galleta",
                },
                {
                    name: language.t("_dataAlimentosQueso"),
                    image: getPatternCover("alimentos-queso"),
                    steps: getPatternStepCount("alimentos-queso"),
                    fetch: "Queso",
                },
                {
                    name: language.t("_dataAlimentosRefresco"),
                    image: getPatternCover("alimentos-refresco"),
                    steps: getPatternStepCount("alimentos-refresco"),
                    fetch: "Refresco",
                },
                {
                    name: language.t("_dataAlimentosCruasan"),
                    image: getPatternCover("alimentos-cruasan"),
                    steps: getPatternStepCount("alimentos-cruasan"),
                    fetch: "Cruasan",
                },
            ]
        },
        {
            name: language.t("_dataSencillo"),
            fetch: "Sencillo",
            subcategories: [
                {
                    name: language.t("_dataSencilloMarinero"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Sencillo/Marinero/patron",
                    steps: 6,
                    fetch: "Marinero"
                },
                {
                    name: language.t("_dataSencilloNaveEspacial"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Sencillo/Nave espacial/patron",
                    steps: 4,
                    fetch: "Nave Espacial"
                },
                {
                    name: language.t("_dataSencilloPlanetas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Sencillo/Planetas/patron",
                    steps: 4,
                    fetch: "Planetas"
                },
                {
                    name: language.t("_dataSencilloTorreEiffel"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Sencillo/Torre Eiffel/patron-5",
                    steps: 5,
                    fetch: "Torre eiffel"
                },
                {
                    name: language.t("_dataSencilloMonteFuji"),
                    image: getPatternCover("sencillo-monte-fuji"),
                    steps: getPatternStepCount("sencillo-monte-fuji"),
                    fetch: "Monte Fuji",
                },
            ]
        },
        {
            name: language.t("_dataBebe"),
            fetch: "Bebe",
            subcategories: [
                {
                    name: language.t("_dataBebeAbejitas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225149/bebe/abejitas/patron.jpg",
                    steps: 4,
                    fetch: "Abejitas",
                },
                {
                    name: language.t("_dataBebeCircoConFocas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759224954/bebe/circo-con-focas/patron.jpg",
                    steps: 4,
                    fetch: "Circo con focas",
                },
                {
                    name: language.t("_dataBebeCircoConOsos"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225002/bebe/circo-con-osos/patron.jpg",
                    steps: 4,
                    fetch: "Circo con osos",
                },
                {
                    name: language.t("_dataBebeElefanteConPelota"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225193/bebe/elefante-con-pelota/patron.jpg",
                    steps: 4,
                    fetch: "Elefante con pelota",
                },
                {
                    name: language.t("_dataBebeChico"),
                    image: getPatternCover("bebe-chico"),
                    steps: getPatternStepCount("bebe-chico"),
                    fetch: "Chico",
                },
                {
                    name: language.t("_dataBebeChica"),
                    image: getPatternCover("bebe-chica"),
                    steps: getPatternStepCount("bebe-chica"),
                    fetch: "Chica",
                },
                {
                    name: language.t("_dataBebeRecienNacido"),
                    image: getPatternCover("bebe-recien-nacido"),
                    steps: getPatternStepCount("bebe-recien-nacido"),
                    fetch: "Recien nacido",
                }
            ]
        },
        {
            name: language.t("_dataModernos"),
            fetch: "Modernos",
            subcategories: [
                {
                    name: language.t("_dataModernosMejoresAmigas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Modernos/Mejores amigas/patron-62",
                    steps: 4,
                    fetch: "Mejores amigas"
                },
                {
                    name: language.t("_dataModernosEnergiaPositiva"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Modernos/Energia positiva/patron-66",
                    steps: 8,
                    fetch: "Energia positiva"
                },
                {
                    name: language.t("_dataModernosCorazonBff"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Modernos/Corazon bff/patron-74",
                    steps: 8,
                    fetch: "Corazon bff"
                },
                {
                    name: language.t("_dataModernosConfetiDeCorazones"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Modernos/Confeti de corazones/patron",
                    steps: 8,
                    fetch: "Confeti de corazones"
                },
                {
                    name: language.t("_dataModernosNocheEstrellada"),
                    image: getPatternCover("modernos-noche-estrellada"),
                    steps: getPatternStepCount("modernos-noche-estrellada"),
                    fetch: "Noche estrellada",
                },
                {
                    name: language.t("_dataModernosArtDeco"),
                    image: getPatternCover("modernos-art-deco"),
                    steps: getPatternStepCount("modernos-art-deco"),
                    fetch: "Art deco",
                },
                {
                    name: language.t("_dataModernosElBeso"),
                    image: getPatternCover("modernos-el-beso"),
                    steps: getPatternStepCount("modernos-el-beso"),
                    fetch: "El beso",
                },
            ]
        },
        {
            name: language.t("_dataPerros"),
            fetch: "Perros",
            subcategories: [
                {
                    name: language.t("_dataPerrosCaniche"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Perros/Caniche/patron-38",
                    steps: 8,
                    fetch: "Caniche"
                },
                {
                    name: language.t("_dataPerrosCarlino"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Perros/Carlino/patron-46",
                    steps: 8,
                    fetch: "Carlino"
                },
                {
                    name: language.t("_dataPerrosDalmata"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Perros/Dalmata/patron-54",
                    steps: 8,
                    fetch: "Dalmata"
                },
                {
                    name: language.t("_dataPerrosJackRussell"),
                    image: getPatternCover("perros-jack-russell"),
                    steps: getPatternStepCount("perros-jack-russell"),
                    fetch: "Jack Russell",
                },
                {
                    name: language.locale?.startsWith('es') ? 'Cachorro de yorkshire' : 'Yorkie Puppy',
                    image: getPatternCover('perros-yorkie-puppy'),
                    steps: getPatternStepCount('perros-yorkie-puppy'),
                    difficulty: 'medium',
                    fetch: 'yorkie-puppy',
                    isNew: true,
                },
            ]
        },
        {
            name: language.t("_dataNavidad"),
            fetch: "Navidad",
            subcategories: [
                ...[
                    ['santa-claus-christmas', 'Papá Noel sonriente', 'Smiling Santa Claus', 'medium'],
                    ['nativity-star-silhouette', 'Belén bajo la estrella', 'Nativity under the star'],
                    ['christmas-tree-star', 'Árbol de Navidad con estrella', 'Christmas tree with a star'],
                    ['christmas-wreath-bow', 'Corona de Navidad con lazo', 'Christmas wreath with a bow'],
                    ['gingerbread-cottage', 'Casita de jengibre', 'Gingerbread cottage'],
                    ['penguin-red-scarf', 'Pingüino con bufanda roja', 'Penguin in a red scarf', 'easy'],
                    ['christmas-reindeer-bell', 'Reno con cascabel', 'Reindeer with a bell collar', 'easy'],
                    ['goose-red-bow-bell', 'Ganso con lazo y cascabel', 'White goose with a red bow and bell', 'medium'],
                    ['mini-christmas-mitten', 'Manopla navideña', 'Little red mitten', 'easy'],
                    ['piglet-santa-hat', 'Cerdito con gorro de Papá Noel', 'Piglet in a Santa hat', 'medium'],
                ].map(([slug, nameEs, nameEn, difficulty]) => ({
                    name: language.locale?.startsWith('es') ? nameEs : nameEn,
                    image: getPatternCover(`navidad-${slug}`),
                    steps: getPatternStepCount(`navidad-${slug}`),
                    difficulty,
                    fetch: slug,
                    isNew: true,
                })),
                {
                    name: language.t("_dataNavidadBolaDeNieve"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Navidad/Bola de nieve/patron-10",
                    steps: 8,
                    fetch: "Bola de nieve"
                },
                {
                    name: language.t("_dataNavidadAdornoDeNavidad"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Navidad/Decoracion de nieve/patron-18",
                    steps: 12,
                    fetch: "Adorno de navidad"
                },
                {
                    name: language.t("_dataNavidadMerryChristmas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Navidad/Merry christmas/patron-30",
                    steps: 8,
                    fetch: "Merry Christmas"
                },
                {
                    name: language.t("_dataNavidadPerroNavideño"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225436/navidad/perro-navide%C3%B1o/patron.jpg",
                    steps: 3,
                    fetch: "Perro Navideño"
                },
                {
                    name: language.t("_dataNavidadGatoConLuces"),
                    image: getPatternCover("navidad-gato-con-luces"),
                    steps: getPatternStepCount("navidad-gato-con-luces"),
                    fetch: "Gato con luces",
                },
            ]
        },
        {
            name: language.t("_dataHalloween"),
            fetch: "Halloween",
            subcategories: [
                {
                    name: language.t("_dataHalloweenFantasma"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Halloween/Fantasma/patron",
                    steps: 8,
                    fetch: "Fantasma"
                },
                {
                    name: language.t("_dataHalloweenGatoDeHalloween"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Halloween/Gato de halloween/patron",
                    steps: 8,
                    fetch: "Gato de Halloween"
                },
                {
                    name: language.t("_dataHalloweenGorroDeBruja"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Halloween/Gorro de bruja/patron",
                    steps: 8,
                    fetch: "Gorro de Bruja"
                },
                {
                    name: language.t("_dataHalloweenTooCuteToSpook"),
                    image: getPatternCover("halloween-too-cute-to-spook"),
                    steps: getPatternStepCount("halloween-too-cute-to-spook"),
                    fetch: "Too Cute to Spook",
                },
                {
                    name: language.t("_dataHalloweenOneCoolGhoul"),
                    image: getPatternCover("halloween-one-cool-ghoul"),
                    steps: getPatternStepCount("halloween-one-cool-ghoul"),
                    fetch: "One Cool Ghoul",
                },
                {
                    name: language.t("_dataHalloweenGhoulGang"),
                    image: getPatternCover("halloween-ghoul-gang"),
                    steps: getPatternStepCount("halloween-ghoul-gang"),
                    fetch: "Ghoul Gang",
                },
                {
                    name: language.t("_dataHalloweenCalaveraDeAnimal"),
                    image: getPatternCover("halloween-calavera-de-animal"),
                    steps: getPatternStepCount("halloween-calavera-de-animal"),
                    fetch: "Calavera de animal",
                },
                {
                    name: language.t("_dataHalloweenPitonSilbante"),
                    image: getPatternCover("halloween-piton-silbante"),
                    steps: getPatternStepCount("halloween-piton-silbante"),
                    fetch: "Piton silbante",
                },
                {
                    name: language.t("_dataHalloweenCalaveraConFlores"),
                    image: getPatternCover("halloween-calavera-con-flores"),
                    steps: getPatternStepCount("halloween-calavera-con-flores"),
                    fetch: "Calavera con flores",
                },
                {
                    name: language.t("_dataHalloweenGatoEsqueleto"),
                    image: getPatternCover("halloween-gato-esqueleto"),
                    steps: getPatternStepCount("halloween-gato-esqueleto"),
                    fetch: "Gato esqueleto",
                },
                {
                    name: language.t("_dataHalloweenPeace"),
                    image: getPatternCover("halloween-peace"),
                    steps: getPatternStepCount("halloween-peace"),
                    fetch: "Peace",
                },
            ]
        },
        {
            name: language.t("_dataFlores"),
            fetch: "Flores",
            subcategories: [
                {
                    name: language.t("_dataFloresRamoRedondo"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Flores/Ramo redondo/patron",
                    steps: 8,
                    fetch: "Ramo redondo"
                },
                {
                    name: language.t("_dataFloresSencillas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Flores/Sencillas/patron",
                    steps: 8,
                    fetch: "Sencillas"
                },
                {
                    name: language.t("_dataFloresGirasol"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225317/flores/girasol/patron.jpg",
                    steps: 4,
                    fetch: "Girasol"
                },
                {
                    name: language.t("_dataFloresGeranio"),
                    image: getPatternCover("flores-geranio"),
                    steps: getPatternStepCount("flores-geranio"),
                    fetch: "Geranio",
                },
                {
                    name: language.t("_dataFloresTrioDeRosas"),
                    image: getPatternCover("flores-trio-de-rosas"),
                    steps: getPatternStepCount("flores-trio-de-rosas"),
                    fetch: "Trio de rosas",
                },
                {
                    name: language.locale?.startsWith('es') ? 'Flor de Pascua' : 'Poinsettia flower',
                    image: getPatternCover('flores-poinsettia-christmas-flower'),
                    steps: getPatternStepCount('flores-poinsettia-christmas-flower'),
                    difficulty: 'easy',
                    fetch: 'poinsettia-christmas-flower',
                    isNew: true,
                },
            ]
        },
        {
            name: language.t("_dataAnimales"),
            fetch: "Animales",
            subcategories: [
                {
                    name: language.t("_dataAnimalesAbeja"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Abeja/patron-21",
                    steps: 4,
                    fetch: "Abeja"
                },
                {
                    name: language.t("_dataAnimalesPajaro"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Pajaro/patron",
                    steps: 5,
                    fetch: "Pajaro"
                },
                {
                    name: language.t("_dataAnimalesPanda"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Panda/patron",
                    steps: 5,
                    fetch: "Panda"
                },
                {
                    name: language.t("_dataAnimalesPerro"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Perro/patron",
                    steps: 5,
                    fetch: "Perro"
                },
                {
                    name: language.t("_dataAnimalesRaton"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Raton/patron",
                    steps: 5,
                    fetch: "Raton"
                },
                {
                    name: language.t("_dataAnimalesTiburones"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Animales/Tiburones/patron",
                    steps: 8,
                    fetch: "Tiburones"
                },
                {
                    name: language.t("_dataAnimalesPlumaDeArrendajo"),
                    image: getPatternCover("animales-pluma-de-arrendajo"),
                    steps: getPatternStepCount("animales-pluma-de-arrendajo"),
                    fetch: "Pluma de arrendajo",
                },
                ...[
                    ['bullfinch-rowan', 'Camachuelo sobre serbal', 'Bullfinch on a rowan branch', 'medium'],
                    ['cardinal-holly', 'Cardenal con acebo', 'Red cardinal on holly', 'medium'],
                    ['sheep-holly-bell', 'Oveja con acebo y cascabel', 'Fluffy sheep with holly and a bell', 'medium'],
                ].map(([slug, nameEs, nameEn, difficulty]) => ({
                    name: language.locale?.startsWith('es') ? nameEs : nameEn,
                    image: getPatternCover(`animales-${slug}`),
                    steps: getPatternStepCount(`animales-${slug}`),
                    difficulty,
                    fetch: slug,
                    isNew: true,
                })),
            ]
        },
        {
            name: language.t("_dataAbecedario"),
            fetch: "Abecedario",
            subcategories: [
                {
                    name: language.t("_dataAbecedarioBasico"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Abecedario/Basico/patron",
                    steps: 6,
                    fetch: "Basico"
                },
                {
                    name: language.t("_dataAbecedarioEstiloRomano"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Abecedario/Estilo romano/patron",
                    steps: 6,
                    fetch: "Estilo romano"
                },
            ]
        },
        {
            name: language.t("_dataCocina"),
            fetch: "Cocina",
            subcategories: [
                {
                    name: language.t("_dataCocinaPasteles"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/Cocina/Pasteles/patron-17",
                    steps: 4,
                    fetch: "Pasteles"
                },
                {
                    name: language.t("_dataCocinaNaranjas"),
                    image: "https://res.cloudinary.com/dvuvk6yrw/image/upload/v1759225373/cocina/naranjas/patron.jpg",
                    steps: 4,
                    fetch: "Naranjas"
                },
                {
                    name: language.t("_dataCocinaFrutasYVerduras"),
                    image: getPatternCover("cocina-frutas-y-verduras"),
                    steps: getPatternStepCount("cocina-frutas-y-verduras"),
                    fetch: "Frutas y verduras",
                },
            ]
        },
        {
            name: language.t("_dataConjuntos"),
            fetch: "Conjuntos",
            subcategories: [
                {
                    name: language.t("_dataConjuntosNaturaleza"),
                    image: getPatternCover("conjuntos-naturaleza"),
                    steps: getPatternStepCount("conjuntos-naturaleza"),
                    fetch: "Naturaleza",
                }
            ]
        },
        {
            name: language.t("_dataMarcapaginas"),
            fetch: "Marcapaginas",
            subcategories: [
                {
                    name: language.t("_dataMarcapaginasFloral"),
                    image: getPatternCover("marcapaginas-floral"),
                    steps: getPatternStepCount("marcapaginas-floral"),
                    fetch: "Floral",
                }
            ]
        }
    ];

    // Add an extra step for PDF download to every pattern
    return data.map(category => ({
        ...category,
        subcategories: category.subcategories.map(subcategory => ({
            ...subcategory,
            steps: subcategory.steps + 1
        }))
    }));
}

export const category1 = [
    {
        name: "Sencillo"
    }
]

export function highlight(language) {
    return [
        {
            category: language.t("_dataSencillo"),
            fetch: content(language)[1].fetch,
            data: content(language)[1].subcategories[2]
        },
        {
            category: language.t("_dataPerros"),
            fetch: content(language)[4].fetch,
            data: content(language)[4].subcategories[2]
        },
        {
            category: language.t("_dataModernos"),
            fetch: content(language)[3].fetch,
            data: content(language)[3].subcategories[3]
        }
    ]
}

