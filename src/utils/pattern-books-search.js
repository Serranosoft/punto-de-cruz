const normalize = value => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

export function filterPatternBooks(books, query) {
    const terms = normalize(query).split(' ').filter(Boolean);
    if (!terms.length) return books;
    return books.filter(book => {
        const title = normalize(book.title);
        return terms.every(term => title.includes(term));
    });
}
