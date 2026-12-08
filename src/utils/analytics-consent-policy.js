// UMP_consentModeValues: the fourth character is analytics_storage.
// 1 = granted, 2 = denied, 3 = consent mode does not apply, 0/4 = unavailable.
export function shouldCollectAnalytics(umpValue, savedChoice) {
    if (umpValue === '2') return false;
    if (savedChoice === 'denied') return false;
    if (umpValue === '1' || umpValue === '3') return true;
    return savedChoice === 'granted';
}
