import { trackEvent } from './analytics';

// Call sites only pass fixed action names and aggregate counts, never user content.
export function recordEvent(name, parameters = {}) {
    trackEvent(name, parameters).catch(error => {
        console.warn('[analytics] event_failed', error);
    });
}
