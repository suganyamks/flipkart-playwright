import { Page, Locator } from '@playwright/test';
import { closeLoginPopupWhenItAppears } from '../utils/loginPopup';

/**
 * PAGE OBJECT: HomePage (Module 6: POM & Fixtures)
 * Locators + actions of the home page. Tests never touch the locators.
 */
export class HomePage {
    readonly page: Page;
    readonly searchBox: Locator;

    constructor(page: Page) {
        this.page = page;

        // [LOCATOR] getByPlaceholder: find the input by its hint text.
        // Flipkart has TWO search inputs (one hidden). filter({ visible: true })
        // keeps the visible one. Without it, fill() throws a strict-mode error.
        this.searchBox = page
            .getByPlaceholder('Search for Products, Brands and More')
            .filter({ visible: true });
    }

    /** Step 1: open Flipkart and close the login popup if it appears. */
    async open(): Promise<void> {
        // [ADVANCED UI] Register the popup rule BEFORE acting.
        await closeLoginPopupWhenItAppears(this.page);

        // [ACTION] Navigate. The baseURL comes from the config.
        await this.page.goto('/');
    }

    /** Step 2: search for a product. */
    async search(productName: string): Promise<void> {
        // [ACTION] fill(). [WAIT] Auto-waits until the box is visible and enabled.
        await this.searchBox.fill(productName);

        // [ACTION] press(): Enter submits the search.
        await this.searchBox.press('Enter');
    }
}