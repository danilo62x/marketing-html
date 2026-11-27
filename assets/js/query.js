/* ===== Query helpers — ports React src/data/query.ts =====
   Filters + derived metrics for campaigns / contacts + table pagination. */
(function (global) {
  // ---- Campaigns --------------------------------------------------------
  function filterCampaigns(list, f) {
    f = f || {};
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter((c) => c.name.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q));
    }
    if (f.status) out = out.filter((c) => c.status === f.status);
    if (f.listId) out = out.filter((c) => c.listId === f.listId);
    return out;
  }

  function openRate(c) {
    return c.sent === 0 ? 0 : (c.opened / c.sent) * 100;
  }
  function clickRate(c) {
    return c.sent === 0 ? 0 : (c.clicked / c.sent) * 100;
  }
  function conversionRate(c) {
    return c.opened === 0 ? 0 : (c.clicked / c.opened) * 100;
  }

  // ---- Contacts ---------------------------------------------------------
  function filterContacts(list, f) {
    f = f || {};
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }
    if (f.status) out = out.filter((c) => c.status === f.status);
    if (f.tag) out = out.filter((c) => c.tags.includes(f.tag));
    if (f.listId) out = out.filter((c) => c.lists.includes(f.listId));
    return out;
  }

  function contactsByStatus(contacts) {
    return {
      ativo: contacts.filter((c) => c.status === 'ativo').length,
      inativo: contacts.filter((c) => c.status === 'inativo').length,
      descadastrado: contacts.filter((c) => c.status === 'descadastrado').length,
    };
  }

  // ---- Derived dashboard metrics ---------------------------------------
  function computeMetrics(campaigns, contacts) {
    const sent = campaigns.filter((c) => c.status === 'enviada');
    const totalSent = sent.reduce((s, c) => s + c.sent, 0);
    const totalOpened = sent.reduce((s, c) => s + c.opened, 0);
    const totalClicked = sent.reduce((s, c) => s + c.clicked, 0);
    const G = Data.LIST_GROWTH;
    const added = G.added.reduce((s, n) => s + n, 0);
    const removed = G.removed.reduce((s, n) => s + n, 0);
    return {
      subscribers: contacts.filter((c) => c.status !== 'descadastrado').length,
      avgOpenRate: totalSent === 0 ? 0 : (totalOpened / totalSent) * 100,
      avgClickRate: totalSent === 0 ? 0 : (totalClicked / totalSent) * 100,
      campaignsSent: sent.length,
      listGrowth: added - removed,
    };
  }

  function campaignPerformance(campaigns, limit) {
    limit = limit || 6;
    return campaigns
      .filter((c) => c.status === 'enviada')
      .sort((a, b) => +new Date(b.sentAt) - +new Date(a.sentAt))
      .slice(0, limit)
      .map((c) => ({
        name: c.name,
        openRate: Math.round(openRate(c) * 10) / 10,
        clickRate: Math.round(clickRate(c) * 10) / 10,
      }));
  }

  function recentCampaigns(campaigns, limit) {
    limit = limit || 5;
    return [...campaigns].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, limit);
  }

  // ---- Generic table helpers (search / sort / paginate) ----------------
  function getValue(row, key) {
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  }
  function searchRows(list, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) =>
      keys.some((k) => {
        const v = getValue(row, k);
        return v != null && String(v).toLowerCase().includes(q);
      })
    );
  }
  function sortRows(list, key, dir) {
    if (!key) return list;
    const out = [...list];
    out.sort((a, b) => {
      const av = getValue(a, key);
      const bv = getValue(b, key);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return dir === 'desc' ? bv - av : av - bv;
      const cmp = String(av).localeCompare(String(bv));
      return dir === 'desc' ? -cmp : cmp;
    });
    return out;
  }
  function paginate(list, page, perPage) {
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  }
  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  global.Query = {
    filterCampaigns,
    openRate,
    clickRate,
    conversionRate,
    filterContacts,
    contactsByStatus,
    computeMetrics,
    campaignPerformance,
    recentCampaigns,
    searchRows,
    sortRows,
    paginate,
    pageCount,
  };
})(window);
