import { Page, Locator, expect } from '@playwright/test';
import { CartPage } from './CartPage';

/**
 * PAGE OBJECT: ProductPage (lives in the NEW TAB)
 */
export class ProductPage {
    readonly page: Page;
    readonly title: Locator;
    readonly price: Locator;
    readonly addToCartButton: Locator;
    readonly goToCartButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // [LOCATOR] CSS tag: the product name is the <h1>.
        this.title = page.locator('h1').first();

        // [LOCATOR] getByText regex: a price like "₹258". The first one is the selling price.
        this.price = page.getByText(/^₹[\d,]+$/).first();

        // [LOCATOR] "Add to cart" / "ADD TO CART". Flipkart keeps a hidden copy,
        // so filter({ visible: true }) keeps the one the user sees (strict mode fix).
        this.addToCartButton = page.getByText(/^add to cart$/i).filter({ visible: true });

        // [LOCATOR] Proof that the item was added. Flipkart does ONE of two things:
        //   a) the button changes to "Go to cart", or
        //   b) it jumps straight to the cart page, which shows "Place Order".
        // locator.or() matches whichever appears. filter + first() = strict mode fix.
        this.goToCartButton = page
            .getByText(/^go to cart$/i)
            .or(page.getByText(/place order/i))
            .filter({ visible: true })
            .first();
    }

    /** Reads the product name to check it in the cart later. */
    async getTitleText(): Promise<string> {
        const fullTitle = await this.title.innerText();
        return fullTitle.replace(/\.{3}\s*more$/i, '').trim().slice(0, 25);
    }

    /** Step 8: add to cart. */
    async addToCart(): Promise<void> {
        // [WAIT] toPass(): if the page is still loading, Flipkart ignores the click.
        // So: click (only if the button is still there), then check the item was
        // added. Retry if not. No fixed sleeps.
        await expect(async () => {
            if (await this.addToCartButton.isVisible()) {
                await this.addToCartButton.click();                     // [ACTION]
            }
            await expect(this.goToCartButton).toBeVisible({ timeout: 5_000 });
        }).toPass({ timeout: 45_000 });
    }

    /** Step 9: open the cart. */
    async openCart(): Promise<CartPage> {
        // Already on the cart page? (case b) Then there is nothing to click.
        if (!/viewcart/.test(this.page.url())) {
            await this.goToCartButton.click();                        // [ACTION]
        }
        return new CartPage(this.page);
    }
}