import http from 'k6/http';
import { check, sleep } from 'k6';
import { jUnit, textSummary } from 'https://jslib.k6.io/k6-summary/0.0.3/index.js';

export const options = {
  scenarios: {
    steady_load: {
      executor: 'ramping-vus',
      startVUs: 5,
      stages: [
        { duration: '20s', target: 10 },
        { duration: '20s', target: 20 },
        { duration: '20s', target: 20 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<1500'],
    http_req_failed: ['rate<0.01'],
  },
};

const SEARCH_URL = 'https://master--tclsemp.myvtex.com/api/catalog_system/pub/products/search';
const PRODUCT_VARIATIONS_URL = 'https://master--tclsemp.myvtex.com/api/catalog_system/pub/products/variations/';

function buildSearchPayload() {
  return {
    q: 'tv',
    _from: 0,
    _to: 10,
  };
}

function buildProductVariationsUrl(productId) {
  return `${PRODUCT_VARIATIONS_URL}${productId}`;
}

export default function () {
  const searchRes = http.get(SEARCH_URL, {
    params: buildSearchPayload(),
    headers: {
      Accept: 'application/json',
    },
  });

  check(searchRes, {
    'search status is 200': (r) => r.status === 200,
  });

  const searchBody = JSON.parse(searchRes.body || '[]');
  const firstProduct = searchBody[0];

  if (firstProduct && firstProduct.productId) {
    const productId = firstProduct.productId;
    const productRes = http.get(buildProductVariationsUrl(productId), {
      headers: {
        Accept: 'application/json',
      },
    });

    check(productRes, {
      'product variations status is 200': (r) => r.status === 200,
    });
  }

  sleep(1);
}

export function handleSummary(data) {
  const xml = jUnit(data);
  const summary = textSummary(data, { indent: ' ', enableColors: false });

  return {
    'allure-results/performance-k6-junit.xml': xml,
    'allure-results/performance-k6-summary.txt': summary,
  };
}
