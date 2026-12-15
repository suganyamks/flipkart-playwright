import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';

/**
 * FIXTURES (Module 6)
 * Playwright creates these page objects and hands them to the test by name.
 * ProductPage and CartPage are not fixtures: the product tab only exists
 * after the click, so the page objects create them.
 */
type FlipkartFixtures = {
    homePage: HomePage;
    searchResultsPage: SearchResultsPage;
};

export const test = base.extend<FlipkartFixtures>({
    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },
    searchResultsPage: async ({ page }, use) => {
        await use(new SearchResultsPage(page));
    },
});

export { expect } from '@playwright/test';