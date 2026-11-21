import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { obfuscateDiscountCode } from '@/lib/discounts/discountCode.mjs';
import {
  getCartItemsAfterQuantityChange,
  getCartItemsAfterRemoval,
  getCartOrderQuote,
} from '@/lib/orders/cartOrder';
import {
  PublicOrderValidationError,
  normalizePublicOrderSubmission,
} from '@/lib/orders/normalizePublicOrder';
import {
  getLegacyProductVariantBySku,
  getProductVariantBySku,
  getProductVariants,
} from '@/lib/pricing/catalog';
import { WORM_HUNT_DISCOUNT_ENDS_ON, wormHuntConfig } from '@/lib/wormHunt/config.mjs';

import { expectDeepEqual, expectEqual, expectOk } from '../helpers/assertions.mjs';
import {
  getAddOnPrice,
  getCartShippingPrice,
  getRequiredAddOnSku,
  getVariantPrice,
  roundMoney,
} from '../helpers/catalogSkus.mjs';
import {
  createValidOrderFormData,
  createValidOrderFormDataForScenario,
} from '../helpers/orderForm.mjs';
import {
  buildExpectedQuoteFromSource,
  findOrderScenario,
  listOrderScenarios,
} from '../helpers/orderScenarios.mjs';
import {
  ALL_WORM_SKUS_AVAILABLE,
  getRequiredProductSku,
  withTemporaryProductAvailability,
} from '../helpers/productAvailability.mjs';

const WORM_SKU = getRequiredProductSku(
  'worms',
  'normalizePublicOrder cart tests need a worm package'
);
const CHOW_SKU = getRequiredProductSku(
  'compostChow',
  'normalizePublicOrder cart tests need the standalone fibre mix'
);
const PREPARED_BIN_SKU = getRequiredAddOnSku(
  'preparedWormBin',
  'normalizePublicOrder cart tests need the prepared worm bin add-on'
);
const SMALL_CHOW_SKU = getRequiredAddOnSku(
  'smallCompostChow',
  'normalizePublicOrder cart tests need the small fibre-mix add-on'
);

