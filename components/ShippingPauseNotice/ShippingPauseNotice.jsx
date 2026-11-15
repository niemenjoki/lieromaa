'use client';

import useHydrated from '@/hooks/useHydrated';
import {
  formatIsoDate,
  getTodayInBusinessTimeZone,
} from '@/lib/commerce/shippingEstimate.mjs';
import { getVisibleShippingPause } from '@/lib/commerce/shippingPause.mjs';
import { getShippingPauseText } from '@/lib/commerce/shippingPauseText.mjs';

import classes from './ShippingPauseNotice.module.css';

// Shows the shipping pause notice on every page from the pause's noticeFrom date until its last day. The date is read
// only after hydration, so a page built before the notice period still shows it on the right days.
export default function ShippingPauseNotice({ copy, language }) {
  const isHydrated = useHydrated();
  const pause = isHydrated
    ? getVisibleShippingPause(formatIsoDate(getTodayInBusinessTimeZone()))
    : null;

  if (!pause) {
    return null;
  }

  return (
    <aside className={classes.Notice} aria-live="polite">
      <p>{getShippingPauseText(copy, pause, language)}</p>
    </aside>
  );
}
