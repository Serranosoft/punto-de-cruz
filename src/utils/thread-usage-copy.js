const copy = {
    es: {
        title: 'Calculadora de cantidad de hilo',
        shortTitle: 'Calculadora de hilo',
        project: 'Datos del bordado', mode: 'Calcular para', oneColor: 'Un color', wholeProject: 'Proyecto completo',
        stitches: 'Puntadas completas', colorStitches: 'Puntadas completas de este color',
        colors: 'Número de colores', count: 'Count de la tela', overTwo: 'sobre 2', strands: 'Hebras utilizadas',
        skeinLength: 'Metros por madeja', cost: 'Coste (opcional)', price: 'Precio por madeja (€)',
        results: 'Cantidad estimada',
        metres: 'Metros de hilo de trabajo', skeins: 'Madejas a comprar',
        totalCost: 'Coste total estimado',
        enterStitches: 'Introduce las puntadas para ver el cálculo.',
        invalidStitches: 'Introduce un número de puntadas válido.',
        invalidColors: 'Introduce un número de colores válido, no mayor que las puntadas.',
        invalidLength: 'Introduce una longitud de madeja válida.',
        invalidMoney: 'Revisa los importes introducidos.',
        priceHint: 'Indica el precio por madeja para calcular el coste.',
    },
    en: {
        title: 'Thread quantity calculator',
        shortTitle: 'Thread calculator',
        project: 'Stitching details', mode: 'Calculate for', oneColor: 'One color', wholeProject: 'Whole project',
        stitches: 'Full cross stitches', colorStitches: 'Full cross stitches in this color',
        colors: 'Number of colors', count: 'Fabric count', overTwo: 'over 2', strands: 'Strands used',
        skeinLength: 'Metres per skein', cost: 'Cost (optional)', price: 'Price per skein (€)',
        results: 'Estimated amount',
        metres: 'Metres of working thread', skeins: 'Skeins to buy',
        totalCost: 'Estimated total cost',
        enterStitches: 'Enter the number of stitches to see an estimate.',
        invalidStitches: 'Enter a valid number of stitches.',
        invalidColors: 'Enter a valid number of colors, no more than the stitches.',
        invalidLength: 'Enter a valid skein length.',
        invalidMoney: 'Check the amounts entered.',
        priceHint: 'Enter a price per skein to calculate cost.',
    },
};

export function threadUsageCopy(locale) {
    return copy[String(locale || '').startsWith('es') ? 'es' : 'en'];
}
