/* ===== Email Marketing layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer) for marketing pages, an APP shell
   (sidebar + topbar, requireAuth-guarded) for app-*.html, or a BLANK shell for
   auth pages. Chosen by <body data-shell="public|app|blank">. Exposes UI.* render
   helpers and wires global theme/lang/menu/modal/drawer/table handlers. Mirrors
   the React MarketingLayout / AppLayout / mkt components. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  // formatting shortcuts (bound to active language)
  const F = global.Format;
  const fmtNum = (v) => F.formatNumber(v, lang());
  const fmtPct = (v, d) => F.formatPercent(v, lang(), d);
  const fmtCompact = (v) => F.formatCompact(v, lang());
  const fmtCurrency = (v) => F.formatCurrency(v, lang());
  const fmtDate = (v) => F.formatDate(v, lang());
  const fmtDateTime = (v) => F.formatDateTime(v, lang());
  const fromNow = (v) => F.fromNow(v, lang());

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.theme'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  function avatar(name, size) {
    const dims = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', xl: 'h-16 w-16 text-lg' };
    const initials = (name || '?')
      .split(' ')
      .slice(0, 2)
      .map((w) => (w[0] || '').toUpperCase())
      .join('');
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white ${
      dims[size] || dims.md
    }">${initials}</span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    info: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15 dark:text-blue-light-500',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  const DOT_COLORS = {
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    brand: 'bg-brand-500',
    info: 'bg-blue-light-500',
    gray: 'bg-gray-400',
  };
  // badge(label, color, opts) — opts: { dot, icon }
  function badge(label, color, opts) {
    color = color || 'gray';
    opts = opts || {};
    const lead = opts.icon
      ? icon(opts.icon, { size: 13 })
      : opts.dot
        ? `<span class="h-1.5 w-1.5 rounded-full ${DOT_COLORS[color] || DOT_COLORS.gray}"></span>`
        : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${lead}${label}</span>`;
  }

  // ---- KPI card (ports KpiCard) ----------------------------------------
  const KPI_BG = {
    brand: 'bg-brand-50 dark:bg-brand-500/15',
    success: 'bg-success-50 dark:bg-success-500/15',
    warning: 'bg-warning-50 dark:bg-warning-500/15',
    error: 'bg-error-50 dark:bg-error-500/15',
    info: 'bg-blue-light-50 dark:bg-blue-light-500/15',
  };
  const KPI_FG = {
    brand: 'text-brand-500',
    success: 'text-success-600',
    warning: 'text-warning-600',
    error: 'text-error-500',
    info: 'text-blue-light-500',
  };
  function kpiCard(o) {
    const accent = o.accent || 'brand';
    const trend = o.trend
      ? `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
          o.trend === 'up'
            ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
            : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
        }">${icon(o.trend === 'up' ? 'arrow-up' : 'arrow-down', { size: 12, strokeWidth: 2.5 })}${o.trendValue}</span>`
      : '';
    return (
      `<div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">` +
      `<div class="flex items-start justify-between">` +
      `<div class="flex h-12 w-12 items-center justify-center rounded-xl ${KPI_BG[accent]}">${icon(o.icon, { size: 22, className: KPI_FG[accent] })}</div>` +
      trend +
      `</div>` +
      `<div class="mt-5"><span class="text-sm text-muted">${o.title}</span><h4 class="mt-1 text-2xl font-bold text-heading">${o.value}</h4>` +
      (o.hint ? `<p class="mt-1 text-xs text-muted">${o.hint}</p>` : '') +
      `</div></div>`
    );
  }

  // ---- MetricStat (ports MetricStat) -----------------------------------
  function metricStat(o) {
    const trend = o.trend
      ? `<span class="mb-1 inline-flex items-center gap-0.5 text-xs font-medium ${
          o.trend === 'up' ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'
        }">${icon(o.trend === 'up' ? 'arrow-up' : 'arrow-down', { size: 12, strokeWidth: 2.5 })}${o.trendValue}</span>`
      : '';
    return (
      `<div class="rounded-xl border border-themed p-4">` +
      `<div class="flex items-center gap-2 text-muted">${icon(o.icon, { size: 16 })}<span class="text-xs font-medium">${o.label}</span></div>` +
      `<div class="mt-2 flex items-end gap-2"><span class="text-2xl font-bold text-heading">${o.value}</span>${trend}</div>` +
      `</div>`
    );
  }

  // ---- StatusPill (ports StatusPill) -----------------------------------
  const STATUS_MAP = {
    rascunho: { color: 'gray', icon: 'file-text' },
    agendada: { color: 'warning', icon: 'clock' },
    enviada: { color: 'success', icon: 'check-circle' },
  };
  function statusPill(status) {
    const cfg = STATUS_MAP[status] || STATUS_MAP.rascunho;
    return badge(t('campaigns.statuses.' + status), cfg.color, { icon: cfg.icon });
  }

  // ---- TagChips (ports TagChips) ---------------------------------------
  function tagChips(tags, max) {
    max = max || 3;
    const shown = tags.slice(0, max);
    const extra = tags.length - shown.length;
    return (
      `<div class="flex flex-wrap items-center gap-1">` +
      shown
        .map(
          (tag) =>
            `<span class="inline-flex items-center rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${t(
              'tags.' + tag,
              tag
            )}</span>`
        )
        .join('') +
      (extra > 0 ? `<span class="text-xs text-muted">+${extra}</span>` : '') +
      `</div>`
    );
  }

  // ---- ListCard (ports ListCard) ---------------------------------------
  function listCard(list, opts) {
    opts = opts || {};
    const up = list.growth >= 0;
    const isSegment = list.kind === 'segmento';
    return (
      `<div class="surface-card group relative rounded-2xl border p-5 transition hover:shadow-theme-md">` +
      `<div class="flex items-start justify-between">` +
      `<span class="flex h-11 w-11 items-center justify-center rounded-xl text-white" style="background-color:${list.color}">${icon(isSegment ? 'filter' : 'list', { size: 20 })}</span>` +
      `<span class="rounded-full px-2 py-0.5 text-[11px] font-medium ${
        isSegment
          ? 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15 dark:text-blue-light-500'
          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
      }">${t('lists.kinds.' + list.kind)}</span>` +
      `</div>` +
      `<h3 class="mt-4 text-base font-semibold text-heading">${list.name}</h3>` +
      `<p class="mt-1 line-clamp-2 text-xs text-muted">${t(list.criteria, list.criteria)}</p>` +
      `<div class="mt-4 flex items-end justify-between border-t border-themed pt-4">` +
      `<div><p class="text-2xl font-bold text-heading">${fmtNum(list.count)}</p><p class="text-xs text-muted">${t('lists.contacts')}</p></div>` +
      `<span class="inline-flex items-center gap-1 text-xs font-medium ${up ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'}">${icon(up ? 'trending-up' : 'trending-down', { size: 14 })}${fmtPct(Math.abs(list.growth))}</span>` +
      `</div>` +
      (opts.removable
        ? `<button type="button" data-remove-list="${list.id}" class="absolute right-3 top-3 rounded-md p-1.5 text-muted opacity-0 transition hover:bg-error-50 hover:text-error-600 group-hover:opacity-100 dark:hover:bg-error-500/10" aria-label="${t('common.delete')}">${icon('trash', { size: 15 })}</button>`
        : '') +
      `</div>`
    );
  }

  // ---- AutomationStep + FlowBuilder (ports those components) -----------
  const STEP_STYLES = {
    gatilho: { icon: 'zap', ring: 'border-brand-300 dark:border-brand-500/40', bg: 'bg-brand-50 dark:bg-brand-500/15', fg: 'text-brand-600 dark:text-brand-400' },
    email: { icon: 'mail', ring: 'border-themed', bg: 'bg-blue-light-50 dark:bg-blue-light-500/15', fg: 'text-blue-light-600 dark:text-blue-light-500' },
    espera: { icon: 'clock', ring: 'border-dashed border-themed', bg: 'bg-warning-50 dark:bg-warning-500/15', fg: 'text-warning-600 dark:text-warning-500' },
    condicao: { icon: 'git-branch', ring: 'border-themed', bg: 'bg-gray-100 dark:bg-gray-800', fg: 'text-gray-600 dark:text-gray-300' },
  };
  function automationStep(step) {
    const s = STEP_STYLES[step.type] || STEP_STYLES.email;
    const title = step.title.indexOf('flow.') === 0 ? t(step.title) : step.title;
    const metrics =
      step.type === 'email' && step.openRate !== undefined
        ? `<div class="mt-2 flex gap-4 text-xs text-muted"><span class="inline-flex items-center gap-1">${icon('mail-open', { size: 13 })} ${fmtPct(step.openRate)}</span><span class="inline-flex items-center gap-1">${icon('mouse-pointer-click', { size: 13 })} ${fmtPct(step.clickRate || 0)}</span></div>`
        : '';
    return (
      `<div class="flex items-start gap-3 rounded-xl border p-4 ${s.ring} surface-card">` +
      `<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${s.bg} ${s.fg}">${icon(s.icon, { size: 20 })}</span>` +
      `<div class="min-w-0 flex-1"><div class="flex items-center gap-2"><span class="text-[11px] font-semibold uppercase tracking-wide ${s.fg}">${t('flow.types.' + step.type)}</span></div>` +
      `<p class="mt-0.5 truncate text-sm font-medium text-heading">${title}</p><p class="text-xs text-muted">${step.detail}</p>${metrics}</div>` +
      `</div>`
    );
  }
  function flowBuilder(steps) {
    const connector =
      `<div class="flex justify-center py-1.5" aria-hidden="true"><span class="flex h-7 w-7 items-center justify-center rounded-full border border-themed text-muted surface-card">${icon('arrow-down', { size: 14 })}</span></div>`;
    return (
      `<div class="mx-auto max-w-lg">` +
      steps.map((step, i) => automationStep(step) + (i < steps.length - 1 ? connector : '')).join('') +
      `</div>`
    );
  }

  // ---- EmailTemplateCard (ports EmailTemplateCard) ---------------------
  function emailTemplateCard(tpl) {
    return (
      `<div class="surface-card group overflow-hidden rounded-2xl border transition hover:shadow-theme-md">` +
      `<button type="button" data-preview-template="${tpl.id}" class="relative block h-40 w-full overflow-hidden bg-gray-50 dark:bg-gray-900" aria-label="${t('templates.preview')}">` +
      `<div class="absolute inset-x-0 top-0 h-2" style="background-color:${tpl.color}"></div>` +
      `<div class="mx-auto mt-6 w-3/4 space-y-2 rounded-lg bg-white p-3 shadow-theme-sm dark:bg-gray-dark">` +
      `<div class="h-6 w-1/2 rounded" style="background-color:${tpl.color}"></div>` +
      `<div class="h-2 w-full rounded bg-gray-200 dark:bg-gray-700"></div><div class="h-2 w-5/6 rounded bg-gray-200 dark:bg-gray-700"></div><div class="h-2 w-2/3 rounded bg-gray-200 dark:bg-gray-700"></div>` +
      `<div class="mt-1 h-5 w-1/3 rounded" style="background-color:${tpl.color}"></div></div>` +
      `<span class="absolute inset-0 flex items-center justify-center bg-gray-900/0 opacity-0 transition group-hover:bg-gray-900/40 group-hover:opacity-100"><span class="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-heading">${icon('eye', { size: 16 })} ${t('templates.preview')}</span></span>` +
      `</button>` +
      `<div class="p-4"><div class="flex items-center justify-between"><h3 class="text-sm font-semibold text-heading">${tpl.name}</h3><span class="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">${t('templates.categories.' + tpl.category)}</span></div>` +
      `<p class="mt-1 text-xs text-muted">${t('templates.uses', { count: tpl.uses })} · ${fmtDate(tpl.updatedAt)}</p>` +
      `<button type="button" data-use-template="${tpl.id}" class="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600">${icon('mail', { size: 15 })} ${t('templates.use')}</button></div>` +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="flex flex-col items-center justify-center py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // ---- filterBar (search input + extra controls) -----------------------
  // filterBar(opts) — opts: { search (bool), value, controls (html) }
  function filterBar(opts) {
    opts = opts || {};
    const searchInput =
      opts.search === false
        ? ''
        : `<div class="relative max-w-xs flex-1"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 16 })}</span><input type="search" data-filter-search value="${opts.value || ''}" placeholder="${t('common.search')}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div>`;
    return `<div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">${searchInput}<div class="flex flex-wrap gap-3">${opts.controls || ''}</div></div>`;
  }
  const selectClass =
    'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring';

  // ---- tabs (ports Tabs) -----------------------------------------------
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:text-heading'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return `<div data-tabs><div class="flex gap-6 overflow-x-auto border-b border-themed no-scrollbar">${heads}</div><div data-tab-panel class="pt-6"></div></div>`;
  }

  // ---- modal (ports ModalBase) -----------------------------------------
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-start justify-between gap-4 border-b border-themed px-6 py-4"><div><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2>${opts.subtitle ? `<p class="mt-0.5 text-sm text-muted">${opts.subtitle}</p>` : ''}</div><button type="button" data-modal-close class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.cancel')}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="max-h-[70vh] overflow-y-auto px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ---- drawer (ports Drawer) -------------------------------------------
  const DRAWER_SIZE = { md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' };
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-drawer-close></div>` +
      `<div class="absolute right-0 top-0 flex h-full w-full ${DRAWER_SIZE[opts.size] || DRAWER_SIZE.lg} flex-col surface-card border-l shadow-theme-xl">` +
      `<div class="flex items-start justify-between gap-4 border-b border-themed px-6 py-4"><div class="min-w-0" data-drawer-head><h2 class="truncate text-lg font-semibold text-heading">${opts.title || ''}</h2>${opts.subtitle ? `<p class="mt-0.5 truncate text-sm text-muted">${opts.subtitle}</p>` : ''}</div><button type="button" data-drawer-close class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.cancel')}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="flex-1 overflow-y-auto px-6 py-5" data-drawer-body>${opts.body || ''}</div>` +
      `</div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ---- pagination ------------------------------------------------------
  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2">` +
      `<button type="button" data-table-prev ${page <= 1 ? 'disabled' : ''} class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', { size: 14, className: 'rotate-180' })}${t('common.previous')}</button>` +
      `<button type="button" data-table-next ${page >= pages ? 'disabled' : ''} class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', { size: 14 })}</button>` +
      `</div></div>`
    );
  }

  // ---- dataTable (self-contained search/sort/paginate) -----------------
  // dataTable(opts) — { id, columns:[{key,header,sortable,align,render}], rows, pageSize, searchable, searchKeys }
  const TABLES = {};
  function dataTable(opts) {
    const id = opts.id;
    TABLES[id] = { ...opts, page: 1, sortKey: null, sortDir: 'asc', search: '' };
    return `<div id="${id}" data-table></div>`;
  }
  function renderTable(id) {
    const cfg = TABLES[id];
    const wrap = document.getElementById(id);
    if (!cfg || !wrap) return;
    const pageSize = cfg.pageSize || 10;
    const searchable = cfg.searchable !== false;
    const searchKeys = cfg.searchKeys || cfg.columns.filter((c) => c.key).map((c) => c.key);

    let rows = cfg.rows;
    if (searchable) rows = Query.searchRows(rows, cfg.search, searchKeys);
    rows = Query.sortRows(rows, cfg.sortKey, cfg.sortDir);
    const total = rows.length;
    const pages = Query.pageCount(total, pageSize);
    if (cfg.page > pages) cfg.page = pages;
    const view = Query.paginate(rows, cfg.page, pageSize);

    const head = cfg.columns
      .map((c) => {
        const sortable = c.sortable !== false && c.key;
        const arrow = sortable && cfg.sortKey === c.key ? icon(cfg.sortDir === 'asc' ? 'arrow-up' : 'arrow-down', { size: 12 }) : '';
        const align = c.align === 'right' ? 'text-right' : 'text-left';
        return `<th class="px-5 py-3.5 ${align} font-medium text-muted ${sortable ? 'cursor-pointer select-none' : ''}" ${sortable ? `data-sort="${c.key}"` : ''}><span class="inline-flex items-center gap-1.5">${c.header}${arrow}</span></th>`;
      })
      .join('');

    const body = view.length
      ? view
          .map(
            (row, i) =>
              `<tr class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">` +
              cfg.columns
                .map((c) => `<td class="px-5 py-3.5 text-sm text-body ${c.align === 'right' ? 'text-right' : ''}">${c.render ? c.render(row, i) : row[c.key]}</td>`)
                .join('') +
              `</tr>`
          )
          .join('')
      : `<tr><td colspan="${cfg.columns.length}" class="px-5 py-12 text-center text-sm text-muted">${t('common.noResults')}</td></tr>`;

    wrap.innerHTML =
      (searchable
        ? `<div class="mb-4"><div class="relative max-w-xs"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 16 })}</span><input type="search" data-table-search value="${cfg.search}" placeholder="${t('common.search')}" class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"/></div></div>`
        : '') +
      `<div class="surface-card overflow-hidden rounded-2xl border"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-themed bg-gray-50/50 dark:bg-gray-900/30">${head}</tr></thead><tbody>${body}</tbody></table></div>${pagination(cfg.page, pages)}</div>`;
  }
  function setTableRows(id, rows) {
    if (TABLES[id]) {
      TABLES[id].rows = rows;
      TABLES[id].page = 1;
      renderTable(id);
    }
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  const PUB_LINKS = [
    { href: 'recursos.html', key: 'nav.features' },
    { href: 'precos.html', key: 'nav.pricing' },
    { href: 'sobre.html', key: 'nav.about' },
    { href: 'contato.html', key: 'nav.contact' },
  ];

  function renderNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const links = PUB_LINKS.map((l) => {
      const active = l.href === here;
      return `<a href="${l.href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${
        active ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'
      }">${t(l.key)}</a>`;
    }).join('');
    const mobileLinks = PUB_LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l.key)}</a>`
    ).join('');
    const cta = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a><a href="registro.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.getStarted')}</a>`;
    const mobileCta = isAuth
      ? `<a href="app.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">${t('nav.login')}</a><a href="registro.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.getStarted')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon('send', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('mg-lang') +
      cta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="mg-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${mobileCta}</div></nav></div>`
    );
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    const links = [
      ['nav.features', 'recursos.html'],
      ['nav.pricing', 'precos.html'],
      ['nav.contact', 'contato.html'],
      ['nav.login', 'login.html'],
      ['marketing.footer.privacy', 'sobre.html'],
    ]
      .map((l) => `<a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a>`)
      .join('');
    const social = ['github', 'slack', 'globe']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="flex flex-col items-start justify-between gap-8 lg:flex-row">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon('send', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t('marketing.footer.tagline')}</p></div>` +
      `<div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">${links}</div>` +
      `</div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('marketing.footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    { titleKey: 'appNav.main', items: [{ href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' }] },
    {
      titleKey: 'appNav.engage',
      items: [
        { href: 'app-campanhas.html', labelKey: 'appNav.campaigns', icon: 'megaphone' },
        { href: 'app-automacoes.html', labelKey: 'appNav.automations', icon: 'workflow' },
        { href: 'app-templates.html', labelKey: 'appNav.templates', icon: 'layout-template' },
      ],
    },
    {
      titleKey: 'appNav.audience',
      items: [
        { href: 'app-contatos.html', labelKey: 'appNav.contacts', icon: 'users' },
        { href: 'app-listas.html', labelKey: 'appNav.lists', icon: 'list' },
      ],
    },
    {
      titleKey: 'appNav.analyze',
      items: [
        { href: 'app-relatorios.html', labelKey: 'appNav.reports', icon: 'bar-chart' },
        { href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' },
      ],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${
          collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`
        }<ul class="flex flex-col gap-1">${section.items
          .map(
            (item) =>
              `<li><a href="${item.href}" class="${navCls(item.href === here)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, { size: 20 })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}</a></li>`
          )
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon('send', { size: 18 })}</span>${
        collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`
      }</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.quotaLabel')}</p><p class="mt-0.5 text-sm font-semibold text-heading">68.500 / 100.000</p><div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-100 dark:bg-brand-500/20"><div class="h-full rounded-full bg-brand-500" style="width:68%"></div></div></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', { size: 20 })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'sent', name: 'Promoção Black Friday', time: 'Há 8 min', read: false },
    { id: 2, key: 'opened', name: '42%', time: 'Há 40 min', read: false },
    { id: 3, key: 'subscribed', name: '128', time: 'Há 2 horas', read: true },
  ];

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, { name: n.name })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      `<a href="app-campanhas.html" class="hidden h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${icon('plus', { size: 16 })}${t('appNav.newCampaign')}</a>` +
      langDropdown('mg-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="mg-notif"><button type="button" data-action="toggle-menu" data-menu="#mg-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="mg-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="mg-profile"><button type="button" data-action="toggle-menu" data-menu="#mg-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar((user && user.name) || '?', 'md')}${icon('chevron-down', { size: 16, className: 'text-muted' })}</button><div id="mg-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('marketing.footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="#" class="hover:text-brand-500">${t('marketing.footer.docs')}</a><a href="#" class="hover:text-brand-500">${t('marketing.footer.help')}</a><a href="#" class="hover:text-brand-500">${t('marketing.footer.changelog')}</a></div></div>`;
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (ui.cookiesAccepted && !ui.showCookieBanner) return '';
    if (!ui.showCookieBanner && ui.cookiesAccepted) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="sobre.html" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('mg-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('mg-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('mg-navbar');
    if (el) el.innerHTML = renderNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('mg-footer');
    if (el) el.innerHTML = renderFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('mg-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('mg-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('mg-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('mg-sidebar');
    const overlay = document.getElementById('mg-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-sort], [data-table-prev], [data-table-next], [data-tab], [data-modal-close], [data-drawer-close]'
    );

    // Outside-click closes dropdown menus.
    if (
      !trigger ||
      ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 &&
        trigger.getAttribute('data-action') !== 'toggle-lang')
    ) {
      closeAllMenus();
    }
    if (!trigger) return;

    // Tab switching.
    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') {
        global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      }
      return;
    }

    // Table interactions.
    if (trigger.hasAttribute('data-sort')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      const key = trigger.getAttribute('data-sort');
      if (cfg.sortKey === key) cfg.sortDir = cfg.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        cfg.sortKey = key;
        cfg.sortDir = 'asc';
      }
      renderTable(wrap.id);
      return;
    }
    if (trigger.hasAttribute('data-table-prev') || trigger.hasAttribute('data-table-next')) {
      const wrap = trigger.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.page += trigger.hasAttribute('data-table-next') ? 1 : -1;
      renderTable(wrap.id);
      return;
    }

    // Modal / drawer close.
    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('mg-mobile-menu') && document.getElementById('mg-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }
  }

  function handleInput(e) {
    const search = e.target.closest('[data-table-search]');
    if (search) {
      const wrap = search.closest('[data-table]');
      const cfg = TABLES[wrap.id];
      cfg.search = search.value;
      cfg.page = 1;
      renderTable(wrap.id);
      const input = document.querySelector(`#${wrap.id} [data-table-search]`);
      if (input) {
        input.focus();
        const v = input.value;
        input.setSelectionRange(v.length, v.length);
      }
    }
  }

  // ============================================================
  // Init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="mg-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="mg-main" class="flex-1">${inner}</main>` +
      `<footer id="mg-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="mg-cookie"></div>` +
      `<div id="mg-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="mg-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="mg-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="mg-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="mg-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="mg-cookie"></div>` +
      `<div id="mg-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="mg-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    // Guard app shell.
    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    // Re-render chrome + page on language change.
    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden), [data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    // Bootstrap page once i18n is ready (so t() resolves on first paint).
    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  // Expose helpers for pages.
  global.UI = {
    t,
    lang,
    fmtNum,
    fmtPct,
    fmtCompact,
    fmtCurrency,
    fmtDate,
    fmtDateTime,
    fromNow,
    icon,
    notify,
    avatar,
    badge,
    kpiCard,
    metricStat,
    statusPill,
    tagChips,
    listCard,
    automationStep,
    flowBuilder,
    emailTemplateCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    filterBar,
    selectClass,
    tabs,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
    pagination,
    dataTable,
    renderTable,
    setTableRows,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
