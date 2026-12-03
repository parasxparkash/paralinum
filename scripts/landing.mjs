// Static pages about Paralinum for search engines and for people who have not opened it yet:
// public/<lang>/index.html in the interface languages. The app itself lives at "/" and needs JavaScript;
// these pages are plain HTML that anyone — and any crawler — can read. scripts/seo-pages.mjs writes them
// together with the Norwegian word pages and the sitemap: run `npm run seo` after changing the texts below
// and commit the result (a test checks that the files are up to date).
const SITE = 'https://paralinum.com';
const REPO = 'https://github.com/silicq/ordkort';
export const MAIL = 'hei@paralinum.com'; // questions and help (src/mail.js)
// the site and who publishes it, in the schema of every static page (the word pages' isPartOf points here)
export const SITE_NODES = [
  { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Paralinum', inLanguage: ['en', 'ru', 'uk', 'nb', 'pl', 'ar', 'zh-Hans'], publisher: { '@id': `${SITE}/#org` } },
  {
    '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Paralinum', url: `${SITE}/`, email: MAIL, sameAs: [REPO],
    logo: { '@type': 'ImageObject', url: `${SITE}/icons/icon-512.png`, width: 512, height: 512 },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: MAIL, availableLanguage: ['en', 'ru', 'uk', 'nb', 'pl', 'ar', 'zh-Hans'] },
  },
];

/* ---------- texts ---------- */

