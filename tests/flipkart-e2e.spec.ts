/**
 * FLIPKART E2E: search -> sort -> filter -> new tab -> cart
 * Labels: [LOCATOR] [ACTION] [ASSERTION] [WAIT] [ADVANCED UI] [POM] [FIXTURE]
 * No hard waits: no page.waitForTimeout() anywhere.
 */

// [FIXTURE] test and expect come from OUR fixtures file
import { test, expect } from '../fixtures/pageFixtures';

const SEARCH_TERM = 'wireless earbuds';

// [FIXTURE] Ask for page objects by name
test('Flipkart: search, sort, filter, new tab, add to cart', async ({
                                                                        page,
                                                                        homePage,
                                                                        searchResultsPage,
                                                                    }) => {
// STEP 1: Open Flipkart and handle the login popup
    await test.step('1. Open Flipkart and handle the login popup', async () => {
        await homePage.open();                                       // [ADVANCED UI]
        await expect(page).toHaveURL(/flipkart\.com/);               // [ASSERTION] page URL
        await expect(page).toHaveTitle(/Flipkart|Online Shopping/i); // [ASSERTION] page title
        await expect(homePage.searchBox, 'Search box should be visible').toBeVisible(); // [ASSERTION]
    });

    // STEP 2: Search
    await test.step('2. Search for "wireless earbuds"', async () => {
        await homePage.search(SEARCH_TERM);                          // [ACTION] fill + Enter
    });

    // STEP 3: Verify the results
    await test.step('3. Verify the results are for "wireless earbuds"', async () => {
        await expect(page).toHaveURL(/search\?q=wireless/);          // [ASSERTION] URL regex
        await expect(
            searchResultsPage.resultsSummary,
            'Results heading should mention the search term',
        ).toContainText(SEARCH_TERM, { ignoreCase: true });          // [ASSERTION] + [WAIT] retries

        await expect(searchResultsPage.productLinks.first()).toBeVisible(); // [WAIT]

        const productCount = await searchResultsPage.productLinks.count();
        console.log(`Product links on the page: ${productCount}`);
        expect(productCount).toBeGreaterThan(0);                     // [ASSERTION] generic value
    });

    // STEP 4: Sort by price, low to high
    await test.step('4. Sort by Price -- Low to High', async () => {
        await searchResultsPage.sortByPriceLowToHigh();              // [ACTION]
        await expect(page, 'URL should show the price sort').toHaveURL(/sort=price_asc/); // [ASSERTION] + [WAIT]
        await expect(searchResultsPage.productLinks.first()).toBeVisible();
    });

    // STEP 5: Filter by 4★ & above
    await test.step('5. Apply the "4★ & above" filter', async () => {
        await searchResultsPage.filterByFourStarsAndAbove();         // [ACTION]
        await expect(page, 'URL should contain the rating filter').toHaveURL(/facets\.rating/); // [ASSERTION]
        await expect(page).toHaveURL(/sort=price_asc/);              // the sort is still applied

        // [ASSERTION] Soft: the filter plus the applied chip = 2 matches. On failure, the test continues.
        await expect.soft(page.getByText('4★ & above', { exact: true })).toHaveCount(2);

        await expect(searchResultsPage.productLinks.first()).toBeVisible(); // [WAIT]
    });

    // STEP 6: Open the first product in a NEW TAB
    const productPage = await test.step('6. Open the first product (new tab)', async () => {
        const product = await searchResultsPage.openFirstProductInNewTab(); // [ADVANCED UI]
        await expect(product.page).toHaveURL(/\/p\//);               // [ASSERTION] product URL
        expect(page.context().pages().length).toBe(2);               // [ASSERTION] 2 tabs open
        return product;
    });

    // STEP 7: Verify the title and price
    const productName = await test.step('7. Verify product title and price', async () => {
        await expect(productPage.title, 'Title should be visible').toBeVisible();  // [ASSERTION]
        await expect(productPage.price, 'Price should be visible').toBeVisible();  // [ASSERTION]
        await expect(productPage.price).toHaveText(/^₹[\d,]+$/);     // [ASSERTION] text regex

        const name = await productPage.getTitleText();
        console.log(`Product: ${name}...  Price: ${await productPage.price.innerText()}`);
        expect(name.length).toBeGreaterThan(0);
        return name;
    });

    // STEP 8: Add to cart
    await test.step('8. Add the product to the cart', async () => {
        await productPage.addToCart();                               // [ACTION]
        await expect(productPage.goToCartButton, 'Button should change to "Go to cart"').toBeVisible(); // [ASSERTION]
        await expect(productPage.addToCartButton).not.toBeVisible(); // [ASSERTION] negation
    });

    // STEP 9: Open the cart and verify the product
    await test.step('9. Open the cart and verify the product', async () => {
        const cartPage = await productPage.openCart();               // [ACTION]
        await expect(cartPage.page).toHaveURL(/viewcart/);           // [ASSERTION]
        await expect(
            cartPage.productByName(productName),
            `Cart should contain "${productName}..."`,
        ).toBeVisible();                                             // [ASSERTION] find by name
        await expect(cartPage.removeButton).toHaveCount(1);          // [ASSERTION] exactly 1 item
    });
});