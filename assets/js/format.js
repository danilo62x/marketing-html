/* ===== Format helpers — ports React lib/format.ts =====
   Locale-aware number / percent / date formatting (pt-BR / en / es). */
(function (global) {
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function cfgFor(lang) {
    return LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
  }

  function formatNumber(value, lang) {
    return new Intl.NumberFormat(cfgFor(lang).locale, { maximumFractionDigits: 0 }).format(value);
  }

  function formatPercent(value, lang, digits) {
    digits = digits == null ? 1 : digits;
    return (
      new Intl.NumberFormat(cfgFor(lang).locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: digits,
      }).format(value) + '%'
    );
  }

  function formatCompact(value, lang) {
    return new Intl.NumberFormat(cfgFor(lang).locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  function formatCurrency(value, lang) {
    return new Intl.NumberFormat(cfgFor(lang).locale, {
      style: 'currency',
      currency: cfgFor(lang).currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  }

  function formatDate(iso, lang) {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(cfgFor(lang).locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  function formatDateTime(iso, lang) {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(cfgFor(lang).locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  }

  function fromNow(iso, lang) {
    const rtf = new Intl.RelativeTimeFormat(cfgFor(lang).locale, { numeric: 'auto' });
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    const days = Math.round(hours / 24);
    return rtf.format(-days, 'day');
  }

  global.Format = {
    formatNumber,
    formatPercent,
    formatCompact,
    formatCurrency,
    formatDate,
    formatDateTime,
    fromNow,
  };
})(window);
