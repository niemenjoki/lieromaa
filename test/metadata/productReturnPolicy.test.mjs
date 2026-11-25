import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createProductStructuredData } from '@/lib/structuredData/createProductStructuredData';

function getReturnPolicies(productKey, language) {
  const product = createProductStructuredData(productKey, language)['@graph'].find(
    (node) => node['@type'] === 'Product'
  );
  const offers = Array.isArray(product.offers) ? product.offers : [product.offers];
  return offers.map((offer) => offer.hasMerchantReturnPolicy);
}

test('the compost fibre mix has a 30-day return window paid by the customer', () => {
  for (const language of ['fi', 'en']) {
    for (const policy of getReturnPolicies('compostChow', language)) {
      assert.equal(
        policy.returnPolicyCategory,
        'https://schema.org/MerchantReturnFiniteReturnWindow'
      );
      assert.equal(policy.merchantReturnDays, 30);
      assert.equal(policy.returnMethod, 'https://schema.org/ReturnByMail');
      assert.equal(
        policy.returnFees,
        'https://schema.org/ReturnFeesCustomerResponsibility'
      );
      assert.equal(policy.applicableCountry, 'FI');
      assert.match(policy.additionalProperty[0].value, /30/);
    }
  }
});

test('live worms stay excluded from the right of withdrawal', () => {
  for (const language of ['fi', 'en']) {
    for (const policy of getReturnPolicies('worms', language)) {
      assert.equal(
        policy.returnPolicyCategory,
        'https://schema.org/MerchantReturnNotPermitted'
      );
      assert.equal(policy.merchantReturnDays, undefined);
    }
  }
});
