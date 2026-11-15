'use client';

import useHydrated from '@/hooks/useHydrated';
import {
  formatIsoDate,
  getShippingPauseShift,
  getTodayInBusinessTimeZone,
  getVisibleEarliestShippingDate,
} from '@/lib/commerce/shippingEstimate.mjs';
import { getVisibleShippingPause } from '@/lib/commerce/shippingPause.mjs';
import {
  formatShippingPauseDate,
  getShippingPauseText,
} from '@/lib/commerce/shippingPauseText.mjs';
import { formatDate } from '@/lib/i18n/formatters.mjs';
import { getProductMessages } from '@/lib/i18n/messages.mjs';
import { getProductAvailability, getProductPricing } from '@/lib/pricing/catalog';

export default function ProductAvailabilityNotice({
  productKey,
  className = '',
  prefix = '',
  language = 'fi',
}) {
  const availability = getProductAvailability(productKey);
  const copy = getProductMessages(language).availability;
  const product = getProductPricing(productKey);
  const hasUnavailableSkus = availability.unavailableSkus.length > 0;
  const normalHandlingWindowDays = Number(product?.schema?.handlingTime?.maxValue);
  const isHydrated = useHydrated();
  const visibleEarliestShippingDate = isHydrated
    ? getVisibleEarliestShippingDate({
        earliestShippingDate: availability.earliestShippingDate,
        normalHandlingWindowDays,
        now: getTodayInBusinessTimeZone(),
      })
    : availability.earliestShippingDate;

  const hasEarliestShippingDate = Boolean(visibleEarliestShippingDate);
  // During a shipping pause notice period, a product whose order now would ship after the pause says so, with the
  // pause as the reason instead of high demand.
  const today = isHydrated ? getTodayInBusinessTimeZone() : null;
  const visiblePause = today ? getVisibleShippingPause(formatIsoDate(today)) : null;
  const pauseShift = visiblePause
    ? getShippingPauseShift({
        productKeys: [productKey],
        availabilityDatesByProductKey: {
          [productKey]: availability.earliestShippingDate,
        },
        orderDate: today,
      })
    : null;

  if (pauseShift) {
    return (
      <p className={className}>
        {prefix ? (
          <>
            <strong>{prefix}</strong>{' '}
          </>
        ) : null}
        {hasUnavailableSkus ? `${copy.limited} ` : null}
        {getShippingPauseText(copy.pause, pauseShift.pause, language, {
          date: formatShippingPauseDate(pauseShift.date, language),
        })}
      </p>
    );
  }

  if (!hasUnavailableSkus && !hasEarliestShippingDate) {
    return null;
  }

  const formattedEarliestShippingDate = hasEarliestShippingDate
    ? formatDate(visibleEarliestShippingDate, language, 'numeric')
    : '';

  let noticeText = '';

  if (hasUnavailableSkus && hasEarliestShippingDate) {
    noticeText = copy.limitedAndDelayed;
  } else if (hasUnavailableSkus) {
    noticeText = copy.limited;
  } else {
    noticeText = copy.delayed;
  }

  return (
    <p className={className}>
      {prefix ? (
        <>
          <strong>{prefix}</strong>{' '}
        </>
      ) : null}
      {noticeText}
      {hasEarliestShippingDate ? `${formattedEarliestShippingDate}.` : null}
    </p>
  );
}
