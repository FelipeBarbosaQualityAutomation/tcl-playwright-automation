# TCL E-commerce — Playwright Framework (JavaScript, POM)

End-to-end automation for the **Loja TCL** e-commerce journey — product search, product details, add to cart and checkout — written in **JavaScript** with **Playwright** and the **Page Object Model (POM)**.

The suite runs against the live store by default (`https://www.lojatcl.com.br`), which is a FastStore (VTEX) storefront.

## Structure

```text
tcl-ecommerce-playwright-framework/
|-- package.json            # @playwright/test + scripts
|-- playwright.config.js     # baseURL, desktop/mobile projects, timeouts, reporters
|-- pages/
|   |-- HomePage.js            # header, cookie consent, search bar
|   |-- SearchResultsPage.js   # PLP: heading, results count, sort, filters, grid
|   |-- ProductPage.js         # PDP: title, price, image, wishlist, rating + add-to-cart
|   `-- CartPage.js            # mini-cart assertions + proceed to checkout
|-- components/
|   |-- Header.js              # global navbar: search, support, cart toggle + badge
|   |-- Footer.js              # global footer: nav columns, links, social networks
|   |-- ProductCard.js         # a single result card: brand, title, prices, badge, flag, image, buy
|   `-- ProductShelf.js        # titled product carousel with prev/next arrows
|-- support/
|   `-- cart.js                # shared robust add-to-cart helper (badge/mini-cart polling)
`-- tests/
    |-- ecommerce.spec.js      # end-to-end (search -> details -> cart -> checkout)
    |-- product-details.spec.js # PDP: title/price/buy/image + wishlist & rating
    |-- search-results.spec.js # PLP: count, sort, filters, cards, load-more, buy-from-card
    |-- product-shelf.spec.js  # "Produtos mais buscados" carousel + arrow navigation
    `-- footer.spec.js         # global footer: columns, links, social networks
```

## Requirements

- Node.js >= 18.18

## Install

```bash
cd tcl-ecommerce-playwright-framework
npm install
npx playwright install
```

> `npx playwright install --with-deps chromium` on Linux/CI to also pull system libraries.

## Run

```bash
# All tests (desktop + mobile projects)
npm test

# Headed, to watch the browser
npm run test:headed

# A single project
npm run test:desktop
npm run test:mobile

# Open the HTML report after a run
npm run report
```

## Configuration

| Env var       | Default                      | Purpose                                                   |
| ------------- | ---------------------------- | --------------------------------------------------------- |
| `BASE_URL`    | `https://www.lojatcl.com.br` | Environment under test                                    |
| `SEARCH_TERM` | `Ar Condicionado`            | Product family for the e-commerce spec (e.g. `Google TV`) |
| `PLP_TERM`    | `TV`                         | Search term for the search-results (PLP) spec             |

```bash
BASE_URL=https://www.lojatcl.com.br SEARCH_TERM="Google TV" npm run test:desktop
```

## Scenarios covered

1. **Product Search & Product Details** — go to the home page, search for a product, open the first result, and validate the product title, price and the "Comprar" / add-to-cart button.
2. **Add to Cart & Checkout Flow** — add the product to the cart, assert it is present in the mini-cart with the total visible, proceed to the initial checkout step (`/checkout`), verify the cart summary, and reach the identification/login form.
3. **Search Results / PLP** — validate the results heading ("Mostrando resultados para: <term>"), the results count, the product grid, sorting by price, opening the filters panel, each product card's fields (brand, title, spot/listing price, discount badge, best-seller flag, image), loading more products via "Carregar mais produtos", and buying directly from a card's "Comprar" button while asserting the global header cart badge updates.
4. **Product Details / PDP** — validate the product title, buy button, main image and image gallery (thumbnail selector), the price block (struck "from" price, current price, "-41%" discount badge, installment highlight and Pix-discount text), and the quantity selector (starts at 1 with decrement disabled; incrementing enables it) on any viewport. Plus (desktop) the wishlist button, the rating widget (5 stars + "(N)" review count), the "open full image" control, and swapping the main image via a gallery thumbnail. Also opens the "Formas de Pagamento" modal and validates the credit-card / Pix tabs, the installment list and the Pix cash price.
5. **Product Shelf** — validate the "Produtos mais buscados" carousel: its title, that it holds multiple product cards, and (desktop) navigating with the next arrow.
6. **Global Footer** — validate the footer navigation columns (TVs, Monitores, Eletrodomésticos, Sobre a TCL), representative links, and the social-network links.

## Notes on robustness

- Locators prefer stable `data-testid` hooks (FastStore) and `getByRole`.
- The cookie-consent banner is dismissed on load; otherwise it intercepts clicks on the checkout button.
- Adding to cart triggers an async `ValidateCartMutation`; `ProductPage.addToCart()` polls the cart badge and retries if the mini-cart opens empty.
- Navigation uses `domcontentloaded` (not `networkidle`) because the store streams analytics traffic continuously.
- Filters are responsive: `open-filter-button` shows only on narrow viewports, while desktop renders the facets inline in `[data-fs-filter]`. `SearchResultsPage.openFilters()` handles both.
- Product-card class names are CSS-module hashes (unstable), so `ProductCard` locates fields via `data-testid`/`data-fs-*` hooks and readable class fragments (`info-brand`, `price-spot`, `price-listing`). Spot price = current, listing price = original (struck-through).
- The footer is lazy-loaded (scroll into view first) and its columns are accordions on mobile — `Footer.revealLink()` expands a column before asserting its links, and is a no-op on desktop where columns are always open.
- Product shelves are lazy-loaded carousels. The title `<h2>` lives in the outer `.section-product-shelf` (the inner `#produtos-mais-buscados` holds only the track), and prev/next arrows (`getByRole('button', { name: /previous|next/ })`) are desktop-only — mobile uses swipe, so arrow tests are skipped there.
- On the PDP, the main image is located via `[data-fs-image]:visible` (desktop wraps it in a zoom container, mobile uses a plain gallery). The wishlist button and rating widget are desktop-only, so those assertions are skipped on mobile.
- The image gallery (`fs-image-gallery`) and its thumbnail selector (`fs-image-gallery-selector`, 4 thumbnails) exist on both viewports; selecting a thumbnail swaps the main image's `src`. The "open full image" button (`[data-fs-open-modal-btn]`) is desktop-only, and its full-image modal does not open reliably in headless, so tests assert the button's presence rather than the modal.
- The PDP price block (`[data-fs-product-details-settings]`) renders two `price-value` spans in DOM order: index 0 is the struck "from" price and index 1 is the current price. The installment highlight (`[data-fs-installment-highlight]`) and Pix text (`[data-fs-product-details-pix-text]`) are stable hooks. The quantity selector uses `#quantity-selector-input` with `fs-quantity-selector-left/right-button`.
- The "Formas de Pagamento" modal (opened from "Ver mais opções de pagamento") works on both viewports. Its tabs/rows use CSS-module classes, so they are matched by fragment (`selector-button`, `credit-card-item`) filtered by text — and installment rows are counted with `li[class*="credit-card-item"]` to avoid matching the inner `credit-card-item-gap` span.
