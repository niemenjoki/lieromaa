'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useCart } from '@/components/Cart/CartProvider';
import OrderEmailFallback from '@/components/OrderEmailFallback/OrderEmailFallback';
import SafeLink from '@/components/SafeLink/SafeLink';
import { trackAnalyticsEvent } from '@/lib/analytics/events';
import {
  formatIsoDate,
  getEstimatedShippingDate as getEstimatedShippingDateForProducts,
  getShippingPauseShift,
  getTodayInBusinessTimeZone,
  getVisibleEarliestShippingDate,
} from '@/lib/commerce/shippingEstimate.mjs';
import { getShippingPauseForDate } from '@/lib/commerce/shippingPause.mjs';
import { getShippingPauseText } from '@/lib/commerce/shippingPauseText.mjs';
import { normalizeDiscountCode } from '@/lib/discounts/discountCode.mjs';
import { resolveDiscountCode } from '@/lib/discounts/resolveDiscountForSku';
import { formatDate, formatDistance } from '@/lib/i18n/formatters.mjs';
import { getTransactionMessages } from '@/lib/i18n/messages.mjs';
import { getRoutePath } from '@/lib/i18n/routes.mjs';
import {
  getCartErrorMessage,
  getCartOrderQuote,
  getDefaultCartShippingOption,
} from '@/lib/orders/cartOrder';
import { createCheckoutDraft, parseCheckoutDraft } from '@/lib/orders/checkoutDraft.mjs';
import {
  createPendingStripeCheckout,
  parsePendingStripeCheckout,
} from '@/lib/orders/pendingStripeCheckout.mjs';
import { isOrderServiceUnavailable, submitOrderForm } from '@/lib/orders/submitOrderForm';
import {
  findProductKeyBySku,
  formatCurrency,
  formatPrice,
  getCartShippingOptions,
  getProductAvailability,
  getProductPricing,
} from '@/lib/pricing/catalog';

import classes from './CheckoutPage.module.css';

const PICKUP_POINT_SEARCH_ENDPOINT = '/api/pickup-points/search';
const PAYMENT_STATUS_ENDPOINT = '/api/orders/payment-status';
const STRIPE_ABANDON_ENDPOINT = '/api/orders/stripe-abandon';
const PENDING_STRIPE_STORAGE_KEY = 'lieromaa.pendingStripeCheckout.v1';
const CHECKOUT_DRAFT_STORAGE_KEY = 'lieromaa.checkoutDraft.v1';
const POSTCODE_PATTERN = /^\d{5}$/;
const LIVE_WORM_PRODUCT_KEYS = new Set(['worms', 'preparedWormBin']);

function createCartFingerprint({ items, shippingMethod, discountCode }) {
  const source = JSON.stringify({
    items: items.map(({ sku, parentSku = '', quantity = 1 }) => ({
      sku,
      parentSku,
      quantity,
    })),
    shippingMethod,
    discountCode,
  });
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `cart-${(hash >>> 0).toString(16)}`;
}

function readPendingStripeCheckout() {
  try {
    const pending = parsePendingStripeCheckout(
      localStorage.getItem(PENDING_STRIPE_STORAGE_KEY) || ''
    );
    if (!pending) localStorage.removeItem(PENDING_STRIPE_STORAGE_KEY);
    return pending;
  } catch {
    return null;
  }
}

function storePendingStripeCheckout(value) {
  try {
    const pending = createPendingStripeCheckout(value);
    localStorage.setItem(PENDING_STRIPE_STORAGE_KEY, JSON.stringify(pending));
    return pending;
  } catch {
    return null;
  }
}

function createSubmissionId() {
  return globalThis.crypto?.randomUUID?.() || `cart-${Date.now()}`;
}

async function abandonPendingStripeCheckout(reference, language) {
  if (!reference?.sessionId) return false;
  try {
    const response = await fetch(STRIPE_ABANDON_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Lieromaa-Language': language,
      },
      body: JSON.stringify({ sessionId: reference.sessionId }),
      cache: 'no-store',
    });
    return response.ok;
  } catch {
    return false;
  }
}

function clearPendingStripeCheckout() {
  try {
    localStorage.removeItem(PENDING_STRIPE_STORAGE_KEY);
  } catch {
    // A Stripe return URL can still recover the local payment status.
  }
}

function readCheckoutDraft() {
  try {
    const draft = parseCheckoutDraft(
      sessionStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY) || ''
    );
    if (!draft) sessionStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
    return draft;
  } catch {
    return null;
  }
}

function storeCheckoutDraft(value) {
  try {
    sessionStorage.setItem(CHECKOUT_DRAFT_STORAGE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function clearCheckoutDraft() {
  try {
    sessionStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
  } catch {
    // Payment status recovery can continue without the checkout draft.
  }
}

function getPickupPointTypeLabel(point, copy) {
  return point.parcelLocker
    ? copy.pickupPointTypes.parcelLocker
    : copy.pickupPointTypes.servicePoint;
}

function formatPickupPointOptionLabel(point, language, copy) {
  return [
    point.name,
    [
      getPickupPointTypeLabel(point, copy),
      formatDistance(point.distanceInMeters, language),
    ]
      .filter(Boolean)
      .join(', '),
    point.city || point.municipality,
  ]
    .filter(Boolean)
    .join(' | ');
}

function getProductKeysFromLines(lines) {
  return [
    ...new Set(
      lines
        .map((line) => line.productKey || findProductKeyBySku(line.sku))
        .filter(Boolean)
    ),
  ];
}

function getShippingScheduleKeysFromLines(lines) {
  return [
    ...new Set([
      ...getProductKeysFromLines(lines),
      ...lines.map((line) => line.shippingScheduleKey).filter(Boolean),
    ]),
  ];
}

function hasLiveWorms(lines) {
  return getShippingScheduleKeysFromLines(lines).some((key) =>
    LIVE_WORM_PRODUCT_KEYS.has(key)
  );
}

function getEstimatedShippingDate(lines) {
  const productKeys = getProductKeysFromLines(lines);
  const availabilityDatesByProductKey = Object.fromEntries(
    productKeys.map((productKey) => [
      productKey,
      getProductAvailability(productKey).earliestShippingDate,
    ])
  );

  return getEstimatedShippingDateForProducts({
    productKeys: getShippingScheduleKeysFromLines(lines),
    availabilityDatesByProductKey,
  });
}

function getAvailabilityDelaySnapshot(lines) {
  const today = getTodayInBusinessTimeZone();
  const productKeys = getProductKeysFromLines(lines);
  // A shipping pause that moves this order's shipping date is a delay too: the order system then shows the
  // moved date as the order's earliest shipping date.
  const pauseShift = getShippingPauseShift({
    productKeys: getShippingScheduleKeysFromLines(lines),
    availabilityDatesByProductKey: Object.fromEntries(
      productKeys.map((productKey) => [
        productKey,
        getProductAvailability(productKey).earliestShippingDate,
      ])
    ),
    orderDate: today,
  });

  const availabilityDelays = productKeys.map((productKey) => {
    const availability = getProductAvailability(productKey);
    const product = getProductPricing(productKey);

    return getVisibleEarliestShippingDate({
      earliestShippingDate: availability.earliestShippingDate,
      normalHandlingWindowDays: Number(product?.schema?.handlingTime?.maxValue),
      now: today,
    });
  });

  return [...availabilityDelays, pauseShift?.date].filter(Boolean).sort().at(-1) ?? '';
}

function groupCartLines(lines) {
  const addOnsByParentSku = new Map();

  for (const line of lines.filter((candidate) => candidate.isAddOn)) {
    const parentAddOns = addOnsByParentSku.get(line.parentSku) ?? [];
    parentAddOns.push(line);
    addOnsByParentSku.set(line.parentSku, parentAddOns);
  }

  return lines
    .filter((line) => !line.isAddOn)
    .map((line) => ({
      line,
      addOns: addOnsByParentSku.get(line.sku) ?? [],
    }));
}

function CartQuantityEditor({ quantity, onCommit }) {
  const [draftQuantity, setDraftQuantity] = useState(String(quantity || 1));
  const [syncedQuantity, setSyncedQuantity] = useState(quantity);
  if (!Object.is(syncedQuantity, quantity)) {
    setSyncedQuantity(quantity);
    setDraftQuantity(String(quantity || 1));
  }

  const commitQuantity = () => {
    const nextQuantity = Math.max(1, Math.floor(Number(draftQuantity) || 1));
    const committed = onCommit(nextQuantity);
    setDraftQuantity(String(committed === false ? quantity || 1 : nextQuantity));
  };

  return (
    <input
      className={classes.QuantityInput}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draftQuantity}
      onChange={(event) => {
        const nextValue = event.target.value;
        if (/^\d*$/.test(nextValue)) {
          setDraftQuantity(nextValue);
        }
      }}
      onBlur={commitQuantity}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          commitQuantity();
        }
      }}
    />
  );
}

