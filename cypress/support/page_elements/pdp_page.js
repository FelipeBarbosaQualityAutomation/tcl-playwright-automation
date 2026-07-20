export const PDP_PAGE = {
  TITLE: `[data-fs-product-title="true"]`,

  PRICES: {
    WRAPPER: 'div[data-fs-product-price="true"][data-testid="fs-product-price"]',
    LISTING: 'span[data-fs-price-variant="listing"][data-testid="list-price"]',
    SPOT: 'span[data-fs-price-variant="spot"][data-testid="price"]',
  },

  QUANTITY: {
    WRAPPER: 'div[data-fs-quantity-selector="true"][data-testid="fs-quantity-selector"]',
    INPUT: 'input#quantity-selector-input[data-quantity-selector-input="true"]',
    LEFT: 'button[data-testid="fs-quantity-selector-left-button"]',
    RIGHT: 'button[data-testid="fs-quantity-selector-right-button"]',
  },

  BUY_BUTTON: 'button[data-fs-buy-button="true"][data-testid="buy-button"]',
};
