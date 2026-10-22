const CLOUDINARY_IMAGE_BASE_URL = 'https://res.cloudinary.com/dvuvk6yrw/image/upload';

const PATTERN_PUBLIC_IDS = {
    'alimentos-tortitas': [
        'patron-0_d3xnkw',
        'patron-1_ikvgov',
        'patron-2_ewgt1z',
        'patron-3_ofcjxj',
    ],
    'alimentos-cafe': [
        'patron-0_kypidx',
        'patron-1_s6de8d',
        'patron-2_qnokqg',
        'patron-3_ejesn3',
    ],
    'alimentos-taco': [
        'patron-0_ukh72r',
        'patron-1_nxsbbx',
        'patron-2_gmfjsp',
        'patron-3_gjsv5y',
    ],
    'alimentos-huevo-frito': [
        'patron-0_k97hpr',
        'patron-1_c0zarm',
        'patron-2_iq8m33',
        'patron-3_vbhkyi',
    ],
    'alimentos-perrito-caliente': [
        'patron-0_azmjke',
        'patron-1_gg1psi',
        'patron-2_fqyvpt',
        'patron-3_u5oypv',
    ],
    'alimentos-helado': [
        'patron-0_r3orka',
        'patron-1_h31o6w',
        'patron-2_gp783q',
        'patron-3_oqkrsx',
    ],
    'alimentos-tarta': [
        'patron-0_fwzi76',
        'patron-1_slydye',
        'patron-2_wdzwfd',
        'patron-3_duec8y',
    ],
    'alimentos-galleta': [
        'patron-0_pyrq4d',
        'patron-1_aa9hmr',
        'patron-2_vefqsa',
        'patron-3_opofv3',
    ],
    'alimentos-queso': [
        'patron-0_jrv4vz',
        'patron-1_vq8bg6',
        'patron-2_oydwlv',
        'patron-3_cwvv1o',
    ],
    'alimentos-refresco': [
        'patron-0_ga1tnb',
        'patron-1_ashzpu',
        'patron-2_qwzu4e',
        'patron-3_wjlmqg',
    ],
    'alimentos-cruasan': [
        'patron-0_r7mwfd',
        'patron-1_tlzitg',
        'patron-2_kotfv0',
        'patron-3_mrasvg',
    ],
    'cocina-frutas-y-verduras': [
        'patron-0_yjbrwf',
        'patron-1_jjhvdy',
        'patron-2_sqwsxn',
        'patron-3_kv5onu',
        'patron-4_i1llno',
        'patron-5_xl3xcd',
        'patron-6_mm52sf',
        'patron-7_tczyq5',
        'patron-8_kea8xk',
        'patron-9_aoqefs',
        'patron-10_ejw9g1',
        'patron-11_uimlss',
        'patron-12_ozedwy',
        'patron-13_ojxfhc',
        'patron-14_krqepj',
        'patron-15_cbvona',
        'patron-16_q46w8t',
        'patron-17_pecikf',
        'patron-18_y7wlqp',
    ],
    'sencillo-monte-fuji': [
        'patron-0_dg4as6',
        'patron-1_ghh6uj',
        'patron-2_gd02il',
    ],
    'modernos-el-beso': [
        'patron-0_awnohd',
        'patron-1_cn9o28',
        'patron-2_yyppcs',
    ],
    'navidad-gato-con-luces': [
        'patron-0_qmzz9c',
        'patron-1_msfdka',
        'patron-2_xmdxoj',
    ],
    'perros-jack-russell': [
        'patron-0_uumtwa',
        'patron-1_chchtt',
        'patron-2_uqge3m',
        'patron-3_nepl0i',
    ],
    'modernos-art-deco': [
        'patron-0_elczas',
        'patron-1_nxzzof',
        'patron-2_urqoc2',
    ],
    'animales-pluma-de-arrendajo': [
        'patron-0_y6wbac',
        'patron-1_exse5h',
        'patron-2_szfk5q',
    ],
    'flores-trio-de-rosas': [
        'patron-0_xdec49',
        'patron-1_shhgzt',
        'patron-2_jrop7j',
    ],
    'flores-geranio': [
        'patron-0_jxmes8',
        'patron-1_ff2w3e',
        'patron-2_cg7kyt',
    ],
    'bebe-chico': [
        'patron_carnt3',
        'patron-3_c7fewl',
        'patron-4_fbedmy',
    ],
    'bebe-chica': [
        'patron_auqrto',
        'patron-2_yptuue',
        'patron-3_ygnmlv',
        'patron-4_lmmhfy',
    ],
    'bebe-recien-nacido': [
        'patron_rrdzsl',
        'patron-2_gvwti7',
        'patron-3_cdb24w',
        'patron-4_mgkano',
        'patron-5_s7ydut',
    ],
    'conjuntos-naturaleza': [
        'patron_k1kewu',
        'patron-2_l0yfeb',
        'patron-3_olei0a',
        'patron-4_axqwoe',
    ],
    'modernos-noche-estrellada': [
        'patron_ufn66y',
        'patron-2_gxwspd',
        'patron-3_uyj3c2',
        'patron-4_kiadul',
    ],
    'marcapaginas-floral': [
        'patron_rylx7t',
        'patron-2_li287d',
        'patron-3_dfzbou',
    ],
};

export function getPatternImages(patternSlug) {
    const publicIds = PATTERN_PUBLIC_IDS[patternSlug];
    return publicIds?.map(publicId => `${CLOUDINARY_IMAGE_BASE_URL}/${publicId}`) || [];
}

export function getPatternCover(patternSlug) {
    return getPatternImages(patternSlug)[0] || null;
}

export function getPatternStepCount(patternSlug) {
    return PATTERN_PUBLIC_IDS[patternSlug]?.length || 0;
}
