# Flipkart E2E Automation – Playwright + TypeScript

End-to-end test for this flow on flipkart.com:

1. Open Flipkart and close the login popup if it appears
2. Search for "wireless earbuds"
3. Check the results page shows results for "wireless earbuds"
4. Sort by Price – Low to High
5. Apply the "4★ & above" rating filter
6. Open the first product (it opens in a new tab) and switch to it
7. Check the product title and price are visible
8. Click Add to Cart
9. Open the cart and check the product is there

## What it covers

| Topic | How |
|---|---|
| Locators & actions | getByRole, getByPlaceholder, getByText, CSS, filter(), or() · fill, press, click |
| Assertions & waits | toHaveURL, toHaveTitle, toBeVisible, toContainText, toHaveCount, expect.soft, .not · no hard waits: auto-wait, web-first assertions, expect().toPass() |
| Advanced UI | Login popup with addLocatorHandler · new tab with context().waitForEvent('page') |
| POM & fixtures | One class per page in pages/, page objects given to the test by fixtures/pageFixtures.ts |

## Project structure

~~~
fixtures/pageFixtures.ts      fixtures: homePage, searchResultsPage
pages/HomePage.ts             search box, open(), search()
pages/SearchResultsPage.ts    results, sort, filter, new tab
pages/ProductPage.ts          title, price, add to cart
pages/CartPage.ts             product in cart
utils/loginPopup.ts           login popup handler
tests/flipkart-e2e.spec.ts    the 9 steps and all assertions
playwright.config.ts          baseURL, timeouts, Chrome, evidence on failure
~~~

## Run

~~~
npm install
npx playwright test --headed
npx playwright show-report
~~~

The config runs on installed Google Chrome (channel: 'chrome').
