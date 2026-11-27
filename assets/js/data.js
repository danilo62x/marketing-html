/* ===== Mock data — ports React src/data/mock.ts =====
   Deterministic dataset: 24 campaigns, 80 contacts, 8 lists/segments,
   8 automations, 10 templates + dashboard time series. i18n keys render
   translated copy; raw values (names, emails, numbers, dates) live here. */
(function (global) {
  const DEMO_SENDER = 'Growth <growth@empresa.com>';

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString();
  }
  function isoDaysAhead(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(9, 0, 0, 0);
    return d.toISOString();
  }

  // ---- Lists & Segments -------------------------------------------------
  const LISTS = [
    { id: 1, name: 'Newsletter Geral', kind: 'lista', count: 18420, criteria: 'criteria.newsletter', growth: 4.2, color: '#465fff', createdAt: '2024-01-08' },
    { id: 2, name: 'Clientes Ativos', kind: 'lista', count: 6240, criteria: 'criteria.customers', growth: 2.1, color: '#12b76a', createdAt: '2024-02-14' },
    { id: 3, name: 'Trial / Avaliação', kind: 'lista', count: 2870, criteria: 'criteria.trial', growth: 8.7, color: '#f79009', createdAt: '2024-03-02' },
    { id: 4, name: 'Leads Frios', kind: 'segmento', count: 4310, criteria: 'criteria.cold', growth: -1.4, color: '#667085', createdAt: '2024-03-21' },
    { id: 5, name: 'Engajados (30d)', kind: 'segmento', count: 5120, criteria: 'criteria.engaged', growth: 6.5, color: '#0ba5ec', createdAt: '2024-04-05' },
    { id: 6, name: 'Carrinho Abandonado', kind: 'segmento', count: 980, criteria: 'criteria.cart', growth: 3.3, color: '#f04438', createdAt: '2024-04-19' },
    { id: 7, name: 'VIP / Alto Valor', kind: 'segmento', count: 640, criteria: 'criteria.vip', growth: 1.8, color: '#7592ff', createdAt: '2024-05-10' },
    { id: 8, name: 'Webinar Maio', kind: 'lista', count: 1530, criteria: 'criteria.webinar', growth: 12.4, color: '#9b8afb', createdAt: '2024-05-22' },
  ];

  function getList(id) {
    return LISTS.find((l) => l.id === id);
  }

  // ---- Campaigns --------------------------------------------------------
  const CAMPAIGN_NAMES = [
    'Newsletter Semanal #18', 'Lançamento Produto X', 'Promoção Black Friday', 'Boas-vindas Trial',
    'Reativação Inativos', 'Convite Webinar', 'Pesquisa de Satisfação', 'Novidades do Mês',
    'Oferta Relâmpago 24h', 'Carrinho Esquecido', 'Atualização de Recursos', 'Dicas de Uso',
    'Cupom Aniversário', 'Resumo Trimestral', 'Caso de Sucesso: Acme', 'Convite Beta',
    'Recomendações Personalizadas', 'Renovação de Plano', 'Feedback do Produto', 'Tendências 2026',
    'Onboarding Dia 3', 'Reengajamento VIP', 'Anúncio de Integração', 'Newsletter Semanal #19',
  ];

  const SUBJECTS = [
    'As novidades da semana chegaram 📬', 'Conheça o que acabamos de lançar', 'Até 60% OFF só hoje 🔥',
    'Bem-vindo! Vamos começar?', 'Sentimos sua falta 👋', 'Vaga garantida no webinar de quinta',
    'Sua opinião vale muito pra gente', 'O melhor do mês em 3 minutos', 'Corre: oferta expira em 24h ⏰',
    'Você esqueceu algo no carrinho 🛒', 'Novos recursos já disponíveis', '5 dicas para extrair mais valor',
    'Um presente de aniversário 🎁', 'Seu trimestre em números', 'Como a Acme cresceu 3x',
    'Acesso antecipado ao beta', 'Selecionamos isto pra você', 'Sua renovação está chegando',
    'Conta pra gente: como foi?', 'O que esperar de 2026', 'Dia 3: configure sua conta',
    'Um agrado exclusivo VIP ⭐', 'Agora integramos com o Slack', 'As novidades da semana chegaram 📬',
  ];

  function buildCampaigns() {
    const out = [];
    // Distribution: 13 enviada, 5 agendada, 6 rascunho = 24
    const statuses = [];
    for (let k = 0; k < 13; k++) statuses.push('enviada');
    for (let k = 0; k < 5; k++) statuses.push('agendada');
    for (let k = 0; k < 6; k++) statuses.push('rascunho');
    const listIds = [1, 2, 3, 5, 7, 8];
    for (let i = 0; i < 24; i++) {
      const status = statuses[i];
      const id = i + 1;
      const listId = listIds[i % listIds.length];
      const list = getList(listId);
      const recipients = list.count;
      const body =
        `Olá {{nome}},\n\n${SUBJECTS[i]}\n\nEste é um conteúdo de exemplo do template de email. ` +
        `Personalize com seu próprio HTML, imagens e botões de chamada para ação.\n\nAbraços,\nEquipe Growth`;

      if (status === 'enviada') {
        const sent = Math.round(recipients * (0.94 + (i % 5) * 0.01));
        const openRate = 0.28 + ((i * 7) % 22) / 100;
        const opened = Math.round(sent * openRate);
        const clickRate = 0.04 + ((i * 3) % 10) / 100;
        const clicked = Math.round(sent * clickRate);
        const daysAgo = 2 + i * 2;
        const sentAt = isoDaysAgo(daysAgo);
        out.push({
          id, name: CAMPAIGN_NAMES[i], subject: SUBJECTS[i], sender: DEMO_SENDER, listId,
          status, scheduledAt: sentAt, sentAt, body, recipients, sent, opened, clicked,
          unsubscribed: Math.round(sent * 0.003), bounced: recipients - sent,
          createdAt: isoDaysAgo(daysAgo + 1),
        });
      } else if (status === 'agendada') {
        const daysAhead = 1 + (i % 5) * 2;
        out.push({
          id, name: CAMPAIGN_NAMES[i], subject: SUBJECTS[i], sender: DEMO_SENDER, listId,
          status, scheduledAt: isoDaysAhead(daysAhead), sentAt: null, body,
          recipients, sent: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0,
          createdAt: isoDaysAgo(i % 4),
        });
      } else {
        out.push({
          id, name: CAMPAIGN_NAMES[i], subject: SUBJECTS[i], sender: DEMO_SENDER, listId,
          status, scheduledAt: null, sentAt: null, body,
          recipients, sent: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0,
          createdAt: isoDaysAgo(i % 6),
        });
      }
    }
    return out;
  }

  const CAMPAIGNS = buildCampaigns();

  // ---- Contacts ---------------------------------------------------------
  const FIRST = [
    'Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João',
    'Karen', 'Lucas', 'Mariana', 'Nelson', 'Olívia', 'Paulo', 'Queila', 'Rafael', 'Sofia', 'Thiago',
  ];
  const LAST = [
    'Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Costa', 'Almeida', 'Ferreira', 'Rodrigues',
    'Martins', 'Araújo', 'Barbosa', 'Ribeiro', 'Carvalho', 'Gomes',
  ];
  const CITIES = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Porto Alegre', 'Recife', 'Salvador', 'Brasília'];
  const ALL_TAGS = ['newsletter', 'cliente', 'trial', 'vip', 'evento', 'beta', 'descontos'];

  function buildContacts() {
    const out = [];
    for (let i = 0; i < 80; i++) {
      const first = FIRST[i % FIRST.length];
      const last = LAST[(i * 3) % LAST.length];
      const name = `${first} ${last}`;
      const slug = `${first}.${last}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const r = i % 10;
      const status = r < 7 ? 'ativo' : r < 9 ? 'inativo' : 'descadastrado';
      const tags = ['newsletter'];
      if (i % 3 === 0) tags.push('cliente');
      if (i % 4 === 0) tags.push('trial');
      if (i % 11 === 0) tags.push('vip');
      if (i % 5 === 0) tags.push('evento');
      if (i % 7 === 0) tags.push('beta');
      const lists = [1];
      if (i % 3 === 0) lists.push(2);
      if (i % 4 === 0) lists.push(3);
      if (i % 11 === 0) lists.push(7);
      if (i % 5 === 0) lists.push(8);
      const engagement = status === 'descadastrado' ? i % 15 : status === 'inativo' ? 10 + (i % 25) : 45 + ((i * 7) % 55);
      const received = 8 + (i % 30);
      const opens = Math.round(received * (engagement / 100) * 0.9);
      const clicks = Math.round(opens * 0.35);
      out.push({
        id: i + 1, name, email: `${slug}${i}@email.com`, status, tags, lists,
        engagement, received, opens, clicks,
        location: CITIES[i % CITIES.length], subscribedAt: isoDaysAgo(10 + i * 4),
      });
    }
    return out;
  }

  const CONTACTS = buildContacts();

  // ---- Automations / Flows ---------------------------------------------
  const AUTOMATIONS = [
    {
      id: 1, name: 'Boas-vindas (3 emails)', trigger: 'inscricao', status: 'ativo',
      active: 312, completed: 4820, conversionRate: 34.2, createdAt: '2024-02-01',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.inscricao', detail: 'Newsletter Geral' },
        { id: 's2', type: 'email', title: 'Bem-vindo à bordo 👋', detail: 'Imediato', openRate: 62.4, clickRate: 18.1 },
        { id: 's3', type: 'espera', title: 'flow.wait', detail: '2 dias' },
        { id: 's4', type: 'email', title: 'Comece por aqui', detail: 'Dia 2', openRate: 48.9, clickRate: 12.7 },
        { id: 's5', type: 'espera', title: 'flow.wait', detail: '3 dias' },
        { id: 's6', type: 'email', title: 'Dicas para extrair valor', detail: 'Dia 5', openRate: 41.2, clickRate: 9.8 },
      ],
    },
    {
      id: 2, name: 'Carrinho abandonado', trigger: 'tag', status: 'ativo',
      active: 88, completed: 1240, conversionRate: 21.7, createdAt: '2024-03-12',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.tag', detail: 'carrinho_abandonado' },
        { id: 's2', type: 'espera', title: 'flow.wait', detail: '1 hora' },
        { id: 's3', type: 'email', title: 'Você esqueceu algo 🛒', detail: 'Lembrete', openRate: 54.3, clickRate: 22.5 },
        { id: 's4', type: 'condicao', title: 'flow.condition.opened', detail: 'Abriu o email?' },
        { id: 's5', type: 'email', title: 'Cupom de 10% pra finalizar', detail: 'Não abriu', openRate: 38.1, clickRate: 15.9 },
      ],
    },
    {
      id: 3, name: 'Reativação de inativos', trigger: 'data', status: 'pausado',
      active: 0, completed: 2110, conversionRate: 12.4, createdAt: '2024-01-20',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.data', detail: '60 dias sem abrir' },
        { id: 's2', type: 'email', title: 'Sentimos sua falta 👋', detail: 'Reengajamento', openRate: 28.7, clickRate: 6.2 },
        { id: 's3', type: 'espera', title: 'flow.wait', detail: '5 dias' },
        { id: 's4', type: 'condicao', title: 'flow.condition.clicked', detail: 'Clicou?' },
        { id: 's5', type: 'email', title: 'Última chance: oferta especial', detail: 'Não clicou', openRate: 19.4, clickRate: 4.1 },
      ],
    },
    {
      id: 4, name: 'Pós-compra / Upsell', trigger: 'tag', status: 'ativo',
      active: 145, completed: 3340, conversionRate: 28.9, createdAt: '2024-02-28',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.tag', detail: 'compra_realizada' },
        { id: 's2', type: 'espera', title: 'flow.wait', detail: '7 dias' },
        { id: 's3', type: 'email', title: 'Aproveite mais com o plano Pro', detail: 'Upsell', openRate: 44.8, clickRate: 13.3 },
      ],
    },
    {
      id: 5, name: 'Aniversário do contato', trigger: 'data', status: 'ativo',
      active: 24, completed: 980, conversionRate: 41.0, createdAt: '2024-04-02',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.data', detail: 'Data de aniversário' },
        { id: 's2', type: 'email', title: 'Um presente pra você 🎁', detail: 'Cupom 15%', openRate: 58.2, clickRate: 26.4 },
      ],
    },
    {
      id: 6, name: 'Nutrição de leads (trial)', trigger: 'inscricao', status: 'ativo',
      active: 420, completed: 5670, conversionRate: 18.6, createdAt: '2024-03-05',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.inscricao', detail: 'Trial / Avaliação' },
        { id: 's2', type: 'email', title: 'Configure em 5 minutos', detail: 'Dia 1', openRate: 51.0, clickRate: 17.2 },
        { id: 's3', type: 'espera', title: 'flow.wait', detail: '3 dias' },
        { id: 's4', type: 'condicao', title: 'flow.condition.opened', detail: 'Ativou a conta?' },
        { id: 's5', type: 'email', title: 'Precisa de ajuda?', detail: 'Não ativou', openRate: 33.5, clickRate: 8.9 },
        { id: 's6', type: 'espera', title: 'flow.wait', detail: '4 dias' },
        { id: 's7', type: 'email', title: 'Seu trial termina em breve', detail: 'Dia 8', openRate: 39.7, clickRate: 11.4 },
      ],
    },
    {
      id: 7, name: 'Reengajamento VIP', trigger: 'clique', status: 'pausado',
      active: 0, completed: 410, conversionRate: 33.1, createdAt: '2024-04-22',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.clique', detail: 'Clicou em "VIP"' },
        { id: 's2', type: 'email', title: 'Acesso antecipado pra você ⭐', detail: 'Exclusivo', openRate: 67.3, clickRate: 31.8 },
      ],
    },
    {
      id: 8, name: 'Confirmação de webinar', trigger: 'inscricao', status: 'ativo',
      active: 67, completed: 1530, conversionRate: 52.4, createdAt: '2024-05-18',
      steps: [
        { id: 's1', type: 'gatilho', title: 'flow.trigger.inscricao', detail: 'Webinar Maio' },
        { id: 's2', type: 'email', title: 'Inscrição confirmada ✅', detail: 'Imediato', openRate: 71.5, clickRate: 24.0 },
        { id: 's3', type: 'espera', title: 'flow.wait', detail: '1 dia antes' },
        { id: 's4', type: 'email', title: 'É amanhã! Salve o link', detail: 'Lembrete', openRate: 63.8, clickRate: 38.2 },
      ],
    },
  ];

  // ---- Email templates --------------------------------------------------
  const TEMPLATES = [
    { id: 1, name: 'Newsletter Clássica', category: 'newsletter', color: '#465fff', uses: 142, updatedAt: '2024-05-10' },
    { id: 2, name: 'Promoção Destaque', category: 'promocao', color: '#f04438', uses: 98, updatedAt: '2024-05-02' },
    { id: 3, name: 'Boas-vindas Minimalista', category: 'boasvindas', color: '#12b76a', uses: 210, updatedAt: '2024-04-28' },
    { id: 4, name: 'Recibo / Transacional', category: 'transacional', color: '#667085', uses: 56, updatedAt: '2024-04-15' },
    { id: 5, name: 'Convite de Evento', category: 'evento', color: '#7592ff', uses: 73, updatedAt: '2024-05-20' },
    { id: 6, name: 'Black Friday', category: 'promocao', color: '#101828', uses: 64, updatedAt: '2023-11-20' },
    { id: 7, name: 'Digest Semanal', category: 'newsletter', color: '#0ba5ec', uses: 121, updatedAt: '2024-05-12' },
    { id: 8, name: 'Onboarding em 3 passos', category: 'boasvindas', color: '#f79009', uses: 167, updatedAt: '2024-04-30' },
    { id: 9, name: 'Webinar ao Vivo', category: 'evento', color: '#9b8afb', uses: 41, updatedAt: '2024-05-22' },
    { id: 10, name: 'Confirmação de Pedido', category: 'transacional', color: '#039855', uses: 88, updatedAt: '2024-03-18' },
  ];

  // ---- Dashboard time series -------------------------------------------
  const SENDS_SERIES = {
    categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    sends: [42000, 48500, 51200, 58900, 64300, 71800],
    opens: [16800, 20400, 22000, 26500, 30100, 34200],
    clicks: [3360, 4080, 4620, 5300, 6020, 7180],
  };

  const LIST_GROWTH = {
    categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    added: [1820, 2140, 1980, 2560, 2890, 3210],
    removed: [240, 310, 280, 360, 410, 390],
  };

  global.Data = {
    DEMO_SENDER,
    LISTS,
    getList,
    CAMPAIGNS,
    CONTACTS,
    ALL_TAGS,
    AUTOMATIONS,
    TEMPLATES,
    SENDS_SERIES,
    LIST_GROWTH,
  };
})(window);