export const PAGES = {
  en: {
    hreflang: 'en', htmlLang: 'en', locale: 'en_US', name: 'English',
    title: 'Paralinum — learn any language with flashcards, free, no ads',
    desc: 'Free flashcards with spaced repetition for 165 languages: word lists by topic, a dictionary, grammar and a reader that explains every word. No ads.',
    h1: 'Learn any language with flashcards',
    lede: 'Paralinum gives you ready word lists for your topic and level, reminds you of each word just before you would forget it, and explains the grammar behind it. Free, without ads and without an account.',
    cta: 'Start learning',
    note: 'Free · No sign-up · No ads · Works offline',
    how: 'How it works',
    langNav: 'Language of this page',
  },

  ru: {
    hreflang: 'ru', htmlLang: 'ru', locale: 'ru_RU', name: 'Русский',
    title: 'Paralinum — языки по карточкам, бесплатно и без рекламы',
    desc: 'Бесплатные карточки с интервальным повторением для 165 языков: слова по темам, словарь, грамматика и чтение, которое объясняет каждое слово. Без рекламы.',
    h1: 'Учите любой язык по карточкам',
    lede: 'Paralinum подбирает слова по теме и уровню, напоминает каждое слово как раз перед тем, как вы его забудете, и объясняет грамматику. Бесплатно, без рекламы и без аккаунта.',
    cta: 'Начать учить',
    note: 'Бесплатно · Без регистрации · Без рекламы · Работает офлайн',
    how: 'Как это устроено',
    langNav: 'Язык этой страницы',
  },

  uk: {
    hreflang: 'uk', htmlLang: 'uk', locale: 'uk_UA', name: 'Українська',
    title: 'Paralinum — мови за картками, безкоштовно й без реклами',
    desc: 'Безкоштовні картки з інтервальним повторенням для 165 мов: слова за темами, словник, граматика й читання, що пояснює кожне слово. Без реклами.',
    h1: 'Вивчайте будь-яку мову за картками',
    lede: 'Paralinum добирає слова за темою й рівнем, нагадує кожне слово саме тоді, коли ви от-от його забудете, і пояснює граматику. Безкоштовно, без реклами й без акаунта.',
    cta: 'Почати вчити',
    note: 'Безкоштовно · Без реєстрації · Без реклами · Працює офлайн',
    how: 'Як це влаштовано',
    langNav: 'Мова цієї сторінки',
  },

  nb: {
    hreflang: 'nb', htmlLang: 'nb', locale: 'nb_NO', name: 'Norsk',
    title: 'Paralinum — lær språk med ordkort, gratis og uten reklame',
    desc: 'Gratis ordkort med repetisjon til rett tid for 165 språk: gloser etter tema, ordbok, grammatikk og en lesemodus som forklarer hvert ord. Uten reklame.',
    h1: 'Lær hvilket som helst språk med ordkort',
    lede: 'Paralinum gir deg ferdige gloser for tema og nivå, minner deg på hvert ord akkurat før du ville glemt det, og forklarer grammatikken bak. Gratis, uten reklame og uten konto.',
    cta: 'Begynn å lære',
    note: 'Gratis · Ingen innlogging · Ingen reklame · Virker uten nett',
    how: 'Slik fungerer det',
    langNav: 'Språket på denne siden',
  },

  ar: {
    hreflang: 'ar', htmlLang: 'ar', locale: 'ar_AR', name: 'العربية', rtl: true,
    title: 'Paralinum — تعلّم أي لغة بالبطاقات مجانًا وبلا إعلانات',
    desc: 'بطاقات تعليمية مجانية بالتكرار المتباعد لستين لغة: كلمات جاهزة حسب الموضوع، وقاموس، وقواعد، وقراءة تشرح كل كلمة. بلا إعلانات وبلا تسجيل.',
    h1: 'تعلّم أي لغة بالبطاقات التعليمية',
    lede: 'يقدّم لك Paralinum كلمات جاهزة حسب الموضوع والمستوى، ويذكّرك بكل كلمة قبيل أن تنساها، ويشرح القواعد وراءها. مجانًا، بلا إعلانات وبلا حساب.',
    cta: 'ابدأ التعلّم',
    note: 'مجاني · بلا تسجيل · بلا إعلانات · يعمل دون اتصال',
    how: 'كيف يعمل',
    langNav: 'لغة هذه الصفحة',
  },

  zh: {
    hreflang: 'zh-Hans', htmlLang: 'zh-Hans', locale: 'zh_CN', name: '中文',
    title: 'Paralinum — 用单词卡学任何语言：免费、无广告、无需注册',
    desc: '免费的间隔重复单词卡，支持 165 种语言：按主题准备好的词汇、词典、语法书，以及逐词讲解的阅读。无广告，无需注册，可离线使用，卡片只保存在你的浏览器里。',
    h1: '用单词卡学任何语言',
    lede: 'Paralinum 按主题和水平为你准备好词汇，在你快要忘记一个词时及时提醒你，并讲清背后的语法。免费、无广告、无需账号。',
    cta: '开始学习',
    note: '免费 · 无需注册 · 无广告 · 可离线使用',
    how: '工作原理',
    langNav: '本页语言',
  },
  pl: {
    hreflang: 'pl', htmlLang: 'pl', locale: 'pl_PL', name: 'Polski',
    title: 'Paralinum — ucz się języków z fiszkami, za darmo i bez reklam',
    desc: 'Darmowe fiszki z powtórkami w odstępach dla 165 języków: słówka według tematów, słownik, gramatyka i czytanie, które wyjaśnia każde słowo. Bez reklam.',
    h1: 'Ucz się dowolnego języka z fiszkami',
    lede: 'Paralinum daje gotowe listy słówek do twojego tematu i poziomu, przypomina każde słowo tuż przed tym, zanim je zapomnisz, i wyjaśnia gramatykę, która za nim stoi. Za darmo, bez reklam i bez konta.',
    cta: 'Zacznij naukę',
    note: 'Za darmo · Bez rejestracji · Bez reklam · Działa offline',
    how: 'Jak to działa',
    langNav: 'Język tej strony',
  },
};
export const CODES = Object.keys(PAGES);
export const url = (code) => `${SITE}/${code}/`;

