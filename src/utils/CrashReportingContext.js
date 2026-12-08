import { createContext } from 'react';

export const CrashReportingContext = createContext({
    enabled: false,
    ready: false,
    setEnabled: async () => {},
});
