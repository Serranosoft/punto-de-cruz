import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { trackScreen } from '../src/utils/analytics';

// Keep old links working without retaining the general unlock flow.
export default function LegacyBooksLink() {
    useEffect(() => { trackScreen('vip_patrones').catch(error => console.warn('[analytics] screen_view_failed', error)); }, []);
    return <Redirect href="/pattern-books" />;
}
