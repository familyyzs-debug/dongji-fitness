// For the standalone build, use the browser's calendar and local storage.
globalThis.DONGJI_CLOUD = false;
globalThis.DONGJI_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
