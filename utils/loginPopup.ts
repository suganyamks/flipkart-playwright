import { Page } from '@playwright/test';

/**
 * ADVANCED UI: LOGIN POPUP (Advanced UI KT, slide 14: Overlays)
 * The popup appears only sometimes. Instead of if-checks, we register
 * a rule once with addLocatorHandler():
 *  - Before every action, Playwright checks whether the ✕ button is visible.
 *  - If it is, our handler clicks it. If not, the test carries on.
 * A handler belongs to one tab, so we also call this for the new product tab.
 */
export async function closeLoginPopupWhenItAppears(page: Page): Promise<void> {
    // [LOCATOR] getByRole: the ✕ is <span role="button">✕</span>
    const loginPopupCloseButton = page.getByRole('button', { name: '✕' });

    // [ADVANCED UI] Register the handler. [ACTION] It clicks ✕.
    await page.addLocatorHandler(loginPopupCloseButton, async (closeButton) => {
        console.log('Login popup appeared. Closing it.');
        await closeButton.click();
    });
}