export default function CheckoutPageClient({ language }) {
  const copy = getTransactionMessages(language).checkout;
  const formRef = useRef(null);
  const trackedCheckoutEventsRef = useRef(new Set());
  const stripeNavigationHandledRef = useRef(false);
  const { items, itemCount, isHydrated, setItemQuantity, removeItem, clearCart } =
    useCart();
  // During a shipping pause the thank-you texts say that the confirmation may be delayed.
  const activeShippingPause = isHydrated
    ? getShippingPauseForDate(formatIsoDate(getTodayInBusinessTimeZone()))
    : null;
  const shippingOptions = getCartShippingOptions(language);
  const defaultShipping = getDefaultCartShippingOption(language);
  const [step, setStep] = useState(0);
  const [shippingMethod, setShippingMethod] = useState(defaultShipping?.id ?? '');
  const [addressFields, setAddressFields] = useState({
    line1: '',
    postalCode: '',
    city: '',
  });
  const [customerFields, setCustomerFields] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [pickupPoints, setPickupPoints] = useState([]);
  const [pickupPointError, setPickupPointError] = useState('');
  const [isSearchingPickupPoints, setIsSearchingPickupPoints] = useState(false);
  const [selectedPickupPointId, setSelectedPickupPointId] = useState('');
  const [selectedPickupPoint, setSelectedPickupPoint] = useState(null);
  const [paymentProvider, setPaymentProvider] = useState('');
  const [formStartedAt, setFormStartedAt] = useState('');
  const [submissionId, setSubmissionId] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [cartFeedback, setCartFeedback] = useState('');
  const [discountCodeInput, setDiscountCodeInput] = useState('');
  const [appliedDiscountCode, setAppliedDiscountCode] = useState('');
  const [discountFeedback, setDiscountFeedback] = useState({
    message: '',
    isError: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [paymentOutcome, setPaymentOutcome] = useState({
    state: 'idle',
    orderId: '',
  });
  const [pendingStripe, setPendingStripe] = useState(null);

  useEffect(() => {
    // Reads the browser-only start time, a pending Stripe checkout from storage and the Stripe return URL once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormStartedAt(String(Date.now()));
    const storedPending = readPendingStripeCheckout();
    const returnedSessionId = new URLSearchParams(window.location.search).get(
      'session_id'
    );
    const pending =
      storedPending ||
      (/^cs_(?:test|live)_[A-Za-z0-9]+$/.test(returnedSessionId || '')
        ? {
            sessionId: returnedSessionId,
            orderId: '',
            sourceRequestId: '',
            cartFingerprint: '',
          }
        : null);
    setPendingStripe(pending);
    setSubmissionId(pending?.sourceRequestId || createSubmissionId());
  }, []);

  const analyticsItems = useMemo(
    () => items.map((item) => ({ sku: item.sku, quantity: item.quantity || 1 })),
    [items]
  );

  const trackCheckoutStep = useCallback(
    (eventName, detail = {}) => {
      const eventKey = detail.onceKey || eventName;
      if (eventKey && trackedCheckoutEventsRef.current.has(eventKey)) {
        return;
      }

      if (eventKey) {
        trackedCheckoutEventsRef.current.add(eventKey);
      }

      trackAnalyticsEvent(eventName, {
        eventTarget: 'checkout',
        eventValue: items.map((item) => item.sku).join(','),
        eventItems: analyticsItems,
        ...detail,
      });
    },
    [analyticsItems, items]
  );

  useEffect(() => {
    if (!isHydrated || !itemCount) {
      return;
    }

    trackCheckoutStep('cart_view');
  }, [isHydrated, itemCount, trackCheckoutStep]);

  const quoteResult = useMemo(() => {
    if (!items.length || !shippingMethod) {
      return {
        quote: null,
        error: '',
      };
    }

    try {
      const discount = appliedDiscountCode
        ? resolveDiscountCode({
            code: appliedDiscountCode,
            skus: items.map((item) => item?.sku),
          })
        : null;

      return {
        quote: getCartOrderQuote({
          items,
          shippingMethod,
          language,
          discount,
        }),
        discount,
        error: '',
      };
    } catch (error) {
      return {
        quote: null,
        discount: null,
        error: getCartErrorMessage(error, language),
      };
    }
  }, [appliedDiscountCode, items, language, shippingMethod]);
  const quote = quoteResult.quote;
  const discountAmount = quote?.discountAmounts.totalAmount ?? 0;
  const normalizedDiscountCodeInput = normalizeDiscountCode(discountCodeInput);
  const cartFingerprint = useMemo(
    () =>
      createCartFingerprint({
        items,
        shippingMethod,
        discountCode: normalizedDiscountCodeInput,
      }),
    [items, normalizedDiscountCodeInput, shippingMethod]
  );
  const discountNeedsApply = Boolean(
    normalizedDiscountCodeInput && normalizedDiscountCodeInput !== appliedDiscountCode
  );
  const appliedDiscountIsStale = Boolean(
    appliedDiscountCode && (!quoteResult.discount || discountAmount <= 0)
  );
  const discountSubmissionBlocked = discountNeedsApply || appliedDiscountIsStale;
  const visibleDiscountFeedback = appliedDiscountIsStale
    ? {
        message: copy.discountNotApplicable,
        isError: true,
      }
    : discountFeedback.message
      ? discountFeedback
      : discountNeedsApply
        ? {
            message: copy.discountNeedsApply,
            isError: true,
          }
        : discountFeedback;
  const selectedShippingOption =
    shippingOptions.find((option) => option.id === shippingMethod) ??
    shippingOptions[0] ??
    null;
  const fulfillmentType = selectedShippingOption?.fulfillmentType ?? 'local_pickup';
  const pickupSearchVisible = fulfillmentType === 'pickup_point';
  const deliveryAddressVisible = fulfillmentType === 'home_delivery';
  const addressVisible = pickupSearchVisible || deliveryAddressVisible;
  const addressFieldsReady =
    !addressVisible ||
    (addressFields.line1.trim() &&
      POSTCODE_PATTERN.test(addressFields.postalCode.trim()) &&
      addressFields.city.trim());
  const hasInvalidPostcode =
    addressVisible &&
    Boolean(addressFields.postalCode.trim()) &&
    !POSTCODE_PATTERN.test(addressFields.postalCode.trim());
  const customerFieldsReady =
    customerFields.name.trim() &&
    customerFields.email.trim() &&
    customerFields.phone.trim();
  const estimatedShippingDate = quote ? getEstimatedShippingDate(quote.items) : '';
  const availabilityDelaySnapshot = quote
    ? getAvailabilityDelaySnapshot(quote.items)
    : '';
  const estimatedShippingLabel =
    fulfillmentType === 'local_pickup'
      ? copy.estimatedPickupDate
      : copy.estimatedDispatchDate;
  const cartLineGroups = groupCartLines(quote?.items ?? []);
  const orderHasLiveWorms = hasLiveWorms(quote?.items ?? []);

  const applyPaymentStatus = useCallback(
    (status, pendingReference) => {
      const state =
        status.paymentStatus === 'PAID'
          ? 'paid'
          : status.paymentStatus === 'REFUNDED'
            ? 'refunded'
            : status.checkoutStatus === 'EXPIRED'
              ? 'expired'
              : 'pending';
      setPaymentOutcome({
        state,
        orderId: status.orderId || pendingReference?.orderId || '',
      });

      if (state === 'paid') {
        trackAnalyticsEvent('checkout_paid_return_viewed', {
          eventTarget: 'checkout',
          eventValue: 'paid',
        });
        if (pendingReference?.cartFingerprint === cartFingerprint) {
          clearCart();
        }
        clearCheckoutDraft();
        clearPendingStripeCheckout();
        setPendingStripe(null);
      } else if (['refunded', 'expired'].includes(state)) {
        if (state === 'expired') {
          void abandonPendingStripeCheckout(pendingReference, language);
        }
        clearCheckoutDraft();
        clearPendingStripeCheckout();
        setPendingStripe(null);
        setSubmissionId(createSubmissionId());
      }
      return state;
    },
    [cartFingerprint, clearCart, language]
  );

  const checkStripePayment = useCallback(
    async (reference, { poll = false } = {}) => {
      if (!reference?.sessionId) return;
      setPaymentOutcome({ state: 'checking', orderId: reference.orderId || '' });
      const attempts = poll ? 5 : 1;
      for (let attempt = 0; attempt < attempts; attempt += 1) {
        try {
          const params = new URLSearchParams({ session_id: reference.sessionId });
          const response = await fetch(`${PAYMENT_STATUS_ENDPOINT}?${params}`, {
            headers: { Accept: 'application/json', 'X-Lieromaa-Language': language },
            cache: 'no-store',
          });
          const status = await response.json().catch(() => null);
          if (!response.ok || !status?.ok) throw new Error('status_unavailable');
          const state = applyPaymentStatus(status, reference);
          if (state !== 'pending' || attempt === attempts - 1) return;
        } catch {
          setPaymentOutcome({
            state: 'unavailable',
            orderId: reference.orderId || '',
          });
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    },
    [applyPaymentStatus, language]
  );

  useEffect(() => {
    if (!isHydrated || !pendingStripe?.sessionId || stripeNavigationHandledRef.current) {
      return;
    }
    stripeNavigationHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const returnedSessionId = params.get('session_id');
    const isReturn = params.get('stripe') === 'return';
    const isCancel = params.get('stripe') === 'cancel';
    // Handles the return from Stripe once: the URL, the saved draft and the payment status are outside React.
    if (returnedSessionId && returnedSessionId !== pendingStripe.sessionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPaymentOutcome({ state: 'unavailable', orderId: pendingStripe.orderId || '' });
      return;
    }
    if (isCancel) {
      const cancelledReference = pendingStripe;
      const draft = readCheckoutDraft();
      const draftCartFingerprint = draft
        ? createCartFingerprint({
            items,
            shippingMethod: draft.shippingMethod,
            discountCode: normalizeDiscountCode(draft.discountCodeInput),
          })
        : '';
      const canRestoreDraft = Boolean(
        draft &&
          draft.language === language &&
          draft.cartFingerprint === draftCartFingerprint &&
          (!pendingStripe.cartFingerprint ||
            draft.cartFingerprint === pendingStripe.cartFingerprint) &&
          (!pendingStripe.sourceRequestId ||
            draft.sourceRequestId === pendingStripe.sourceRequestId)
      );

      if (canRestoreDraft) {
        setShippingMethod(draft.shippingMethod);
        setAddressFields(draft.addressFields);
        setCustomerFields(draft.customerFields);
        setSelectedPickupPoint(draft.selectedPickupPoint);
        setSelectedPickupPointId(draft.selectedPickupPoint?.id || '');
        setPickupPoints(draft.selectedPickupPoint ? [draft.selectedPickupPoint] : []);
        setPaymentProvider(draft.paymentProvider);
        setDiscountCodeInput(draft.discountCodeInput);
        setAppliedDiscountCode(draft.appliedDiscountCode);
        setDiscountFeedback({
          message: draft.appliedDiscountCode ? copy.discountApplied : '',
          isError: false,
        });
        setSubmissionId(draft.sourceRequestId);
        setFormStartedAt(draft.formStartedAt || String(Date.now()));
      } else {
        clearCheckoutDraft();
        setPaymentProvider('STRIPE');
      }

      void abandonPendingStripeCheckout(cancelledReference, language);
      clearCheckoutDraft();
      clearPendingStripeCheckout();
      setPendingStripe(null);
      setSubmissionId(createSubmissionId());
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.hash}`
      );
      setPaymentOutcome({ state: 'cancelled', orderId: '' });
      setStep(canRestoreDraft ? 4 : 3);
      return;
    }
    checkStripePayment(pendingStripe, { poll: isReturn });
  }, [
    checkStripePayment,
    copy.discountApplied,
    isHydrated,
    items,
    language,
    pendingStripe,
  ]);

  useEffect(() => {
    if (
      !isHydrated ||
      !pendingStripe ||
      !cartFingerprint ||
      pendingStripe.cartFingerprint === cartFingerprint
    ) {
      return;
    }
    if (new URLSearchParams(window.location.search).has('stripe')) return;
    // The cart changed after the Stripe checkout was opened: cancel it on the server and in storage.
    const abandonedReference = pendingStripe;
    void abandonPendingStripeCheckout(abandonedReference, language);
    clearCheckoutDraft();
    clearPendingStripeCheckout();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingStripe(null);
    setSubmissionId(createSubmissionId());
  }, [cartFingerprint, isHydrated, language, pendingStripe]);

  useEffect(() => {
    if (!pendingStripe?.expiresAt) return undefined;
    const expiresAt = new Date(pendingStripe.expiresAt).getTime();
    if (!Number.isFinite(expiresAt)) return undefined;

    const expirePendingCheckout = () => {
      const expiredReference = pendingStripe;
      void abandonPendingStripeCheckout(expiredReference, language);
      clearCheckoutDraft();
      clearPendingStripeCheckout();
      setPendingStripe(null);
      setSubmissionId(createSubmissionId());
      setPaymentOutcome({ state: 'expired', orderId: '' });
    };
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      expirePendingCheckout();
      return undefined;
    }

    const timeoutId = window.setTimeout(expirePendingCheckout, remaining);
    return () => window.clearTimeout(timeoutId);
  }, [language, pendingStripe]);

  const resetPickupPoint = () => {
    setPickupPoints([]);
    setPickupPointError('');
    setSelectedPickupPointId('');
    setSelectedPickupPoint(null);
  };

  const handleAddressFieldChange = (fieldName, value) => {
    setAddressFields((current) => ({
      ...current,
      [fieldName]: value,
    }));

    if (pickupSearchVisible) {
      resetPickupPoint();
    }
  };

  const handleShippingChange = (nextShippingMethod) => {
    setShippingMethod(nextShippingMethod);
    setSubmitError((current) => (isOrderServiceUnavailable(current) ? current : ''));
    resetPickupPoint();
    trackCheckoutStep('checkout_shipping_selected', {
      eventTarget: nextShippingMethod,
      onceKey: `checkout_shipping_selected:${nextShippingMethod}`,
    });
  };

  const handleShippingContinue = () => {
    trackCheckoutStep('cart_shipping_continue', {
      eventTarget: shippingMethod,
    });
    setStep(2);
  };

  const handleCustomerFieldChange = (fieldName, value) => {
    setCustomerFields((current) => ({
      ...current,
      [fieldName]: value,
    }));

    if (String(value || '').trim()) {
      trackCheckoutStep('checkout_contact_started');
    }
  };

  const handleCartQuantityChange = (sku, quantity, parentSku = '') => {
    const result = setItemQuantity(sku, quantity, parentSku);
    setCartFeedback(result.ok ? '' : result.message || copy.quantityUpdateFailed);
    return result.ok;
  };

  const handleRemoveItem = (sku, parentSku = '') => {
    removeItem(sku, parentSku);
    setCartFeedback('');
  };

  const handleDiscountCodeChange = (value) => {
    setDiscountCodeInput(value);
    setDiscountFeedback({ message: '', isError: false });

    if (normalizeDiscountCode(value) !== appliedDiscountCode) {
      setAppliedDiscountCode('');
    }
  };

  const clearDiscountCode = () => {
    setDiscountCodeInput('');
    setAppliedDiscountCode('');
    setDiscountFeedback({ message: '', isError: false });
    setSubmitError((current) => (isOrderServiceUnavailable(current) ? current : ''));
  };

  const applyDiscountCode = () => {
    const normalizedCode = normalizeDiscountCode(discountCodeInput);

    if (!normalizedCode) {
      setAppliedDiscountCode('');
      setDiscountFeedback({
        message: copy.discountCodeRequired,
        isError: true,
      });
      return;
    }

    const discount = resolveDiscountCode({
      code: normalizedCode,
      skus: items.map((item) => item?.sku),
    });
    if (!discount) {
      setAppliedDiscountCode('');
      setDiscountFeedback({
        message: copy.discountInvalid,
        isError: true,
      });
      return;
    }

    try {
      const discountedQuote = getCartOrderQuote({
        items,
        shippingMethod,
        language,
        discount,
      });

      if (discountedQuote.discountAmounts.totalAmount <= 0) {
        setAppliedDiscountCode('');
        setDiscountFeedback({
          message: copy.discountNotApplicable,
          isError: true,
        });
        return;
      }

      setDiscountCodeInput(normalizedCode);
      setAppliedDiscountCode(normalizedCode);
      setDiscountFeedback({
        message: copy.discountApplied,
        isError: false,
      });
      setSubmitError((current) => (isOrderServiceUnavailable(current) ? current : ''));
    } catch {
      setAppliedDiscountCode('');
      setDiscountFeedback({
        message: copy.discountCheckFailed,
        isError: true,
      });
    }
  };

  const handlePickupPointSelection = (pickupPointId) => {
    const nextPoint = pickupPoints.find((point) => point.id === pickupPointId) ?? null;

    setSelectedPickupPointId(pickupPointId);
    setSelectedPickupPoint(nextPoint);
    setPickupPointError('');
    setSubmitError((current) => (isOrderServiceUnavailable(current) ? current : ''));

    if (nextPoint) {
      trackCheckoutStep('checkout_pickup_selected', {
        eventTarget: 'pickup_point',
      });
    }
  };

  const searchPickupPoints = async () => {
    const postalCode = addressFields.postalCode.trim();
    const street = addressFields.line1.trim();
    const city = addressFields.city.trim();

    if (!street || !postalCode || !city) {
      setPickupPointError(copy.addressRequired);
      return;
    }

    if (!POSTCODE_PATTERN.test(postalCode)) {
      setPickupPointError(copy.postcodeInvalid);
      return;
    }

    setIsSearchingPickupPoints(true);
    setPickupPointError('');
    setPickupPoints([]);
    setSelectedPickupPointId('');
    setSelectedPickupPoint(null);
    trackCheckoutStep('checkout_pickup_search_started', {
      eventTarget: 'pickup_point',
    });

    try {
      const searchParams = new URLSearchParams({ postalCode });
      searchParams.set('street', street);
      searchParams.set('city', city);

      const response = await fetch(
        `${PICKUP_POINT_SEARCH_ENDPOINT}?${searchParams.toString()}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'X-Lieromaa-Language': language,
          },
          cache: 'no-store',
        }
      );
      const responseData = await response.json().catch(() => null);

      if (!response.ok || !responseData?.ok) {
        throw new Error(responseData?.message || copy.pickupSearchFailed);
      }

      const nextPickupPoints = Array.isArray(responseData.pickupPoints)
        ? responseData.pickupPoints
        : [];
      setPickupPoints(nextPickupPoints);

      if (nextPickupPoints.length === 0) {
        setPickupPointError(copy.pickupSearchEmpty);
      }
    } catch (error) {
      setPickupPointError(
        error instanceof Error ? error.message : copy.pickupSearchFailed
      );
    } finally {
      setIsSearchingPickupPoints(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (
      !formRef.current ||
      isSubmitting ||
      isSubmitted ||
      quoteResult.error ||
      discountSubmissionBlocked
    ) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    const checkoutDraft =
      paymentProvider === 'STRIPE'
        ? createCheckoutDraft({
            language,
            cartFingerprint,
            sourceRequestId: submissionId,
            formStartedAt,
            shippingMethod,
            addressFields,
            customerFields,
            selectedPickupPoint,
            paymentProvider,
            discountCodeInput,
            appliedDiscountCode,
          })
        : null;

    try {
      const result = await submitOrderForm(formRef.current, { language });
      trackAnalyticsEvent('order_submit_success', {
        eventTarget: 'checkout',
        eventValue: items.map((item) => item.sku).join(','),
        eventItems: analyticsItems,
      });
      if (result.paymentProvider === 'STRIPE') {
        storeCheckoutDraft(checkoutDraft);
        const reference = {
          sessionId: result.checkoutSessionId,
          orderId: result.orderId || '',
          sourceRequestId: submissionId,
          cartFingerprint,
          expiresAt: result.checkoutExpiresAt,
        };
        if (result.paymentStatus === 'PAID' && result.checkoutSessionId) {
          applyPaymentStatus(
            {
              orderId: result.orderId,
              paymentStatus: 'PAID',
              checkoutStatus: result.checkoutStatus || 'COMPLETE',
            },
            reference
          );
          return;
        }
        if (
          result.checkoutSessionId &&
          result.checkoutStatus === 'COMPLETE' &&
          !result.checkoutUrl
        ) {
          const storedReference = storePendingStripeCheckout(reference);
          setPendingStripe(storedReference || reference);
          await checkStripePayment(reference, { poll: true });
          return;
        }
        if (!result.checkoutUrl || !result.checkoutSessionId) {
          throw new Error(copy.stripeUnavailable);
        }
        const storedReference = storePendingStripeCheckout(reference);
        setPendingStripe(storedReference || reference);
        trackAnalyticsEvent('checkout_redirect_started', {
          eventTarget: 'stripe',
          eventValue: 'hosted_checkout',
        });
        window.location.assign(result.checkoutUrl);
        return;
      }
      clearCheckoutDraft();
      clearPendingStripeCheckout();
      setPendingStripe(null);
      clearCart();
      setIsSubmitted(true);
    } catch (error) {
      trackAnalyticsEvent('order_submit_failed', {
        eventTarget: 'checkout',
        eventValue: error instanceof Error ? 'submit_error' : 'unknown_error',
        eventItems: analyticsItems,
      });
      setSubmitError(error instanceof Error ? error : new Error(copy.submitFailed));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isHydrated) {
    return <p className={classes.HelperText}>{copy.loadingCart}</p>;
  }

  if (['paid', 'refunded'].includes(paymentOutcome.state)) {
    return (
      <div className={classes.Panel}>
        <h2>
          {paymentOutcome.state === 'paid'
            ? copy.paymentOutcomes.paidHeading
            : copy.paymentOutcomes.refundedHeading}
        </h2>
        <p>
          {paymentOutcome.state === 'paid'
            ? activeShippingPause
              ? getShippingPauseText(
                  copy.paidBodyDuringPause,
                  activeShippingPause,
                  language
                )
              : copy.paymentOutcomes.paidBody
            : copy.paymentOutcomes.refundedBody}
        </p>
        {paymentOutcome.orderId ? (
          <p className={classes.HelperText}>
            {copy.paymentOutcomes.orderNumber}: <strong>{paymentOutcome.orderId}</strong>
          </p>
        ) : null}
        <p className={classes.HelperText}>
          {copy.successCancellation}{' '}
          <SafeLink href={getRoutePath('cancelOrder', language)}>
            {copy.cancellationLink}
          </SafeLink>
          .
        </p>
        <div className={classes.Actions}>
          <SafeLink
            href={getRoutePath('gettingStarted', language)}
            className={classes.Button}
          >
            {copy.successFollowUpLabel}
          </SafeLink>
        </div>
      </div>
    );
  }

  if (!itemCount || isSubmitted) {
    const followUpHref = isSubmitted
      ? getRoutePath('gettingStarted', language)
      : getRoutePath('products', language);
    const followUpLabel = isSubmitted
      ? copy.successFollowUpLabel
      : copy.emptyFollowUpLabel;

    return (
      <div className={classes.Panel}>
        <p>
          {isSubmitted
            ? activeShippingPause
              ? getShippingPauseText(
                  copy.successMessageDuringPause,
                  activeShippingPause,
                  language
                )
              : copy.successMessage
            : copy.emptyMessage}
        </p>
        {isSubmitted ? (
          <p className={classes.HelperText}>
            {copy.successCancellation}{' '}
            <SafeLink href={getRoutePath('cancelOrder', language)}>
              {copy.cancellationLink}
            </SafeLink>
            .
          </p>
        ) : null}
        <div className={classes.Actions}>
          <SafeLink href={followUpHref} className={classes.Button}>
            {followUpLabel}
          </SafeLink>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className={classes.Form}
      onSubmit={handleSubmit}
      data-analytics-form="order"
    >
      <input type="text" name="_gotcha" style={{ display: 'none' }} />
      <input type="hidden" name="cart_items_json" value={JSON.stringify(items)} />
      <input type="hidden" name="alennuskoodi" value={normalizedDiscountCodeInput} />
      <input type="hidden" name="toimitus" value={shippingMethod} />
      <input type="hidden" name="osoite" value={addressFields.line1} />
      <input type="hidden" name="postinumero" value={addressFields.postalCode} />
      <input type="hidden" name="toimipaikka" value={addressFields.city} />
      <input type="hidden" name="nimi" value={customerFields.name} />
      <input type="hidden" name="email" value={customerFields.email} />
      <input type="hidden" name="phone" value={customerFields.phone} />
      <input type="hidden" name="lisatiedot" value={customerFields.message} />
      <input type="hidden" name="payment_provider" value={paymentProvider} />
      <input type="hidden" name="lomake_aloitettu_ms" value={formStartedAt} />
      <input type="hidden" name="submission_id" value={submissionId} />
      <input type="hidden" name="sivu_polku" value={getRoutePath('checkout', language)} />
      <input type="hidden" name="language" value={language} />
      <input type="hidden" name="country" value="FI" />
      <input
        type="hidden"
        name="availability_earliest_shipping_date"
        value={availabilityDelaySnapshot}
      />
      <input type="hidden" name="pickup_point_id" value={selectedPickupPoint?.id ?? ''} />
      <input
        type="hidden"
        name="pickup_point_name"
        value={selectedPickupPoint?.name ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_care_of"
        value={selectedPickupPoint?.careOf ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_street"
        value={selectedPickupPoint?.street ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_postal_code"
        value={selectedPickupPoint?.postalCode ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_city"
        value={selectedPickupPoint?.city ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_municipality"
        value={selectedPickupPoint?.municipality ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_specific_location"
        value={selectedPickupPoint?.specificLocation ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_parcel_locker"
        value={selectedPickupPoint ? String(selectedPickupPoint.parcelLocker) : ''}
      />
      <input
        type="hidden"
        name="pickup_point_routing_service_code"
        value={selectedPickupPoint?.routingServiceCode ?? ''}
      />
      <input
        type="hidden"
        name="pickup_point_distance_meters"
        value={
          selectedPickupPoint?.distanceInMeters != null
            ? String(selectedPickupPoint.distanceInMeters)
            : ''
        }
      />

      <div className={classes.StepNav}>
        {copy.steps.map((label, index) => (
          <span
            key={label}
            className={[classes.StepPill, index === step ? classes.StepPillActive : '']
              .filter(Boolean)
              .join(' ')}
          >
            {index + 1}. {label}
          </span>
        ))}
      </div>

      {['checking', 'pending', 'unavailable', 'cancelled', 'expired'].includes(
        paymentOutcome.state
      ) ? (
        <div className={classes.InfoBox} role="status">
          <strong>{copy.paymentOutcomes[`${paymentOutcome.state}Heading`]}</strong>
          <p>{copy.paymentOutcomes[`${paymentOutcome.state}Body`]}</p>
          {paymentOutcome.orderId ? (
            <p>
              {copy.paymentOutcomes.orderNumber}: {paymentOutcome.orderId}
            </p>
          ) : null}
          {pendingStripe?.sessionId &&
          ['pending', 'unavailable'].includes(paymentOutcome.state) ? (
            <button
              type="button"
              className={classes.SecondaryButton}
              onClick={() => checkStripePayment(pendingStripe, { poll: true })}
            >
              {copy.paymentOutcomes.refresh}
            </button>
          ) : null}
        </div>
      ) : null}

      {step === 0 ? (
        <section className={classes.Panel}>
          <h2>{copy.headings.cart}</h2>
          {quoteResult.error ? (
            <p className={`${classes.HelperText} ${classes.Alert}`}>
              {quoteResult.error}
            </p>
          ) : null}
          {cartFeedback ? (
            <p className={`${classes.HelperText} ${classes.Alert}`} role="status">
              {cartFeedback}
            </p>
          ) : null}
          <ul className={classes.LineList}>
            {cartLineGroups.map(({ line, addOns }) => (
              <li key={line.sku} className={classes.LineItem}>
                <div>
                  <div className={classes.LineTitle}>{line.label}</div>
                  <p className={classes.LineMeta}>
                    {copy.unitPrice({ price: formatPrice(line.unitPrice, language) })}
                  </p>
                  <div className={classes.LineActions}>
                    {line.isQuantityEditable ? (
                      <label className={classes.Field}>
                        <span>{copy.quantity}</span>
                        <CartQuantityEditor
                          quantity={line.packageQuantity}
                          onCommit={(quantity) =>
                            handleCartQuantityChange(line.sku, quantity, line.parentSku)
                          }
                        />
                      </label>
                    ) : (
                      <span className={classes.FixedQuantity}>{copy.fixedQuantity}</span>
                    )}
                    <button
                      type="button"
                      className={classes.DangerButton}
                      onClick={() => handleRemoveItem(line.sku, line.parentSku)}
                    >
                      {copy.remove}
                    </button>
                  </div>
                </div>
                <strong>{formatCurrency(line.itemTotal, language)}</strong>

                {addOns.length ? (
                  <div className={classes.AddOnGroup}>
                    <div className={classes.AddOnHeading}>{copy.addOns}</div>
                    <ul className={classes.AddOnList}>
                      {addOns.map((addOn) => (
                        <li
                          key={`${addOn.parentSku}:${addOn.sku}`}
                          className={classes.AddOnItem}
                        >
                          <div>
                            <div className={classes.AddOnTitle}>{addOn.label}</div>
                            <p className={classes.LineMeta}>
                              {copy.unitPrice({
                                price: formatPrice(addOn.unitPrice, language),
                              })}
                            </p>
                            <div className={classes.LineActions}>
                              {addOn.isQuantityEditable ? (
                                <label className={classes.Field}>
                                  <span>{copy.quantity}</span>
                                  <CartQuantityEditor
                                    quantity={addOn.packageQuantity}
                                    onCommit={(quantity) =>
                                      handleCartQuantityChange(
                                        addOn.sku,
                                        quantity,
                                        addOn.parentSku
                                      )
                                    }
                                  />
                                </label>
                              ) : (
                                <span className={classes.FixedQuantity}>
                                  {copy.fixedQuantity}
                                </span>
                              )}
                              <button
                                type="button"
                                className={classes.DangerButton}
                                onClick={() =>
                                  handleRemoveItem(addOn.sku, addOn.parentSku)
                                }
                              >
                                {copy.remove}
                              </button>
                            </div>
                          </div>
                          <strong>{formatCurrency(addOn.itemTotal, language)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
          <div className={classes.DiscountBox}>
            <label className={classes.Field} htmlFor="checkout-discount-code">
              <span>{copy.discountCode}</span>
              <input
                id="checkout-discount-code"
                type="text"
                value={discountCodeInput}
                onChange={(event) => handleDiscountCodeChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyDiscountCode();
                  }
                }}
                placeholder={copy.discountCodePlaceholder}
                maxLength={80}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck="false"
                aria-describedby={
                  visibleDiscountFeedback.message
                    ? 'checkout-discount-feedback'
                    : undefined
                }
                aria-invalid={visibleDiscountFeedback.isError ? 'true' : undefined}
              />
            </label>
            <div className={classes.Actions}>
              <button
                type="button"
                className={classes.SecondaryButton}
                onClick={applyDiscountCode}
              >
                {copy.applyDiscountCode}
              </button>
              {discountCodeInput || appliedDiscountCode ? (
                <button
                  type="button"
                  className={classes.DangerButton}
                  onClick={clearDiscountCode}
                >
                  {copy.removeDiscountCode}
                </button>
              ) : null}
            </div>
            {visibleDiscountFeedback.message ? (
              <p
                id="checkout-discount-feedback"
                className={[
                  classes.HelperText,
                  visibleDiscountFeedback.isError ? classes.Alert : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                role={visibleDiscountFeedback.isError ? 'alert' : 'status'}
              >
                {visibleDiscountFeedback.message}
              </p>
            ) : null}
          </div>
          {quote ? (
            <div className={classes.SummaryRows}>
              <div>
                <span>{copy.productsSubtotal}</span>
                <strong>{formatCurrency(quote.itemSubtotal, language)}</strong>
              </div>
              {discountAmount > 0 ? (
                <div>
                  <span>
                    {copy.discountSummary({
                      type: quoteResult.discount?.type ?? '',
                      value: quoteResult.discount?.value ?? 0,
                    })}
                  </span>
                  <strong>{formatCurrency(-discountAmount, language)}</strong>
                </div>
              ) : null}
            </div>
          ) : null}
          <div className={classes.Actions}>
            <button
              type="button"
              className={classes.Button}
              onClick={() => setStep(1)}
              disabled={!quote || Boolean(quoteResult.error) || discountSubmissionBlocked}
            >
              {copy.continue}
            </button>
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className={classes.Panel}>
          <h2>{copy.headings.shipping}</h2>
          {language === 'en' ? (
            <div className={classes.InfoBox}>
              <h3>{copy.deliveryNoticeHeading}</h3>
              <p>{copy.deliveryNoticeBody}</p>
            </div>
          ) : null}
          <div className={classes.ChoiceList}>
            {shippingOptions.map((option) => (
              <label key={option.id} className={classes.Choice}>
                <input
                  type="radio"
                  name="toimitus"
                  value={option.id}
                  checked={shippingMethod === option.id}
                  onChange={() => handleShippingChange(option.id)}
                />
                <span>
                  <strong>{option.label}</strong>
                  <br />
                  {option.price > 0
                    ? formatCurrency(option.price, language)
                    : copy.freePrice}
                </span>
              </label>
            ))}
          </div>
          {fulfillmentType === 'local_pickup' ? (
            <div className={classes.InfoBox}>
              <p>{copy.localPickupNote}</p>
            </div>
          ) : null}

          {addressVisible ? (
            <div className={classes.AddressGrid}>
              <label className={classes.Field}>
                <span>
                  {deliveryAddressVisible ? copy.deliveryAddress : copy.streetAddress}
                </span>
                <input
                  type="text"
                  name="osoite"
                  value={addressFields.line1}
                  onChange={(event) =>
                    handleAddressFieldChange('line1', event.target.value)
                  }
                  required={addressVisible}
                  autoComplete="street-address"
                />
              </label>
              <label className={classes.Field}>
                <span>{copy.postcode}</span>
                <input
                  type="text"
                  name="postinumero"
                  value={addressFields.postalCode}
                  onChange={(event) =>
                    handleAddressFieldChange('postalCode', event.target.value)
                  }
                  required={addressVisible}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  pattern="[0-9]{5}"
                  maxLength="5"
                />
              </label>
              <label className={classes.Field}>
                <span>{copy.city}</span>
                <input
                  type="text"
                  name="toimipaikka"
                  value={addressFields.city}
                  onChange={(event) =>
                    handleAddressFieldChange('city', event.target.value)
                  }
                  required={addressVisible}
                  autoComplete="address-level2"
                />
              </label>
              <div className={classes.Field}>
                <span>{copy.country}</span>
                {language === 'en' ? (
                  <select
                    className={classes.ReadOnlySelect}
                    aria-label={copy.country}
                    defaultValue="FI"
                    disabled
                  >
                    <option value="FI">{copy.countryValue}</option>
                  </select>
                ) : (
                  <strong>{copy.countryValue}</strong>
                )}
              </div>
            </div>
          ) : null}

          {hasInvalidPostcode ? (
            <p className={`${classes.HelperText} ${classes.Alert}`} role="alert">
              {copy.postcodeInvalid}
            </p>
          ) : null}

          {pickupSearchVisible ? (
            <>
              <div className={classes.Actions}>
                <button
                  type="button"
                  className={classes.SecondaryButton}
                  onClick={searchPickupPoints}
                  disabled={isSearchingPickupPoints}
                >
                  {isSearchingPickupPoints
                    ? copy.searchingPickupPoints
                    : copy.searchPickupPoints}
                </button>
              </div>
              {pickupPointError ? (
                <p className={classes.HelperText} role="status">
                  {pickupPointError}
                </p>
              ) : null}
              {pickupPoints.length > 0 ? (
                <label className={classes.Field}>
                  <span>{copy.selectPickupPoint}</span>
                  <select
                    name="pickup_point_selection"
                    className={classes.PickupPointSelect}
                    value={selectedPickupPointId}
                    onChange={(event) => handlePickupPointSelection(event.target.value)}
                  >
                    <option value="">{copy.pickupPointPlaceholder}</option>
                    {pickupPoints.map((point) => (
                      <option key={point.id} value={point.id}>
                        {formatPickupPointOptionLabel(point, language, copy)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </>
          ) : null}

          {estimatedShippingDate ? (
            <div className={classes.InfoBox}>
              <h3>{estimatedShippingLabel}</h3>
              <p>
                {formatDate(estimatedShippingDate, language, 'numeric')}.{' '}
                {copy.estimatedDateSuffix}
              </p>
            </div>
          ) : null}

          <div className={classes.Actions}>
            <button
              type="button"
              className={classes.SecondaryButton}
              onClick={() => setStep(0)}
            >
              {copy.back}
            </button>
            <button
              type="button"
              className={classes.Button}
              onClick={handleShippingContinue}
              disabled={!addressFieldsReady}
            >
              {copy.continue}
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className={classes.Panel}>
          <h2>{copy.headings.payment}</h2>
          <fieldset className={classes.ChoiceList}>
            <legend>{copy.paymentChoiceLegend}</legend>
            <label className={classes.Choice}>
              <input
                type="radio"
                name="payment_choice"
                value="STRIPE"
                checked={paymentProvider === 'STRIPE'}
                onChange={() => {
                  setPaymentProvider('STRIPE');
                  trackCheckoutStep('checkout_payment_selected', {
                    eventTarget: 'stripe',
                    onceKey: 'checkout_payment_selected:stripe',
                  });
                }}
              />
              <span>
                <strong>{copy.stripePaymentLabel}</strong>
                <small className={classes.ChoiceDetail}>{copy.stripePaymentDetail}</small>
              </span>
            </label>
            <label className={classes.Choice}>
              <input
                type="radio"
                name="payment_choice"
                value="INVOICE"
                checked={paymentProvider === 'INVOICE'}
                onChange={() => {
                  setPaymentProvider('INVOICE');
                  trackCheckoutStep('checkout_payment_selected', {
                    eventTarget: 'invoice',
                    onceKey: 'checkout_payment_selected:invoice',
                  });
                }}
              />
              <span>
                <strong>{copy.invoicePaymentLabel}</strong>
                <small className={classes.ChoiceDetail}>
                  {fulfillmentType === 'local_pickup'
                    ? copy.invoiceTimingLocal
                    : copy.invoiceTimingPostal}
                </small>
              </span>
            </label>
          </fieldset>
          <div className={classes.Actions}>
            <button
              type="button"
              className={classes.SecondaryButton}
              onClick={() => setStep(2)}
            >
              {copy.back}
            </button>
            <button
              type="button"
              className={classes.Button}
              onClick={() => setStep(4)}
              disabled={!paymentProvider || paymentOutcome.state === 'checking'}
            >
              {copy.continue}
            </button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className={classes.Panel}>
          <h2>{copy.headings.contact}</h2>
          <div className={classes.Fields}>
            <label className={classes.Field}>
              <span>{copy.fields.name}</span>
              <input
                type="text"
                name="nimi"
                value={customerFields.name}
                onChange={(event) =>
                  handleCustomerFieldChange('name', event.target.value)
                }
                required
                autoComplete="name"
              />
            </label>
            <label className={classes.Field}>
              <span>{copy.fields.email}</span>
              <input
                type="email"
                name="email"
                value={customerFields.email}
                onChange={(event) =>
                  handleCustomerFieldChange('email', event.target.value)
                }
                required
                autoComplete="email"
              />
            </label>
            <label className={classes.Field}>
              <span>{copy.fields.phone}</span>
              <input
                type="tel"
                name="phone"
                value={customerFields.phone}
                onChange={(event) =>
                  handleCustomerFieldChange('phone', event.target.value)
                }
                required
                autoComplete="tel"
              />
            </label>
            <label className={classes.Field}>
              <span>{copy.fields.message}</span>
              <textarea
                name="lisatiedot"
                rows="4"
                value={customerFields.message}
                onChange={(event) =>
                  handleCustomerFieldChange('message', event.target.value)
                }
              />
            </label>
          </div>
          <div className={classes.Actions}>
            <button
              type="button"
              className={classes.SecondaryButton}
              onClick={() => setStep(1)}
            >
              {copy.back}
            </button>
            <button
              type="button"
              className={classes.Button}
              onClick={() => setStep(3)}
              disabled={!customerFieldsReady}
            >
              {copy.continue}
            </button>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className={classes.Panel}>
          <h2>{copy.headings.summary}</h2>
          <ul className={classes.LineList}>
            {(quote?.items ?? []).map((line) => (
              <li key={line.sku} className={classes.LineItem}>
                <span>
                  {line.packageQuantity} x {line.label}
                </span>
                <strong>{formatCurrency(line.itemTotal, language)}</strong>
              </li>
            ))}
            {discountAmount > 0 ? (
              <li className={classes.LineItem}>
                <span>
                  {copy.discountSummary({
                    type: quoteResult.discount?.type ?? '',
                    value: quoteResult.discount?.value ?? 0,
                  })}
                </span>
                <strong>{formatCurrency(-discountAmount, language)}</strong>
              </li>
            ) : null}
            <li className={classes.LineItem}>
              <span>{quote?.shippingOption.label}</span>
              <strong>{formatCurrency(quote?.shippingPrice ?? 0, language)}</strong>
            </li>
          </ul>
          <div className={classes.SummaryTotal}>
            <span>{copy.total}</span>
            <strong>{formatCurrency(quote?.total ?? 0, language)}</strong>
          </div>
          <p className={classes.HelperText}>
            {copy.termsPrefix}{' '}
            <SafeLink href={getRoutePath('orderTerms', language)}>
              {copy.termsLink}
            </SafeLink>{' '}
            {copy.termsJoiner}{' '}
            <SafeLink href={getRoutePath('privacy', language)}>
              {copy.privacyLink}
            </SafeLink>
            .
          </p>
          {orderHasLiveWorms ? (
            <p className={classes.HelperText}>{copy.liveWormsWithdrawalNote}</p>
          ) : null}
          {isOrderServiceUnavailable(submitError) ? (
            <OrderEmailFallback
              language={language}
              items={(quote?.items ?? []).map((line) => ({
                label: line.label,
                quantity: line.packageQuantity,
              }))}
              customer={customerFields}
              address={addressVisible ? addressFields : {}}
              shippingLabel={selectedShippingOption?.label}
              pickupPoint={pickupSearchVisible ? selectedPickupPoint : null}
              paymentLabel={
                paymentProvider === 'STRIPE'
                  ? copy.stripePaymentLabel
                  : paymentProvider === 'INVOICE'
                    ? copy.invoicePaymentLabel
                    : ''
              }
              discountCode={discountCodeInput}
              total={quote?.total}
            />
          ) : submitError ? (
            <p className={`${classes.HelperText} ${classes.Alert}`} role="alert">
              {submitError.message}
            </p>
          ) : null}
          <div className={classes.Actions}>
            <button
              type="button"
              className={classes.SecondaryButton}
              onClick={() => setStep(3)}
            >
              {copy.back}
            </button>
            <button
              type="submit"
              className={
                isOrderServiceUnavailable(submitError)
                  ? classes.SecondaryButton
                  : classes.Button
              }
              disabled={
                isSubmitting || Boolean(quoteResult.error) || discountSubmissionBlocked
              }
            >
              {isSubmitting
                ? paymentProvider === 'STRIPE'
                  ? copy.redirectingToStripe
                  : copy.submitting
                : isOrderServiceUnavailable(submitError)
                  ? copy.retrySubmit
                  : paymentProvider === 'STRIPE'
                    ? copy.submitStripe
                    : copy.submitInvoice}
            </button>
          </div>
        </section>
      ) : null}
    </form>
  );
}
