/**
 * Service to interact with BibleGet I/O API
 * Documentation: https://bibleget.io/
 */

const BASE_URL = 'https://query.bibleget.io/v3/';
const APP_ID = 'Oratorio146';
const DEFAULT_VERSION = 'BLPD'; // Libro del Pueblo de Dios

export const fetchVerses = async (query, version = DEFAULT_VERSION) => {
    try {
        // Normalize query: replace common comma usage for verses (e.g., Juan 3,16 -> Juan 3:16)
        const normalizedQuery = query.replace(/(\d+),(\d+)/g, '$1:$2');
        const response = await fetch(`${BASE_URL}?query=${encodeURIComponent(normalizedQuery)}&version=${version}&appid=${APP_ID}`);
        if (!response.ok) {
            throw new Error('Error al conectar con el servidor de la Biblia');
        }
        const data = await response.json();

        // BibleGet returns a specific structure. 
        // We need to check if result is valid.
        if (!data || !data.results || data.results.length === 0) {
            return { error: 'No se encontraron resultados para esta búsqueda. Prueba con un formato como "Juan 3,16" o "Mateo 1,1-5".' };
        }

        return data;
    } catch (error) {
        console.error('BibleGet Error:', error);
        return { error: 'Ocurrió un error al buscar los versículos. Por favor, intenta de nuevo.' };
    }
};

export const getBibleMetadata = async () => {
    try {
        const response = await fetch(`https://query.bibleget.io/metadata.php?query=versionindex&versions=${DEFAULT_VERSION}`);
        if (!response.ok) {
            throw new Error('Error al obtener metadatos de la Biblia');
        }
        const data = await response.json();

        if (data && data.indexes && data.indexes[DEFAULT_VERSION]) {
            const index = data.indexes[DEFAULT_VERSION];
            return {
                books: index.biblebooks,
                chapters: index.chapter_limit,
                abbreviations: index.abbreviations
            };
        }
        return null;
    } catch (error) {
        console.error('BibleGet Metadata Error:', error);
        return null;
    }
};
