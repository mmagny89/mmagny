import { defineConfig } from '@playwright/test';

// Le site de développement ne répond que sous « localhost » (Caddy, certificat auto-signé). Depuis le
// conteneur Playwright, Chromium résout « localhost » vers le service web du réseau Docker (E2E_HOST,
// posé par outils/e2e.sh) ; les options HTTPS ne valent qu'en développement.
const baseURL = process.env.BASE_URL ?? 'https://localhost';
const host = process.env.E2E_HOST ?? 'php';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: 'test-results',
  use: {
    baseURL,
    ignoreHTTPSErrors: true,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
    launchOptions: { args: [`--host-resolver-rules=MAP localhost ${host}`, '--ignore-certificate-errors'] },
  },
  projects: [
    // Le mobile ne rejoue que le socle et les parcours étiquetés @mobile (écran utilisé au téléphone, menu, geste tactile).
    { name: 'mobile-390', grep: /@smoke|@mobile/, use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'bureau', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
  ],
});