describe('frontend public order normalization', () => {
  test('normalizePublicOrderSubmission should match the current runtime config for configured order scenarios', () => {
    const now = new Date('2026-04-05T10:00:00Z');

    for (const scenario of listOrderScenarios()) {
      const payload = normalizePublicOrderSubmission(
        createValidOrderFormDataForScenario(scenario),
        { now }
      );
      const expectedQuote = buildExpectedQuoteFromSource({
        productKey: scenario.productKey,
        sku: scenario.variant.sku,
        shippingMethod: scenario.shippingOption.id,
        now,
      });

      expectEqual(
        payload.source,
        'website',
        `normalizePublicOrderSubmission should label ${scenario.productKey}/${scenario.shippingOption.id} orders with source=website`
      );
      expectEqual(
        payload.sourceRequestId,
        'submission-123',
        `normalizePublicOrderSubmission should preserve the submission id for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.language,
        'fi',
        `normalizePublicOrderSubmission should default legacy ${scenario.productKey}/${scenario.shippingOption.id} orders to Finnish`
      );
      expectEqual(
        payload.country,
        'FI',
        `normalizePublicOrderSubmission should default legacy ${scenario.productKey}/${scenario.shippingOption.id} orders to Finland`
      );
      expectEqual(
        payload.customer.email,
        'testi@example.com',
        `normalizePublicOrderSubmission should keep the customer email for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.fulfillment.method,
        scenario.shippingOption.id,
        `normalizePublicOrderSubmission should keep the selected fulfillment method for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.fulfillment.type,
        scenario.fulfillmentType,
        `normalizePublicOrderSubmission should keep the fulfillment type for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.product.key,
        scenario.productKey,
        `normalizePublicOrderSubmission should keep the current product key for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.product.name,
        scenario.product.name,
        `normalizePublicOrderSubmission should use the current product name for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.product.sku,
        scenario.variant.sku,
        `normalizePublicOrderSubmission should keep the current SKU for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.product.quantity,
        scenario.variant.estimatedWormCount ?? scenario.variant.amount,
        `normalizePublicOrderSubmission should keep the current quantity for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.pricing.shippingPrice,
        expectedQuote.shippingPrice,
        `normalizePublicOrderSubmission should use the current shipping price for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.pricing.itemPrice,
        expectedQuote.itemPrice,
        `normalizePublicOrderSubmission should use the current item price for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.pricing.total,
        expectedQuote.total,
        `normalizePublicOrderSubmission should calculate the current total for ${scenario.productKey}/${scenario.shippingOption.id}`
      );
      expectEqual(
        payload.availability.earliestShippingDate,
        '',
        `normalizePublicOrderSubmission should omit empty availability snapshots for ${scenario.productKey}/${scenario.shippingOption.id}`
      );

      if (
        scenario.fulfillmentType === 'pickup_point' ||
        scenario.fulfillmentType === 'home_delivery'
      ) {
        expectDeepEqual(
          payload.fulfillment.address,
          {
            line1: 'Kompostikuja 1',
            postalCode: '00100',
            city: 'Helsinki',
          },
          `normalizePublicOrderSubmission should keep the current delivery address for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
      } else {
        expectEqual(
          payload.fulfillment.address,
          null,
          `normalizePublicOrderSubmission should omit addresses for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
      }

      if (scenario.fulfillmentType === 'pickup_point') {
        expectEqual(
          payload.fulfillment.pickupPoint?.name,
          'Posti Pasila',
          `normalizePublicOrderSubmission should include the selected pickup point for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
        expectDeepEqual(
          payload.fulfillment.searchAddress,
          {
            line1: 'Kompostikuja 1',
            postalCode: '00100',
            city: 'Helsinki',
          },
          `normalizePublicOrderSubmission should preserve the pickup-point search address for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
      } else {
        expectEqual(
          payload.fulfillment.pickupPoint,
          null,
          `normalizePublicOrderSubmission should not include a pickup point for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
        expectEqual(
          payload.fulfillment.searchAddress,
          null,
          `normalizePublicOrderSubmission should omit the pickup-point search address for ${scenario.productKey}/${scenario.shippingOption.id}`
        );
      }
    }
  });

  test('normalizePublicOrderSubmission should allow pickup-point shipping without a selected pickup point', () => {
    const scenario = findOrderScenario({ fulfillmentType: 'pickup_point' });

    assert.ok(scenario, 'a pickup-point shipping option should be configured');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormDataForScenario(scenario, {
        lisatiedot: '',
        pickup_point_id: '',
        pickup_point_name: '',
        pickup_point_care_of: '',
        pickup_point_street: '',
        pickup_point_postal_code: '',
        pickup_point_city: '',
        pickup_point_municipality: '',
        pickup_point_specific_location: '',
        pickup_point_parcel_locker: '',
        pickup_point_routing_service_code: '',
        pickup_point_distance_meters: '',
        alennuskoodi: 'ei-ole',
      }),
      {
        now: new Date('2026-06-15T10:00:00Z'),
      }
    );
    const expectedQuote = buildExpectedQuoteFromSource({
      productKey: scenario.productKey,
      sku: scenario.variant.sku,
      shippingMethod: scenario.shippingOption.id,
      now: new Date('2026-06-15T10:00:00Z'),
    });

    expectEqual(
      payload.fulfillment.pickupPoint,
      null,
      'normalizePublicOrderSubmission should allow a missing pickup point when the customer only gave a postal code'
    );
    expectEqual(
      payload.fulfillment.address.line1,
      'Kompostikuja 1',
      'normalizePublicOrderSubmission should keep the customer home address even when no exact pickup point was provided'
    );
    expectDeepEqual(
      payload.fulfillment.searchAddress,
      {
        line1: 'Kompostikuja 1',
        postalCode: '00100',
        city: 'Helsinki',
      },
      'normalizePublicOrderSubmission should preserve the pickup-point lookup address separately'
    );
    expectEqual(
      payload.pricing.discount,
      null,
      'normalizePublicOrderSubmission should not attach an invalid discount code to pricing'
    );
    expectEqual(
      payload.pricing.total,
      expectedQuote.total,
      'normalizePublicOrderSubmission should keep the current source-data total when the pickup point is omitted'
    );
  });

  test('normalizePublicOrderSubmission should keep weight-based worm SKUs distinct from legacy count SKUs', () => {
    const now = new Date('2026-04-28T10:00:00Z');
    const weightPayload = withTemporaryProductAvailability(
      'worms',
      { earliestShippingDate: false, unavailableSkus: [] },
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            tuote_avain: 'worms',
            sku: 'worms-50',
            maara: '50',
            myyntiyksikko: 'weight',
            paino_grammoina: '50',
            arvioitu_matomäärä: '100',
            toimitus: 'nouto',
          }),
          { now }
        )
    );

    expectEqual(weightPayload.product.sku, 'worms-50');
    expectEqual(weightPayload.product.salesUnit, 'weight');
    expectEqual(weightPayload.product.weightGrams, 50);
    expectEqual(weightPayload.product.quantity, 100);
    expectEqual(weightPayload.product.estimatedWormCount, 100);

    const legacyPayload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        tuote_avain: 'worms',
        sku: 'worms-200',
        maara: '200',
        myyntiyksikko: '',
        paino_grammoina: '',
        arvioitu_matomäärä: '',
        toimitus: 'nouto',
      }),
      { now }
    );

    expectEqual(legacyPayload.product.sku, 'worms-200');
    expectEqual(legacyPayload.product.salesUnit, 'worm_count');
    expectEqual(legacyPayload.product.weightGrams, null);
    expectEqual(legacyPayload.product.quantity, 200);
    expectEqual(
      legacyPayload.pricing.itemPrice,
      getLegacyProductVariantBySku('worms-200', { salesUnit: 'worm_count' }).price
    );
  });

  test('normalizePublicOrderSubmission should keep a small fibre-mix add-on linked to worms and the large pack standalone', () => {
    const now = new Date('2026-05-02T10:00:00Z');
    const cartItems = [
      { sku: WORM_SKU, quantity: 1 },
      { sku: SMALL_CHOW_SKU, parentSku: WORM_SKU, quantity: 1 },
      { sku: CHOW_SKU, quantity: 1 },
    ];
    const expectedQuote = getCartOrderQuote({
      items: cartItems,
      shippingMethod: 'posti_noutopiste',
      now,
    });
    const payload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify(cartItems),
        toimitus: 'posti_noutopiste',
        osoite: 'Kompostikuja 1',
        postinumero: '00100',
        toimipaikka: 'Helsinki',
      }),
      { now }
    );

    expectDeepEqual(
      payload.items.map((item) => ({
        sku: item.sku,
        parentSku: item.parentSku,
        packageQuantity: item.packageQuantity,
        itemTotal: item.itemTotal,
      })),
      expectedQuote.items.map((item) => ({
        sku: item.sku,
        parentSku: item.parentSku || null,
        packageQuantity: item.packageQuantity,
        itemTotal: item.itemTotal,
      })),
      'normalizePublicOrderSubmission should preserve add-on parent links in the forwarded items payload'
    );
    expectEqual(
      payload.product.sku,
      WORM_SKU,
      'normalizePublicOrderSubmission should keep the first cart line as the compatibility product payload'
    );
    expectEqual(
      payload.pricing.itemPrice,
      expectedQuote.itemSubtotal,
      'normalizePublicOrderSubmission should subtotal standalone cart items'
    );
    expectEqual(
      payload.pricing.shippingPrice,
      getCartShippingPrice('posti_noutopiste'),
      'normalizePublicOrderSubmission should use shared cart shipping prices'
    );
    expectEqual(
      payload.pricing.total,
      expectedQuote.total,
      'normalizePublicOrderSubmission should include standalone cart items and shipping in the total'
    );
    expectDeepEqual(
      payload.pricing.extraCharges,
      [],
      'normalizePublicOrderSubmission should not attach cart upsells as legacy extra charges'
    );
    expectEqual(
      payload.availability.earliestShippingDate,
      '',
      'normalizePublicOrderSubmission should omit empty cart availability snapshots'
    );
  });

  test('normalizePublicOrderSubmission should authoritatively apply the cart reward only to eligible worm lines', () =>
    withTemporaryProductAvailability('worms', ALL_WORM_SKUS_AVAILABLE, () => {
      const rewardCode = wormHuntConfig.code;
      const now = new Date('2026-08-04T10:00:00Z');
      const cartItems = [
        { sku: WORM_SKU, quantity: 1 },
        { sku: PREPARED_BIN_SKU, parentSku: WORM_SKU, quantity: 1 },
        { sku: SMALL_CHOW_SKU, parentSku: WORM_SKU, quantity: 1 },
      ];
      const formData = createValidOrderFormData({
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify(cartItems),
        toimitus: 'posti_noutopiste',
        osoite: 'Kompostikuja 1',
        postinumero: '00100',
        toimipaikka: 'Helsinki',
        alennuskoodi: rewardCode.toLowerCase(),
      });

      if (!wormHuntConfig.enabled) {
        assert.throws(
          () => normalizePublicOrderSubmission(formData, { now }),
          (error) => error.code === 'invalid_discount_code'
        );
        return;
      }

      const payload = normalizePublicOrderSubmission(formData, { now });
      const wormPrice = getVariantPrice(WORM_SKU, { now });
      const itemPrice = roundMoney(
        wormPrice + getAddOnPrice(PREPARED_BIN_SKU) + getAddOnPrice(SMALL_CHOW_SKU)
      );
      const shippingPrice = getCartShippingPrice('posti_noutopiste');
      const discountAmount = roundMoney(
        (wormPrice * wormHuntConfig.discountPercentage) / 100
      );
      const rewardLetters = [...rewardCode];
      const codeMasked = `${rewardLetters.slice(0, 2).join('')}**${rewardLetters.slice(-2).join('')}`;

      expectEqual(payload.pricing.itemPrice, itemPrice);
      expectEqual(payload.pricing.shippingPrice, shippingPrice);
      expectDeepEqual(payload.pricing.discount, {
        codePlain: rewardCode,
        codeMasked,
        obfuscatedCode: obfuscateDiscountCode(rewardCode),
        type: 'percentage',
        value: wormHuntConfig.discountPercentage,
        productAmount: discountAmount,
        extraChargeAmount: 0,
        shippingAmount: 0,
        totalAmount: discountAmount,
        endsOn: WORM_HUNT_DISCOUNT_ENDS_ON,
      });
      expectEqual(
        payload.pricing.total,
        roundMoney(itemPrice + shippingPrice - discountAmount),
        'the final review total should subtract only the eligible worm discount'
      );
    }));

  test('normalizePublicOrderSubmission should reject invalid and non-applicable cart reward claims', () => {
    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            sku: '',
            tuote_avain: '',
            cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 1 }]),
            toimitus: 'nouto',
            alennuskoodi: 'NOTVALID',
          }),
          { now: new Date('2026-08-04T10:00:00Z') }
        ),
      (error) => {
        expectEqual(error.code, 'invalid_discount_code');
        return true;
      }
    );

    const rewardCode = wormHuntConfig.code;
    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            sku: '',
            tuote_avain: '',
            cart_items_json: JSON.stringify([{ sku: CHOW_SKU, quantity: 1 }]),
            toimitus: 'nouto',
            alennuskoodi: rewardCode,
          }),
          { now: new Date('2026-08-04T10:00:00Z') }
        ),
      (error) => {
        expectEqual(
          error.code,
          wormHuntConfig.enabled ? 'discount_not_applicable' : 'invalid_discount_code'
        );
        return true;
      }
    );
  });

  test('normalizePublicOrderSubmission should localize English cart labels without changing commerce identifiers', () => {
    const payload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        language: 'en',
        country: 'FI',
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 1 }]),
        toimitus: 'posti_noutopiste',
        osoite: 'Compost Lane 1',
        postinumero: '00100',
        toimipaikka: 'Helsinki',
        sivu_polku: '/en/checkout',
      }),
      { now: new Date('2026-07-17T10:00:00Z') }
    );

    expectEqual(payload.language, 'en');
    expectEqual(payload.country, 'FI');
    expectEqual(payload.pagePath, '/en/checkout');
    expectEqual(payload.product.sku, WORM_SKU);
    assert.match(payload.product.label, /compost worms/);
    expectEqual(payload.fulfillment.method, 'posti_noutopiste');
    expectEqual(payload.fulfillment.label, 'Posti pickup point or parcel locker');
    expectEqual(payload.pricing.shippingLabel, 'Posti pickup point or parcel locker');
  });

  test('normalizePublicOrderSubmission should reject foreign countries and malformed Finnish postcodes with stable codes', () => {
    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            language: 'en',
            country: 'SE',
          })
        ),
      (error) => {
        expectEqual(error.code, 'invalid_country');
        return true;
      }
    );

    const pickupScenario = findOrderScenario({ fulfillmentType: 'pickup_point' });
    assert.ok(pickupScenario, 'a pickup-point shipping option should be configured');

    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormDataForScenario(pickupScenario, {
            language: 'en',
            country: 'FI',
            postinumero: '1234',
          })
        ),
      (error) => {
        expectEqual(error.code, 'invalid_postcode');
        return true;
      }
    );
  });

  test('normalizePublicOrderSubmission should include a prepared worm bin as a fixed-price worm add-on', () =>
    withTemporaryProductAvailability('worms', ALL_WORM_SKUS_AVAILABLE, () => {
      const now = new Date('2026-07-14T10:00:00Z');
      const cartItems = [
        { sku: WORM_SKU, quantity: 1 },
        { sku: PREPARED_BIN_SKU, parentSku: WORM_SKU, quantity: 1 },
      ];
      const expectedQuote = getCartOrderQuote({
        items: cartItems,
        shippingMethod: 'nouto',
        now,
      });
      const payload = normalizePublicOrderSubmission(
        createValidOrderFormData({
          sku: '',
          tuote_avain: '',
          cart_items_json: JSON.stringify(cartItems),
          toimitus: 'nouto',
        }),
        { now }
      );

      expectEqual(payload.items[1].sku, PREPARED_BIN_SKU);
      expectEqual(payload.items[1].parentSku, WORM_SKU);
      expectEqual(payload.items[1].key, 'worms');
      expectEqual(payload.items[1].label, 'Käyttövalmis 14 litran matokompostori');
      expectEqual(payload.items[1].quantity, 1);
      expectEqual(payload.items[1].packageQuantity, 1);
      expectEqual(payload.items[1].unitPrice, getAddOnPrice(PREPARED_BIN_SKU));
      expectEqual(payload.pricing.itemPrice, expectedQuote.itemSubtotal);
    }));

  test('prepared worm bins require an attached worm package and are limited to one per package', () => {
    assert.throws(
      () =>
        getCartOrderQuote({
          items: [
            {
              sku: PREPARED_BIN_SKU,
              parentSku: WORM_SKU,
              quantity: 1,
            },
          ],
          shippingMethod: 'nouto',
        }),
      (error) => error?.code === 'prepared_bin_requires_worms'
    );

    const allowedQuote = getCartOrderQuote({
      items: [
        { sku: WORM_SKU, quantity: 2 },
        {
          sku: PREPARED_BIN_SKU,
          parentSku: WORM_SKU,
          quantity: 2,
        },
      ],
      shippingMethod: 'nouto',
    });
    expectEqual(allowedQuote.items[1].packageQuantity, 2);

    assert.throws(
      () =>
        getCartOrderQuote({
          items: [
            { sku: WORM_SKU, quantity: 2 },
            {
              sku: PREPARED_BIN_SKU,
              parentSku: WORM_SKU,
              quantity: 3,
            },
          ],
          shippingMethod: 'nouto',
        }),
      (error) => error?.code === 'prepared_bin_limit'
    );
  });

  test('while worm sizes are unavailable, the order holds at most the largest available package', () => {
    const weightedWormSkus = getProductVariants('worms')
      .filter((variant) => Number(variant.weightGrams) > 0)
      .sort((a, b) => a.weightGrams - b.weightGrams);
    assert.ok(
      weightedWormSkus.length >= 2,
      'The worm weight limit test needs at least two worm package sizes.'
    );
    const [smallest] = weightedWormSkus;
    const unavailableSkus = weightedWormSkus.slice(1).map((variant) => variant.sku);
    const packagesOverLimit = Math.floor(
      weightedWormSkus[1].weightGrams / smallest.weightGrams
    );

    withTemporaryProductAvailability('worms', { unavailableSkus }, () => {
      const allowedQuote = getCartOrderQuote({
        items: [
          { sku: smallest.sku, quantity: 1 },
          { sku: PREPARED_BIN_SKU, parentSku: smallest.sku, quantity: 1 },
        ],
        shippingMethod: 'nouto',
      });
      expectEqual(allowedQuote.items[0].packageQuantity, 1);

      assert.throws(
        () =>
          getCartOrderQuote({
            items: [{ sku: smallest.sku, quantity: Math.max(2, packagesOverLimit) }],
            shippingMethod: 'nouto',
          }),
        (error) =>
          error?.code === 'worm_weight_limit' &&
          error.values?.limit === smallest.weightGrams
      );
    });

    withTemporaryProductAvailability('worms', ALL_WORM_SKUS_AVAILABLE, () => {
      const quote = getCartOrderQuote({
        items: [{ sku: smallest.sku, quantity: Math.max(2, packagesOverLimit) }],
        shippingMethod: 'nouto',
      });
      expectEqual(quote.items[0].packageQuantity, Math.max(2, packagesOverLimit));
    });
  });

  test('removing the last worm package also removes its prepared-bin add-on', () => {
    const cartItems = [
      { sku: WORM_SKU, quantity: 1 },
      { sku: PREPARED_BIN_SKU, parentSku: WORM_SKU, quantity: 1 },
      { sku: SMALL_CHOW_SKU, parentSku: WORM_SKU, quantity: 1 },
      { sku: CHOW_SKU, quantity: 1 },
    ];

    expectDeepEqual(
      getCartItemsAfterRemoval(cartItems, WORM_SKU),
      [{ sku: CHOW_SKU, quantity: 1 }],
      'removing a worm package should remove all add-ons attached to it'
    );
  });

  test('reducing a worm package quantity also reduces excess prepared bins', () => {
    expectDeepEqual(
      getCartItemsAfterQuantityChange(
        [
          { sku: WORM_SKU, quantity: 3 },
          {
            sku: PREPARED_BIN_SKU,
            parentSku: WORM_SKU,
            quantity: 3,
          },
        ],
        WORM_SKU,
        2
      ),
      [
        { sku: WORM_SKU, quantity: 2 },
        {
          sku: PREPARED_BIN_SKU,
          parentSku: WORM_SKU,
          quantity: 2,
        },
      ],
      'prepared-bin quantity should follow the parent worm-package quantity'
    );
  });

  test('the 150 g fibre mix cannot be ordered without an attached worm package', () => {
    assert.throws(
      () =>
        getCartOrderQuote({
          items: [{ sku: SMALL_CHOW_SKU, quantity: 1 }],
          shippingMethod: 'nouto',
        }),
      (error) => error?.code === 'small_fibre_mix_requires_worms'
    );
  });

  test('normalizePublicOrderSubmission should preserve the rendered cart earliest shipping date snapshot', () => {
    const now = new Date('2026-05-02T10:00:00Z');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 1 }]),
        toimitus: 'nouto',
        availability_earliest_shipping_date: '2026-05-18',
      }),
      { now }
    );

    expectEqual(
      payload.availability.earliestShippingDate,
      '2026-05-18',
      'normalizePublicOrderSubmission should preserve the storefront-rendered cart earliest shipping date'
    );
  });

  test('normalizePublicOrderSubmission should ignore invalid cart availability snapshot dates', () => {
    const now = new Date('2026-05-02T10:00:00Z');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 1 }]),
        toimitus: 'nouto',
        availability_earliest_shipping_date: 'not-a-date',
      }),
      { now }
    );

    expectEqual(
      payload.availability.earliestShippingDate,
      '',
      'normalizePublicOrderSubmission should not keep invalid cart availability snapshot dates'
    );
  });

  test('normalizePublicOrderSubmission should accept cart orders with five worm packages', () => {
    const now = new Date('2026-05-02T10:00:00Z');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormData({
        sku: '',
        tuote_avain: '',
        cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 5 }]),
        toimitus: 'nouto',
      }),
      { now }
    );

    expectEqual(payload.product.sku, WORM_SKU);
    expectEqual(payload.product.packageQuantity, 5);
    expectEqual(
      payload.product.quantity,
      getProductVariantBySku(WORM_SKU).estimatedWormCount * 5
    );
  });

  test('normalizePublicOrderSubmission should reject cart orders with more than five worm packages', () => {
    const now = new Date('2026-05-02T10:00:00Z');

    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            sku: '',
            tuote_avain: '',
            cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 6 }]),
            toimitus: 'nouto',
          }),
          { now }
        ),
      (error) => {
        assert.ok(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError for cart quantity limits'
        );
        assert.match(
          error.publicMessage,
          /enintään 5 matopakettia/,
          'normalizePublicOrderSubmission should explain the five-worm-package cart limit'
        );
        return true;
      }
    );
  });

  test('normalizePublicOrderSubmission should reject cart orders with more than two chow products', () => {
    const now = new Date('2026-05-02T10:00:00Z');

    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            sku: '',
            tuote_avain: '',
            cart_items_json: JSON.stringify([{ sku: CHOW_SKU, quantity: 5 }]),
            toimitus: 'nouto',
          }),
          { now }
        ),
      (error) => {
        assert.ok(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError for chow quantity limits'
        );
        assert.match(
          error.publicMessage,
          /enintään 2 kuituseosta/,
          'normalizePublicOrderSubmission should explain the two-chow-product cart limit'
        );
        return true;
      }
    );
  });

  test('normalizePublicOrderSubmission should preserve the rendered earliest shipping date snapshot', () => {
    const scenario = findOrderScenario({ fulfillmentType: 'pickup_point' });

    assert.ok(scenario, 'a pickup-point shipping option should be configured');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormDataForScenario(scenario, {
        availability_earliest_shipping_date: '2026-05-04',
      }),
      {
        now: new Date('2026-04-05T10:00:00Z'),
      }
    );

    expectEqual(
      payload.availability.earliestShippingDate,
      '2026-05-04',
      'normalizePublicOrderSubmission should preserve the storefront-rendered earliest shipping date'
    );
  });

  test('normalizePublicOrderSubmission should ignore invalid availability snapshot dates', () => {
    const scenario = findOrderScenario({ fulfillmentType: 'pickup_point' });

    assert.ok(scenario, 'a pickup-point shipping option should be configured');

    const payload = normalizePublicOrderSubmission(
      createValidOrderFormDataForScenario(scenario, {
        availability_earliest_shipping_date: 'not-a-date',
      }),
      {
        now: new Date('2026-04-05T10:00:00Z'),
      }
    );

    expectEqual(
      payload.availability.earliestShippingDate,
      '',
      'normalizePublicOrderSubmission should not keep invalid availability snapshot dates'
    );
  });

  test('normalizePublicOrderSubmission should require the full address for Posti deliveries', () => {
    const scenario =
      findOrderScenario({ fulfillmentType: 'pickup_point' }) ??
      findOrderScenario({ fulfillmentType: 'home_delivery' });

    assert.ok(scenario, 'a Posti shipping option should be configured');

    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormDataForScenario(scenario, {
            osoite: '',
            postinumero: '00100',
            toimipaikka: 'Helsinki',
          })
        ),
      (error) => {
        expectOk(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError when a Posti address is incomplete'
        );
        expectEqual(
          error.publicMessage,
          'Täytä kaikki pakolliset kentät ennen lähetystä.',
          'normalizePublicOrderSubmission should require the full address for Posti orders'
        );
        return true;
      },
      'normalizePublicOrderSubmission should reject pickup-point orders that are missing the street address'
    );
  });

  test('normalizePublicOrderSubmission should reject honeypot spam when the hidden field is filled', () => {
    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            _gotcha: 'bot',
          })
        ),
      (error) => {
        expectOk(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError for honeypot spam'
        );
        expectEqual(
          error.code,
          'spam',
          'normalizePublicOrderSubmission should tag honeypot submissions with the spam error code'
        );
        expectEqual(
          error.statusCode,
          200,
          'normalizePublicOrderSubmission should soft-accept honeypot spam with HTTP 200 semantics'
        );
        return true;
      },
      'normalizePublicOrderSubmission should throw when the honeypot field is filled'
    );
  });

  test('normalizePublicOrderSubmission should reject submissions that arrive too quickly after the form render', () => {
    assert.throws(
      () =>
        normalizePublicOrderSubmission(createValidOrderFormData(), {
          now: new Date(Number('1700000000000') + 1000),
        }),
      (error) => {
        expectOk(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError for too-fast submissions'
        );
        expectEqual(
          error.code,
          'too_fast',
          'normalizePublicOrderSubmission should tag too-fast submissions with the too_fast error code'
        );
        return true;
      },
      'normalizePublicOrderSubmission should throw when the form is submitted suspiciously fast'
    );
  });

  test('normalizePublicOrderSubmission should reject product tampering when the product key and sku do not match', () => {
    const scenario = findOrderScenario();

    assert.ok(scenario, 'at least one product and shipping option should be configured');

    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({
            tuote_avain: 'tampered-product',
            sku: scenario.variant.sku,
          })
        ),
      (error) => {
        expectOk(
          error instanceof PublicOrderValidationError,
          'normalizePublicOrderSubmission should throw a PublicOrderValidationError for product tampering'
        );
        expectEqual(
          error.publicMessage,
          'Tilauksen tuotetietoja ei voitu varmistaa. Päivitä sivu ja yritä uudelleen.',
          'normalizePublicOrderSubmission should return the product-verification message when the product key and sku do not match'
        );
        return true;
      },
      'normalizePublicOrderSubmission should throw when the submitted product key and sku conflict'
    );
  });

  test('normalizePublicOrderSubmission should reject temporarily unavailable configured SKUs', () => {
    const scenario = findOrderScenario();

    assert.ok(scenario, 'at least one product and shipping option should be configured');

    const unavailableSku = getRequiredProductSku(
      scenario.productKey,
      'normalizePublicOrderSubmission unavailable-SKU test needs at least one configured SKU'
    );

    withTemporaryProductAvailability(
      scenario.productKey,
      {
        unavailableSkus: [unavailableSku],
      },
      () => {
        assert.throws(
          () =>
            normalizePublicOrderSubmission(
              createValidOrderFormData({
                sku: unavailableSku,
              })
            ),
          (error) => {
            expectOk(
              error instanceof PublicOrderValidationError,
              'normalizePublicOrderSubmission should throw a PublicOrderValidationError for unavailable SKUs'
            );
            expectEqual(
              error.publicMessage,
              'Valittu pakkauskoko ei ole tällä hetkellä saatavilla. Päivitä sivu ja yritä uudelleen.',
              'normalizePublicOrderSubmission should return the unavailable-SKU message'
            );
            return true;
          },
          'normalizePublicOrderSubmission should throw when the selected SKU is unavailable'
        );
      }
    );
  });

  test('normalizePublicOrderSubmission should require an explicit invoice or Stripe choice', () => {
    const cartOverrides = {
      sku: '',
      tuote_avain: '',
      cart_items_json: JSON.stringify([{ sku: WORM_SKU, quantity: 1 }]),
      toimitus: 'nouto',
    };
    assert.throws(
      () =>
        normalizePublicOrderSubmission(
          createValidOrderFormData({ ...cartOverrides, payment_provider: '' })
        ),
      (error) => {
        expectOk(error instanceof PublicOrderValidationError);
        expectEqual(error.code, 'payment_provider_invalid');
        return true;
      }
    );

    const stripeOrder = normalizePublicOrderSubmission(
      createValidOrderFormData({ ...cartOverrides, payment_provider: 'STRIPE' })
    );
    expectEqual(stripeOrder.paymentProvider, 'STRIPE');
  });
});