/* ---------- page ---------- */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LOGO = '<svg class="logo" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">'
  + '<rect x="9" y="5" width="24" height="30" rx="5" transform="rotate(12 21 20)" fill="var(--blue)"/>'
  + '<rect x="7" y="6" width="24" height="30" rx="5" transform="rotate(-6 19 21)" fill="var(--card)" stroke="var(--ink)" stroke-width="2.4"/>'
  + '<path d="M11.2 14.2 26.6 12.6" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round"/>'
  + '<path d="M12 20.6l12.8-1.35M12.6 26.2l9-.95" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" opacity=".28"/></svg>';

/* The same card index as the app (css/style.css): warm paper, cards with a red rule and blue lines,
   buttons with an edge, Geologica for the interface, Literata for headings and the words being learnt. No scripts. */
const STYLE = `
:root{--paper:#f4efe6;--paper-2:#ebe4d6;--card:#fffdf8;--ink:#1d1a16;--ink-2:#5a5347;--ink-3:#6b6357;--line:#e4dccc;--line-2:#d2c7b2;
--blue:#2f4bd9;--blue-ink:#2139b0;--blue-edge:#1d2f96;--red:#d9481f;--yellow-soft:#fbf0ce;--rule:rgba(47,75,217,.1);--red-line:rgba(217,72,31,.5);--noise:.05;
--shadow:0 1px 0 rgba(29,26,22,.04),0 14px 30px -20px rgba(60,40,10,.4);--lift:0 1px 0 var(--line-2),0 28px 50px -30px rgba(40,30,10,.55);
--ui:'Geologica','Readex Pro',system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;--serif:'Literata','Noto Naskh Arabic',Georgia,'Songti SC','SimSun',serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--paper:#000;--paper-2:#161616;--card:#0d0d0d;--ink:#f5f5f5;--ink-2:#c2c2c2;--ink-3:#a3a3a3;--line:#2a2a2a;--line-2:#3d3d3d;
--blue:#4c63ee;--blue-ink:#a9b6ff;--blue-edge:#2e40b8;--red:#e0592f;--yellow-soft:#2a2618;--rule:rgba(140,160,255,.07);--red-line:rgba(255,122,80,.42);--noise:.035;
--shadow:0 1px 0 rgba(0,0,0,.3),0 14px 30px -18px rgba(0,0,0,.7);--lift:0 1px 0 var(--line-2),0 28px 50px -24px rgba(0,0,0,.8);color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.6 var(--ui);-webkit-font-smoothing:antialiased;overflow-x:hidden}
body::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:var(--noise);background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .25 0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
@media (prefers-color-scheme:dark){body::before{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55 0 0 0 0 .55 0 0 0 0 .55 0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}}
a{color:var(--blue-ink)}
:focus-visible{outline:2.5px solid var(--blue);outline-offset:2px;border-radius:8px}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:20px 0}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font:700 23px var(--serif);margin-inline-end:auto}
.langs{display:flex;flex-wrap:wrap;gap:2px;margin:0;padding:4px;list-style:none;border-radius:999px;background:var(--paper-2);border:1px solid var(--line)}
.langs a{display:block;padding:6px 13px;border-radius:999px;color:var(--ink-2);font:550 14px/1.2 var(--ui);text-decoration:none;transition:color .15s,background .15s}
.langs a:hover{color:var(--ink)}
.langs a[aria-current]{background:var(--card);color:var(--ink);box-shadow:0 1px 0 var(--line-2),0 3px 10px -5px rgba(0,0,0,.18)}
h1{font:700 clamp(34px,5.2vw,56px)/1.08 var(--serif);margin:0 0 18px;letter-spacing:-.01em}
.hero{padding:48px 0 72px;max-width:40rem}
.lede{font-size:clamp(17px,1.8vw,19px);color:var(--ink-2);margin:0 0 30px;max-width:34em}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{--bg:var(--card);--fg:var(--ink);--edge:var(--line-2);display:inline-flex;align-items:center;gap:8px;padding:14px 28px;border-radius:14px;border:0;background:var(--bg);color:var(--fg);
font:700 18px/1.2 var(--ui);text-decoration:none;white-space:nowrap;box-shadow:0 4px 0 var(--edge);transition:transform .08s ease,box-shadow .08s ease,filter .15s,background .15s}
.btn:hover{filter:brightness(1.04)}
.btn:active{transform:translateY(2px);box-shadow:0 2px 0 var(--edge)}
.btn-primary{--bg:var(--blue);--fg:#fff;--edge:var(--blue-edge)}
.btn-ghost{--bg:transparent;box-shadow:inset 0 0 0 1.5px var(--edge),0 4px 0 var(--edge)}
.btn-ghost:active{box-shadow:inset 0 0 0 1.5px var(--edge),0 2px 0 var(--edge)}
.btn-ghost:hover{--bg:var(--card)}
.note{margin:18px 0 0;color:var(--ink-3);font-size:14.5px}
@media (max-width:820px){.hero{padding:24px 0 56px}}
:lang(ar){line-height:1.8}:lang(ar) h1{font-family:'Noto Naskh Arabic',var(--serif)}
`;

