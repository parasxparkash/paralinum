/* "How it works": what is stored where, what is sent where, why there are limits, and what pictures, looks,
   Anki files and people's own AI (MCP) can and cannot reach. */
(() => {
  const A = window.App;
  const { h, icon, t } = A;

  const SECTIONS = [
    ['local', 'cards'],
    ['ai', 'sparkle'],
    ['check', 'book'],
    ['shared', 'share'],
    ['limits', 'flame'],
    ['ip', 'info'],
    ['sync', 'refresh'],
    ['wipe', 'trash'],
    ['offline', 'download'],
    ['codes', 'check'],
    ['pictures', 'image'],
    ['look', 'palette'],
    ['anki', 'anki'],
    ['voice', 'speaker'],
    ['library', 'globe'],
    ['mcp', 'plug'],
    ['third', 'globe'],
    ['free', 'grammar'],
  ];

  A.views.about = {
    render(root) {
      const limit = A.ai.quota?.limit || 120;
      A.add(root,
        h('section', { class: 'page-head' },
          A.rich(t('about.title'), 'h1'),
          h('p', { class: 'lede' }, t('about.lede'))),
        h('div', { class: 'about' }, SECTIONS.map(([id, ic]) =>
          h('section', { class: 'about-item', id: 'about-' + id },
            h('span', { class: 'about-ico' }, icon(ic, 20)),
            h('div', null,
              h('h2', null, t(`about.${id}_h`)),
              A.rich(t(`about.${id}_p`, { n: limit }), 'p'),
              id === 'free' ? h('div', { class: 'row gap wrap' },
                A.config.repoUrl ? h('a', { class: 'link-btn', href: A.config.repoUrl, target: '_blank', rel: 'noopener' }, t('about.source'), icon('external', 14)) : null,
                A.config.mail ? h('a', { class: 'link-btn', href: 'mailto:' + A.config.mail }, t('about.write'), ': ', A.config.mail) : null) : null,
              id === 'free' && A.config.mails ? h('p', { class: 'small muted' }, t('about.mails', { list: A.config.mails.join(', ') })) : null)))),
        h('div', { class: 'row gap wrap about-foot' },
          h('a', { class: 'btn btn-primary', href: A.store.ready ? '#/' : '#/' }, t('sync.open_cards')),
          A.store.ready ? h('a', { class: 'btn btn-ghost', href: '#/settings' }, icon('settings', 18), t('nav.settings')) : null));
      root.querySelector('.page-head h1').className = 'display';
    },
  };

  /* Old device-link codes. Sign in with the account instead; the code is not used. */
  A.views.link = {
    render(root) {
      history.replaceState(null, '', location.pathname + '#/link');
      const card = h('div', { class: 'link-card' });
      root.append(h('section', { class: 'link-page' }, card));
      card.replaceChildren(
        h('h1', { class: 'display sm' }, t('acct.title')),
        h('p', { class: 'muted' }, t('acct.instead')),
        h('a', { class: 'btn btn-primary', href: '#/' }, t('acct.login')));
    },
  };
})();
