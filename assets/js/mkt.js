/* ===== Marketing store — mirrors React useMktStore. Persist key: "mg-mkt" =====
   Holds campaigns / contacts / lists / automations / templates and the
   mutating actions used across the app (create/schedule/send campaigns,
   add/import contacts, create segments, toggle/create automations). */
(function (global) {
  const STORAGE_KEY = 'mg-mkt';
  const COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#9b8afb'];
  const SAMPLE_NAMES = ['Beatriz Nunes', 'Caio Moraes', 'Diana Castro', 'Enzo Pires', 'Fernanda Rocha', 'Gustavo Dias'];

  let seq = 1000;
  const nextId = () => ++seq;

  // Deep clone the seed data so resets / persistence don't mutate Data.*
  function seed() {
    return {
      campaigns: Data.CAMPAIGNS.map((c) => ({ ...c })),
      contacts: Data.CONTACTS.map((c) => ({ ...c, tags: [...c.tags], lists: [...c.lists] })),
      lists: Data.LISTS.map((l) => ({ ...l })),
      automations: Data.AUTOMATIONS.map((a) => ({ ...a, steps: a.steps.map((s) => ({ ...s })) })),
      templates: Data.TEMPLATES.map((t) => ({ ...t })),
    };
  }

  let state = seed();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          campaigns: Array.isArray(p.campaigns) ? p.campaigns : state.campaigns,
          contacts: Array.isArray(p.contacts) ? p.contacts : state.contacts,
          lists: Array.isArray(p.lists) ? p.lists : state.lists,
          automations: Array.isArray(p.automations) ? p.automations : state.automations,
          templates: Array.isArray(p.templates) ? p.templates : state.templates,
        };
        // keep id sequence ahead of any persisted ids
        const maxId = Math.max(
          seq,
          ...state.campaigns.map((c) => c.id),
          ...state.contacts.map((c) => c.id),
          ...state.lists.map((l) => l.id),
          ...state.automations.map((a) => a.id)
        );
        seq = Math.max(seq, maxId);
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function set(patch) {
    state = { ...state, ...patch };
    persist();
    listeners.forEach((cb) => cb(state));
  }

  function get() {
    return state;
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  // ---- Campaigns --------------------------------------------------------
  function createCampaign(draft) {
    const id = nextId();
    const list = state.lists.find((l) => l.id === Number(draft.listId));
    const scheduled = (draft.scheduledAt || '').trim() !== '';
    const campaign = {
      id,
      name: draft.name,
      subject: draft.subject,
      sender: draft.sender,
      listId: Number(draft.listId),
      status: scheduled ? 'agendada' : 'rascunho',
      scheduledAt: scheduled ? new Date(draft.scheduledAt).toISOString() : null,
      sentAt: null,
      body: draft.body,
      recipients: list ? list.count : 0,
      sent: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0,
      createdAt: new Date().toISOString(),
    };
    set({ campaigns: [campaign, ...state.campaigns] });
    return campaign;
  }

  function scheduleCampaign(id, scheduledAt) {
    set({
      campaigns: state.campaigns.map((c) =>
        c.id === id ? { ...c, status: 'agendada', scheduledAt: new Date(scheduledAt).toISOString() } : c
      ),
    });
  }

  function sendCampaign(id) {
    set({
      campaigns: state.campaigns.map((c) => {
        if (c.id !== id) return c;
        const sent = c.recipients;
        return {
          ...c,
          status: 'enviada',
          sentAt: new Date().toISOString(),
          scheduledAt: c.scheduledAt || new Date().toISOString(),
          sent,
          opened: Math.round(sent * 0.34),
          clicked: Math.round(sent * 0.07),
          unsubscribed: Math.round(sent * 0.003),
          bounced: 0,
        };
      }),
    });
  }

  function removeCampaign(id) {
    set({ campaigns: state.campaigns.filter((c) => c.id !== id) });
  }

  // ---- Contacts ---------------------------------------------------------
  function addContact(c) {
    const id = nextId();
    const contact = {
      id,
      name: c.name,
      email: c.email,
      status: c.status || 'ativo',
      tags: c.tags || ['newsletter'],
      lists: c.lists || [1],
      engagement: c.engagement != null ? c.engagement : 50,
      received: 0, opens: 0, clicks: 0,
      location: c.location || 'São Paulo',
      subscribedAt: new Date().toISOString(),
    };
    set({ contacts: [contact, ...state.contacts] });
    return contact;
  }

  function importContacts(count) {
    count = count || 6;
    const created = [];
    for (let i = 0; i < count; i++) {
      const id = nextId();
      const name = SAMPLE_NAMES[i % SAMPLE_NAMES.length];
      const slug = name.toLowerCase().replace(/\s+/g, '.').normalize('NFD').replace(/[̀-ͯ]/g, '');
      created.push({
        id, name, email: `${slug}.${id}@email.com`, status: 'ativo',
        tags: ['newsletter'], lists: [1], engagement: 50, received: 0, opens: 0, clicks: 0,
        location: 'São Paulo', subscribedAt: new Date().toISOString(),
      });
    }
    set({ contacts: [...created, ...state.contacts] });
    return created.length;
  }

  function removeContact(id) {
    set({ contacts: state.contacts.filter((c) => c.id !== id) });
  }

  // ---- Lists / Segments -------------------------------------------------
  function createSegment(name, criteria) {
    const id = nextId();
    const seg = {
      id, name, kind: 'segmento', count: Math.round(500 + Math.random() * 4000),
      criteria, growth: 0, color: COLORS[state.lists.length % COLORS.length],
      createdAt: new Date().toISOString(),
    };
    set({ lists: [seg, ...state.lists] });
    return seg;
  }

  function removeList(id) {
    set({ lists: state.lists.filter((l) => l.id !== id) });
  }

  // ---- Automations ------------------------------------------------------
  function toggleAutomation(id) {
    set({
      automations: state.automations.map((a) =>
        a.id === id
          ? { ...a, status: a.status === 'ativo' ? 'pausado' : 'ativo', active: a.status === 'ativo' ? 0 : a.active }
          : a
      ),
    });
  }

  function createAutomation(name, trigger) {
    const id = nextId();
    const steps = [
      { id: 's1', type: 'gatilho', title: `flow.trigger.${trigger}`, detail: '—' },
      { id: 's2', type: 'email', title: 'Novo email', detail: 'Imediato', openRate: 0, clickRate: 0 },
    ];
    const automation = {
      id, name, trigger, status: 'pausado', steps,
      active: 0, completed: 0, conversionRate: 0, createdAt: new Date().toISOString(),
    };
    set({ automations: [automation, ...state.automations] });
    return automation;
  }

  function reset() {
    state = seed();
    persist();
    listeners.forEach((cb) => cb(state));
  }

  load();

  global.Mkt = {
    get,
    subscribe,
    getCampaigns: () => state.campaigns,
    getContacts: () => state.contacts,
    getLists: () => state.lists,
    getAutomations: () => state.automations,
    getTemplates: () => state.templates,
    createCampaign,
    scheduleCampaign,
    sendCampaign,
    removeCampaign,
    addContact,
    importContacts,
    removeContact,
    createSegment,
    removeList,
    toggleAutomation,
    createAutomation,
    reset,
  };
})(window);
