import { createContext } from 'react';

export const AnalyticsContext = createContext({
    enabled: false,
    ready: false,
    setEnabled: async () => {},
});
