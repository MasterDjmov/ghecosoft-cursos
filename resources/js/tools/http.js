// Herramientas → Códigos HTTP y errores (D147). Los códigos están en http-data.js; los errores de los nodos los dibuja el
// servidor (App\Support\CommonErrors) y acá solo se filtran con la búsqueda.
import { CODES, DOUBTS, GROUPS, searchCodes } from './http-data.js';
import { copyText, instanceStore } from './copy.js';

/** Minúsculas y sin acentos, igual que CommonErrors::searchable. */
const plain = (text) =>
    String(text ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

export function httpTool(user, tab) {
    const store = instanceStore(user, 'codigos-http');

    return {
        tab: tab === 'errores' ? 'errores' : 'codigos',
        query: '',
        errorQuery: '',
        lang: 'express',
        open: null,
        copied: '',
        doubts: DOUBTS,

        init() {
            const saved = store.load();
            if (['express', 'php'].includes(saved.lang)) this.lang = saved.lang;
            this.$watch('lang', () => store.save({ lang: this.lang }));
        },

        get groups() {
            const found = searchCodes(this.query);
            return GROUPS.map((group) => ({ ...group, codes: found.filter((c) => String(c.code)[0] === group.key) })).filter((g) => g.codes.length);
        },

        get total() {
            return CODES.length;
        },

        toggle(code) {
            this.open = this.open === code ? null : code;
        },

        exampleOf(entry) {
            return entry[this.lang] ?? '';
        },

        async copy(text) {
            if (await copyText(text)) {
                this.copied = text;
                setTimeout(() => this.copied === text && (this.copied = ''), 1200);
            }
        },

        /** La solapa de errores: cada nodo dice si coincide con lo que se busca. */
        matches(text) {
            const words = plain(this.errorQuery).split(/\s+/).filter(Boolean);
            return words.every((word) => text.includes(word));
        },
    };
}
