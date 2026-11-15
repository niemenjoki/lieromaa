import { formatDate } from '@/lib/i18n/formatters.mjs';

// Dates in shipping pause texts: 21.12.2026 in Finnish, 21 December 2026 in English.
export function formatShippingPauseDate(value, language) {
  return formatDate(value, language, language === 'fi' ? 'numeric' : 'long');
}

// Picks the text for the pause reason, or the general break text for an unknown reason, and fills in {start}, {end}
// and {resume} with the pause dates and any extra values, such as {date} for the shipping date of an order placed now.
// The texts are plain strings so that server components can pass them to client components.
export function getShippingPauseText(textsByReason, pause, language, extraValues = {}) {
  const text = textsByReason[pause.reason] ?? textsByReason.break;
  const values = {
    start: formatShippingPauseDate(pause.start, language),
    end: formatShippingPauseDate(pause.end, language),
    resume: formatShippingPauseDate(pause.resumeDate, language),
    ...extraValues,
  };

  return text.replace(/\{(\w+)\}/g, (placeholder, name) =>
    Object.hasOwn(values, name) ? values[name] : placeholder
  );
}
