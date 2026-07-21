# TCL E-commerce — Playwright Framework (JavaScript, POM)

End-to-end automation for the **Loja TCL** e-commerce journey — product search, product details, add to cart and checkout — written in **JavaScript** with **Playwright** and the **Page Object Model (POM)**.

The suite runs against the live store by default (`https://www.lojatcl.com.br`), which is a FastStore (VTEX) storefront.

## Structure

```text
tcl-ecommerce-playwright-framework/
|-- package.json            # @playwright/test + scripts
|-- playwright.config.js     # baseURL, desktop/mobile projects, timeouts, reporters
|-- pages/
|   |-- HomePage.js          # header, cookie consent, search bar, results selection
|   |-- ProductPage.js       # product details + robust add-to-cart
|   `-- CartPage.js          # mini-cart assertions + proceed to checkout
`-- tests/
    `-- ecommerce.spec.js    # end-to-end spec (search -> details -> cart -> checkout)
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

| Env var       | Default                      | Purpose                                     |
| ------------- | ---------------------------- | ------------------------------------------- |
| `BASE_URL`    | `https://www.lojatcl.com.br` | Environment under test                      |
| `SEARCH_TERM` | `Ar Condicionado`            | Product family to search (e.g. `Google TV`) |

```bash
BASE_URL=https://www.lojatcl.com.br SEARCH_TERM="Google TV" npm run test:desktop
```

## Scenarios covered

1. **Product Search & Product Details** — go to the home page, search for a product, open the first result, and validate the product title, price and the "Comprar" / add-to-cart button.
2. **Add to Cart & Checkout Flow** — add the product to the cart, assert it is present in the mini-cart with the total visible, proceed to the initial checkout step (`/checkout`), verify the cart summary, and reach the identification/login form.

## Notes on robustness

- Locators prefer stable `data-testid` hooks (FastStore) and `getByRole`.
- The cookie-consent banner is dismissed on load; otherwise it intercepts clicks on the checkout button.
- Adding to cart triggers an async `ValidateCartMutation`; `ProductPage.addToCart()` polls the cart badge and retries if the mini-cart opens empty.
- Navigation uses `domcontentloaded` (not `networkidle`) because the store streams analytics traffic continuously.