function jsonLd(code, p) {
  const graph = [
    {
      '@type': 'WebApplication', '@id': `${SITE}/#app`, name: 'Paralinum', url: `${SITE}/`,
      description: p.desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/OnlineOnly' },
      inLanguage: CODES.map((c) => PAGES[c].hreflang), license: 'https://www.gnu.org/licenses/agpl-3.0.html',
      sameAs: [REPO],
      provider: { '@id': `${SITE}/#org` }, isPartOf: { '@id': `${SITE}/#site` },
    },
    { '@type': 'WebPage', '@id': url(code), url: url(code), name: p.title, description: p.desc, inLanguage: p.hreflang, about: { '@id': `${SITE}/#app` }, isPartOf: { '@id': `${SITE}/#site` } },
    ...SITE_NODES,
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/</g, '\\u003c');
}

export function render(code) {
  const p = PAGES[code];
  const alternates = CODES.map((c) => `  <link rel="alternate" hreflang="${PAGES[c].hreflang}" href="${url(c)}">`).join('\n');
  const langNav = CODES.map((c) => `<li><a href="/${c}/" hreflang="${PAGES[c].hreflang}" lang="${PAGES[c].htmlLang}"${c === code ? ' aria-current="page"' : ''}>${esc(PAGES[c].name)}</a></li>`).join('');
  const ogAlt = CODES.filter((c) => c !== code).map((c) => `  <meta property="og:locale:alternate" content="${PAGES[c].locale}">`).join('\n');
  return `<!doctype html>
<html lang="${p.htmlLang}" dir="${p.rtl ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.desc)}">
  <link rel="canonical" href="${url(code)}">
${alternates}
  <link rel="alternate" hreflang="x-default" href="${url('en')}">
  <meta name="theme-color" content="#f4efe6">
  <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Paralinum">
  <meta property="og:url" content="${url(code)}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.desc)}">
  <meta property="og:image" content="${SITE}/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="${p.locale}">
${ogAlt}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE}/og.jpg">
  <link rel="stylesheet" href="/css/fonts.css">
  <style>${STYLE.trim()}</style>
  <script type="application/ld+json">${jsonLd(code, p)}</script>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <a class="brand" href="/${code}/">${LOGO}<span>paralinum</span></a>
      <nav aria-label="${esc(p.langNav)}"><ul class="langs">${langNav}</ul></nav>
    </header>
    <main>
      <div class="hero">
        <div>
          <h1>${esc(p.h1)}</h1>
          <p class="lede">${esc(p.lede)}</p>
          <div class="ctas">
            <a class="btn btn-primary" href="/#/">${esc(p.cta)}</a>
            <a class="btn btn-ghost" href="/#/about">${esc(p.how)}</a>
          </div>
          <p class="note">${esc(p.note)}</p>
        </div>
      </div>
    </main>
  </div>
</body>
</html>
`;
}
