import { defineConfig, devices } from '@playwright/test';

/**
 * CONFIGURATION (Module 5: Configuration, Context & Auth)
 * Timeouts, base URL, browser and evidence settings in one place.
 */
export default defineConfig({
    testDir: './tests',

    // [WAIT] The whole test must finish within 2 minutes.
    timeout: 120_000,

    // [WAIT] Assertions (expect) retry for up to 15 s.
    expect: { timeout: 15_000 },

    fullyParallel: false,
    workers: 1,
    retries: process.env.CI ? 2 : 1,

    reporter: [['list'], ['html', { open: 'never' }]],

    use: {
        // page.goto('/') opens https://www.flipkart.com/
        baseURL: 'https://www.flipkart.com',

        // [WAIT] Limits for one action and one navigation.
        actionTimeout: 20_000,
        navigationTimeout: 45_000,

        viewport: { width: 1440, height: 900 },
        locale: 'en-IN',
        timezoneId: 'Asia/Kolkata',

        // Evidence only when something fails.
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chrome',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1440, height: 900 },
                // Uses your installed Google Chrome. Flipkart blocks it less.
                // No Chrome installed? Delete this line.
                channel: 'chrome',
            },
        },
    ],
});