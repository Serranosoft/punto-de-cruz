const copy = {
    es: {
        title: 'Conversor de hilos',
        brand: 'Marca de origen', code: 'Referencia', placeholder: 'Por ejemplo, 310',
        suggestions: 'Referencias sugeridas', enterCode: 'Introduce una referencia para empezar.',
        unknown: 'No encontramos esa referencia en las cartas disponibles.',
        source: 'Hilo buscado', equivalents: 'Equivalencia de hilos',
        noMatch: 'Sin equivalencia', alternatives: 'Colores cercanos para comparar',
        swatchInfo: 'Las muestras son orientativas.',
        addStash: 'Añadir al alijo', addShopping: 'Añadir a compras', inStash: 'En tu alijo',
        inShopping: 'En compras', saved: 'Guardado', saveError: 'No se pudo guardar. Inténtalo de nuevo.',
    },
    en: {
        title: 'Thread converter',
        brand: 'Source brand', code: 'Thread number', placeholder: 'For example, 310',
        suggestions: 'Suggested numbers', enterCode: 'Enter a thread number to begin.',
        unknown: 'That number is not in the available charts.',
        source: 'Selected thread', equivalents: 'Thread equivalents',
        noMatch: 'No equivalent', alternatives: 'Nearby colors to compare',
        swatchInfo: 'Color swatches are indicative.',
        addStash: 'Add to stash', addShopping: 'Add to shopping', inStash: 'In your stash',
        inShopping: 'On shopping list', saved: 'Saved', saveError: 'Could not save. Please try again.',
    },
};

export function threadCopy(locale) {
    return copy[String(locale || '').startsWith('es') ? 'es' : 'en'];
}
