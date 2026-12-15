import { Page, Locator, expect } from '@playwright/test';
import { ProductPage } from './ProductPage';
import { closeLoginPopupWhenItAppears } from '../utils/loginPopup';

/**
 * PAGE OBJECT: SearchResultsPage
 * Results text, sort, filter and the product list.
 */
export class SearchResultsPage {
  readonly page: Page;
  readonly resultsSummary: Locator;
  readonly sortPriceLowToHigh: Locator;
  readonly ratingFourStarsAndAbove: Locator;
  readonly productLinks: Locator;

  constructor(page: Page) {
    this.page = page;

    // [LOCATOR] getByText with a regex.
    // Matches: Showing 1 – 40 of 22,852 results for "wireless earbuds"
    this.resultsSummary = page.getByText(/results for/i);

    // [LOCATOR] getByText exact. The sort bar is a CUSTOM dropdown (divs),
    // not a <select>, so selectOption() won't work. We click the text.
    this.sortPriceLowToHigh = page.getByText('Price -- Low to High', { exact: true });

    // [LOCATOR] Chaining + filter: all <label>s, keep the one with "4★ & above".
    this.ratingFourStarsAndAbove = page.locator('label').filter({ hasText: '4★ & above' });

    // [LOCATOR] CSS: every product link has "/p/" in its href (many matches).
    this.productLinks = page.locator("a[href*='/p/']");
  }

  /** Step 4: sort by price, low to high. */
  async sortByPriceLowToHigh(): Promise<void> {
    // [WAIT] toPass(): retry the whole block until it passes.
    // Flipkart re-renders the page right after loading. A click made
    // during that moment is ignored. So: click, then check the URL.
    // If the URL did not change within 5 s, click again. Up to 45 s.
    // This replaces a hard wait like waitForTimeout(5000).
    await expect(async () => {
      await this.sortPriceLowToHigh.click();                          // [ACTION]
      await expect(this.page).toHaveURL(/sort=price_asc/, { timeout: 5_000 });
    }).toPass({ timeout: 45_000 });
  }

  /** Step 5: apply the 4★ & above filter. */
  async filterByFourStarsAndAbove(): Promise<void> {
    // [WAIT] Same toPass() pattern: click the label, confirm the URL changed.
    await expect(async () => {
      await this.ratingFourStarsAndAbove.click();                     // [ACTION]
      await expect(this.page).toHaveURL(/facets\.rating/, { timeout: 5_000 });
    }).toPass({ timeout: 45_000 });
  }

  /** Step 6: click the first product. It opens in a NEW TAB. */
  async openFirstProductInNewTab(): Promise<ProductPage> {
    // [ADVANCED UI] New tab pattern:
    //   1. Start waiting for the new page (no await yet)
    //   2. Click
    //   3. Await the promise
    // Click first and wait after, and the tab may already be open:
    // the event is missed and the test hangs.
    const newTabPromise = this.page.context().waitForEvent('page');

    // [ACTION] first() on purpose: we want the top product.
    await this.productLinks.first().click();

    const productTab = await newTabPromise;

    // [WAIT] Wait for the new tab to load.
    await productTab.waitForLoadState('domcontentloaded');

    // [ADVANCED UI] "Switch" to the tab: bring it to the front.
    await productTab.bringToFront();

    // The popup can appear on the new tab too.
    await closeLoginPopupWhenItAppears(productTab);

    // [POM] Give the new tab to its own page object.
    return new ProductPage(productTab);
  }
}
