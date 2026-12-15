import { Page, Locator } from '@playwright/test';

/**
 * PAGE OBJECT: CartPage (/viewcart)
 */
export class CartPage {
    readonly page: Page;
    readonly removeButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // [LOCATOR] Every cart item has a "Remove" link.
        this.removeButton = page.getByText('Remove', { exact: true });
    }

    /** [LOCATOR] Find the product by its NAME, not by index. */
    productByName(productName: string): Locator {
        return this.page.getByText(productName).first();
    }
}