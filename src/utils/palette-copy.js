const copy = {
    es: {
        title: 'Creador de paletas', setup: 'Crea tu paleta', method: 'Tipo de combinación', automatic: 'Automática',
        complementary: 'Complementaria', analogous: 'Análoga', themes: 'Colecciones', photo: 'Desde una foto',
        theme: 'Colección', christmas: 'Navidad', autumn: 'Otoño', vintage: 'Vintage', pastel: 'Pastel', nature: 'Naturaleza',
        count: 'Número de colores', stashOnly: 'Solo hilos de mi alijo',
        emptyStash: 'Tu alijo no tiene hilos con muestra de color. Añade hilos para crear una paleta con ellos.',
        fewStash: 'Tu alijo tiene menos hilos de los seleccionados.',
        choosePhoto: 'Elegir fotografía', changePhoto: 'Cambiar fotografía',
        generate: 'Generar paleta', regenerate: 'Generar otra', palette: 'Tu paleta',
        save: 'Guardar paleta', saved: 'Paleta guardada', favorites: 'Paletas favoritas', emptyFavorites: 'Aún no has guardado ninguna paleta.',
        remove: 'Eliminar', deleteTitle: 'Eliminar paleta', deleteQuestion: '¿Quieres eliminar esta paleta de tus favoritas?',
        cancel: 'Cancelar', load: 'Abrir', error: 'No se pudo completar la operación. Inténtalo de nuevo.',
        photoError: 'No se pudieron extraer los colores de la fotografía.', noPhoto: 'Elige una fotografía para empezar.',
    },
    en: {
        title: 'Palette creator', setup: 'Create your palette', method: 'Color combination', automatic: 'Automatic',
        complementary: 'Complementary', analogous: 'Analogous', themes: 'Collections', photo: 'From a photo',
        theme: 'Collection', christmas: 'Christmas', autumn: 'Autumn', vintage: 'Vintage', pastel: 'Pastel', nature: 'Nature',
        count: 'Number of colors', stashOnly: 'Only threads in my stash',
        emptyStash: 'Your stash has no threads with color swatches. Add some threads to create a palette from them.',
        fewStash: 'Your stash has fewer threads than selected.',
        choosePhoto: 'Choose photo', changePhoto: 'Change photo',
        generate: 'Generate palette', regenerate: 'Generate another', palette: 'Your palette',
        save: 'Save palette', saved: 'Palette saved', favorites: 'Favorite palettes', emptyFavorites: 'You have not saved any palettes yet.',
        remove: 'Delete', deleteTitle: 'Delete palette', deleteQuestion: 'Remove this palette from your favorites?',
        cancel: 'Cancel', load: 'Open', error: 'Could not complete the action. Please try again.',
        photoError: 'Could not extract colors from the photo.', noPhoto: 'Choose a photo to begin.',
    },
};

export function paletteCopy(locale) { return copy[String(locale || '').startsWith('es') ? 'es' : 'en']; }
