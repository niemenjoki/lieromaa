import { describe, test } from 'node:test';

import {
  getEstimatedShippingDate,
  getShippingPauseShift,
} from '@/lib/commerce/shippingEstimate.mjs';
import {
  getShippingPauseForDate,
  getShippingPauses,
  getVisibleShippingPause,
  normalizeShippingPauses,
} from '@/lib/commerce/shippingPause.mjs';
import { getShippingPauseText } from '@/lib/commerce/shippingPauseText.mjs';
import { getCommonMessages, getProductMessages } from '@/lib/i18n/messages.mjs';

import { expectEqual } from '../helpers/assertions.mjs';

const pauses = normalizeShippingPauses([
  {
    id: 'christmas-2026',
    reason: 'christmas',
    noticeFrom: '2026-12-01',
    start: '2026-12-21',
    end: '2027-01-10',
  },
]);

describe('shipping pauses', () => {
  test('the configured Christmas break runs from 21.12.2026 to 10.1.2027 and shipping resumes on 11.1.2027', () => {
    const [christmas] = getShippingPauses();

    expectEqual(christmas.start, '2026-12-21', 'pause start');
    expectEqual(christmas.end, '2027-01-10', 'pause end');
    expectEqual(christmas.resumeDate, '2027-01-11', 'resume date');
    expectEqual(christmas.noticeFrom, '2026-12-01', 'notice start');
  });

  test('invalid pauses are ignored and a missing notice date falls back to the pause start', () => {
    const normalized = normalizeShippingPauses([
      { start: '2026-12-21', end: '2026-12-20' },
      { start: '2026-02-30', end: '2026-03-01' },
      { start: '2026-07-06', end: '2026-07-19' },
    ]);

    expectEqual(normalized.length, 1, 'only the valid pause is kept');
    expectEqual(normalized[0].noticeFrom, '2026-07-06', 'notice starts with the pause');
    expectEqual(normalized[0].reason, 'break', 'unknown reason uses the general text');
    expectEqual(normalizeShippingPauses(null).length, 0, 'missing source');
  });

  test('the notice is visible from the notice date until the last day of the pause', () => {
    expectEqual(getVisibleShippingPause('2026-11-30', pauses), null, 'day before notice');
    expectEqual(
      getVisibleShippingPause('2026-12-01', pauses)?.id,
      'christmas-2026',
      'notice day'
    );
    expectEqual(
      getVisibleShippingPause('2027-01-10', pauses)?.id,
      'christmas-2026',
      'last day'
    );
    expectEqual(getVisibleShippingPause('2027-01-11', pauses), null, 'shipping resumed');
  });

  test('a date belongs to the pause only between its start and end', () => {
    expectEqual(getShippingPauseForDate('2026-12-20', pauses), null, 'day before');
    expectEqual(
      getShippingPauseForDate('2026-12-21', pauses)?.id,
      'christmas-2026',
      'start'
    );
    expectEqual(
      getShippingPauseForDate('2027-01-10', pauses)?.id,
      'christmas-2026',
      'end'
    );
    expectEqual(getShippingPauseForDate('2027-01-11', pauses), null, 'resume day');
  });

  test('worm orders up to Saturday 12.12. ship before the pause, later ones on Monday 11.1.2027', () => {
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        orderDate: '2026-12-12',
        shippingPauses: pauses,
      }),
      '2026-12-14',
      'Saturday order ships on Monday before the pause'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        orderDate: '2026-12-13',
        shippingPauses: pauses,
      }),
      '2027-01-11',
      'Sunday order moves past the pause'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        orderDate: '2027-01-02',
        shippingPauses: pauses,
      }),
      '2027-01-11',
      'order during the pause ships on the resume Monday'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        orderDate: '2027-01-10',
        shippingPauses: pauses,
      }),
      '2027-01-18',
      'order on the last pause day follows the normal Sunday rule'
    );
  });

  test('other products ship on weekdays until Friday 18.12.', () => {
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['starterKit'],
        orderDate: '2026-12-17',
        shippingPauses: pauses,
      }),
      '2026-12-18',
      'Thursday order ships on Friday'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['starterKit'],
        orderDate: '2026-12-18',
        shippingPauses: pauses,
      }),
      '2027-01-11',
      'Friday order moves past the pause'
    );
  });

  test('prepared worm bins and later availability dates also move past the pause', () => {
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms', 'preparedWormBin'],
        orderDate: '2026-12-01',
        shippingPauses: pauses,
      }),
      '2027-01-11',
      'third following Monday falls on the pause'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        availabilityDatesByProductKey: { worms: '2026-12-28' },
        orderDate: '2026-12-01',
        shippingPauses: pauses,
      }),
      '2027-01-11',
      'availability date on the pause'
    );
    expectEqual(
      getEstimatedShippingDate({
        productKeys: ['worms'],
        availabilityDatesByProductKey: { worms: '2027-01-25' },
        orderDate: '2026-12-01',
        shippingPauses: pauses,
      }),
      '2027-01-25',
      'availability date after the pause is kept'
    );
  });

  test('the pause shift is reported only when the pause moved the date', () => {
    expectEqual(
      getShippingPauseShift({
        productKeys: ['worms'],
        orderDate: '2026-12-12',
        shippingPauses: pauses,
      }),
      null,
      'no shift before the pause'
    );

    const shift = getShippingPauseShift({
      productKeys: ['worms'],
      orderDate: '2026-12-13',
      shippingPauses: pauses,
    });

    expectEqual(shift?.date, '2027-01-11', 'moved date');
    expectEqual(shift?.pause.id, 'christmas-2026', 'moving pause');
  });

  test('customer texts name the Christmas break and its dates in both languages', () => {
    const [pause] = pauses;

    expectEqual(
      getShippingPauseText(getCommonMessages('fi').shippingPauseNotice, pause, 'fi'),
      'Joulutauko: tilauksia ei toimiteta 21.12.2026-10.1.2027. Voit tilata normaalisti, ja toimitukset jatkuvat 11.1.2027. Tilausvahvistuksissa voi olla viivettä tauon aikana.',
      'Finnish site notice'
    );
    expectEqual(
      getShippingPauseText(getCommonMessages('en').shippingPauseNotice, pause, 'en'),
      'Christmas break: no orders are shipped from 21 December 2026 to 10 January 2027. You can order as usual, and deliveries resume on 11 January 2027. Order confirmations may be delayed during the break.',
      'English site notice'
    );
    expectEqual(
      getShippingPauseText(getProductMessages('fi').availability.pause, pause, 'fi', {
        date: '11.1.2027',
      }),
      'Joulutauon vuoksi tilauksia ei toimiteta 21.12.2026-10.1.2027. Nyt tehtävät tilaukset toimitetaan 11.1.2027.',
      'Finnish product notice'
    );
  });
});
