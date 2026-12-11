import { useContext, useEffect, useRef } from 'react';
import { usePathname } from 'expo-router';
import { AnalyticsContext } from '../utils/AnalyticsContext';
import { trackScreen } from '../utils/analytics';

const SCREEN_NAMES = {
    '/': 'inicio',
    '/explore': 'explorar',
    '/tools': 'herramientas',
    '/stash': 'alijo',
    '/profile': 'perfil',
    '/item': 'patron',
    '/pattern-books': 'libros_de_patrones',
    '/pattern-book': 'libro_de_patrones',
    '/converter': 'conversor',
    '/thread-converter': 'conversor_hilos',
    '/calculator': 'calculadora',
    '/thread-usage': 'calculadora_hilo',
    '/stitching-time': 'calculadora_tiempo',
    '/needle-advisor': 'asistente_agujas',
    '/text-pattern': 'generador_textos',
    '/settings': 'ajustes',
    '/privacy': 'privacidad',
};

export default function AnalyticsScreenTracker() {
    const pathname = usePathname();
    const { enabled, ready } = useContext(AnalyticsContext);
    const lastScreen = useRef(null);

    useEffect(() => {
        if (!ready || !enabled) {
            lastScreen.current = null;
            return;
        }
        const screenName = SCREEN_NAMES[pathname];
        if (!screenName || screenName === lastScreen.current) return;
        lastScreen.current = screenName;
        trackScreen(screenName).catch(error => {
            console.warn('[analytics] screen_view_failed', error);
        });
    }, [pathname, enabled, ready]);

    return null;
}
