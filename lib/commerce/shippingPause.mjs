import shippingPausesSource from '../../data/operations/commerce/shippingPauses.json' with { type: 'json' };

// Shipping pauses: no orders are shipped or handed over from `start` to `end` (both included). Shipping resumes on the
// day after `end`. The site notice shows from `noticeFrom` until `end`, so it appears and disappears by itself.
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function isIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) === value;
}

function addDaysToIsoDate(value, days) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day) + days * DAY_IN_MS)
    .toISOString()
    .slice(0, 10);
}

export function normalizeShippingPauses(source) {
  if (!Array.isArray(source)) {
    return [];
  }

  return source
    .filter(
      (pause) =>
        pause &&
        isIsoDate(pause.start) &&
        isIsoDate(pause.end) &&
        pause.start <= pause.end
    )
    .map((pause) => {
      const noticeFrom =
        isIsoDate(pause.noticeFrom) && pause.noticeFrom <= pause.start
          ? pause.noticeFrom
          : pause.start;

      return Object.freeze({
        id: String(pause.id || `${pause.start}-${pause.end}`),
        reason: String(pause.reason || 'break'),
        noticeFrom,
        start: pause.start,
        end: pause.end,
        resumeDate: addDaysToIsoDate(pause.end, 1),
      });
    })
    .sort((left, right) => left.start.localeCompare(right.start));
}

const configuredShippingPauses = Object.freeze(
  normalizeShippingPauses(shippingPausesSource)
);

export function getShippingPauses() {
  return configuredShippingPauses;
}

// The pause that covers an ISO date, or null.
export function getShippingPauseForDate(isoDate, pauses = configuredShippingPauses) {
  if (!isIsoDate(isoDate)) {
    return null;
  }

  return pauses.find((pause) => pause.start <= isoDate && isoDate <= pause.end) ?? null;
}

// The pause whose notice is visible on an ISO date (from noticeFrom until the end of the pause), or null.
export function getVisibleShippingPause(isoDate, pauses = configuredShippingPauses) {
  if (!isIsoDate(isoDate)) {
    return null;
  }

  return (
    pauses.find((pause) => pause.noticeFrom <= isoDate && isoDate <= pause.end) ?? null
  );
}
