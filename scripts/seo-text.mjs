// The words around the content of the static Norwegian pages (scripts/seo-pages.mjs), in each interface
// language that has them: titles, labels, table headings, the introductions of the two hub pages.
// The content itself — words, translations, examples, notes — lives in data/seo/.

export const LEARN = 'nb'; // the language these pages teach (more can follow: one folder per language in data/seo)

// grammatical labels: word classes, genders, rows of the inflection tables
const POS = {
  en: { noun: 'noun', verb: 'verb', adjective: 'adjective', adverb: 'adverb', preposition: 'preposition', pronoun: 'pronoun', determiner: 'determiner', conjunction: 'conjunction', numeral: 'numeral', interjection: 'interjection', particle: 'infinitive marker', phrase: 'phrase' },
  ru: { noun: 'существительное', verb: 'глагол', adjective: 'прилагательное', adverb: 'наречие', preposition: 'предлог', pronoun: 'местоимение', determiner: 'определитель', conjunction: 'союз', numeral: 'числительное', interjection: 'междометие', particle: 'частица инфинитива', phrase: 'выражение' },
  uk: { noun: 'іменник', verb: 'дієслово', adjective: 'прикметник', adverb: 'прислівник', preposition: 'прийменник', pronoun: 'займенник', determiner: 'означальне слово', conjunction: 'сполучник', numeral: 'числівник', interjection: 'вигук', particle: 'частка інфінітива', phrase: 'вираз' },
  nb: { noun: 'substantiv', verb: 'verb', adjective: 'adjektiv', adverb: 'adverb', preposition: 'preposisjon', pronoun: 'pronomen', determiner: 'determinativ', conjunction: 'konjunksjon', numeral: 'tallord', interjection: 'interjeksjon', particle: 'infinitivsmerke', phrase: 'uttrykk' },
  pl: { noun: 'rzeczownik', verb: 'czasownik', adjective: 'przymiotnik', adverb: 'przysłówek', preposition: 'przyimek', pronoun: 'zaimek', determiner: 'określnik', conjunction: 'spójnik', numeral: 'liczebnik', interjection: 'wykrzyknik', particle: 'znacznik bezokolicznika', phrase: 'wyrażenie' },
  ar: { noun: 'اسم', verb: 'فعل', adjective: 'صفة', adverb: 'ظرف', preposition: 'حرف جر', pronoun: 'ضمير', determiner: 'محدِّد', conjunction: 'أداة ربط', numeral: 'عدد', interjection: 'أداة تعجّب', particle: 'علامة المصدر', phrase: 'عبارة' },
};
const GENDER = {
  en: { Masc: 'masculine', Fem: 'feminine', Neuter: 'neuter' },
  ru: { Masc: 'мужской род', Fem: 'женский род', Neuter: 'средний род' },
  uk: { Masc: 'чоловічий рід', Fem: 'жіночий рід', Neuter: 'середній рід' },
  nb: { Masc: 'hankjønn', Fem: 'hunkjønn', Neuter: 'intetkjønn' },
  pl: { Masc: 'rodzaj męski', Fem: 'rodzaj żeński', Neuter: 'rodzaj nijaki' },
  ar: { Masc: 'مذكّر', Fem: 'مؤنّث', Neuter: 'محايد' },
};
const TABLE = {
  en: {
    sg: 'Singular', pl: 'Plural', ind: 'Indefinite', def: 'Definite',
    inf: 'Infinitive', pres: 'Present', past: 'Past', perf: 'Present perfect', imp: 'Imperative', pass: 'Passive',
    mf: 'Masculine / feminine', n: 'Neuter', defsg: 'Definite', plur: 'Plural', cmp: 'Comparative', sup: 'Superlative', supdef: 'Superlative, definite',
    forms: 'Forms',
  },
  ru: {
    sg: 'Единственное число', pl: 'Множественное число', ind: 'Неопределённая форма', def: 'Определённая форма',
    inf: 'Инфинитив', pres: 'Настоящее время', past: 'Прошедшее время', perf: 'Перфект', imp: 'Повелительное наклонение', pass: 'Пассив',
    mf: 'Мужской / женский род', n: 'Средний род', defsg: 'Определённая форма', plur: 'Множественное число', cmp: 'Сравнительная степень', sup: 'Превосходная степень', supdef: 'Превосходная, определённая',
    forms: 'Формы',
  },
  uk: {
    sg: 'Однина', pl: 'Множина', ind: 'Неозначена форма', def: 'Означена форма',
    inf: 'Інфінітив', pres: 'Теперішній час', past: 'Минулий час', perf: 'Перфект', imp: 'Наказовий спосіб', pass: 'Пасив',
    mf: 'Чоловічий / жіночий рід', n: 'Середній рід', defsg: 'Означена форма', plur: 'Множина', cmp: 'Вищий ступінь', sup: 'Найвищий ступінь', supdef: 'Найвищий, означена',
    forms: 'Форми',
  },
  nb: {
    sg: 'Entall', pl: 'Flertall', ind: 'Ubestemt', def: 'Bestemt',
    inf: 'Infinitiv', pres: 'Presens', past: 'Preteritum', perf: 'Presens perfektum', imp: 'Imperativ', pass: 'Passiv',
    mf: 'Hankjønn / hunkjønn', n: 'Intetkjønn', defsg: 'Bestemt form', plur: 'Flertall', cmp: 'Komparativ', sup: 'Superlativ', supdef: 'Superlativ, bestemt',
    forms: 'Former',
  },
  pl: {
    sg: 'Liczba pojedyncza', pl: 'Liczba mnoga', ind: 'Forma nieokreślona', def: 'Forma określona',
    inf: 'Bezokolicznik', pres: 'Czas teraźniejszy', past: 'Czas przeszły', perf: 'Perfekt', imp: 'Tryb rozkazujący', pass: 'Strona bierna',
    mf: 'Rodzaj męski / żeński', n: 'Rodzaj nijaki', defsg: 'Forma określona', plur: 'Liczba mnoga', cmp: 'Stopień wyższy', sup: 'Stopień najwyższy', supdef: 'Stopień najwyższy, forma określona',
    forms: 'Formy',
  },
  ar: {
    sg: 'المفرد', pl: 'الجمع', ind: 'النكرة', def: 'المعرفة',
    inf: 'المصدر', pres: 'المضارع', past: 'الماضي', perf: 'الماضي التام', imp: 'الأمر', pass: 'المبني للمجهول',
    mf: 'المذكّر / المؤنّث', n: 'المحايد', defsg: 'المعرفة', plur: 'الجمع', cmp: 'صيغة المقارنة', sup: 'صيغة التفضيل', supdef: 'صيغة التفضيل، معرفة',
    forms: 'الصيغ',
  },
};

const SOURCE = 'Bokmålsordboka, Universitetet i Bergen og Språkrådet, ordbøkene.no, CC-BY 4.0';

export const UI = {
  en: {
    learn: 'norwegian',
    pos: POS.en, gender: GENDER.en, table: TABLE.en, source: SOURCE,
    home: 'Paralinum', topicsHub: 'Norwegian by topic', dictHub: 'Norwegian dictionary',
    topicsTitle: (n) => `Norwegian vocabulary by topic: ${n} word lists | Paralinum`,
    topicsH1: 'Norwegian vocabulary by topic',
    topicsDesc: (n, w) => `${n} lists of Norwegian words by topic — ${w} words with translations, forms and example sentences, from greetings to the tax office. Free, no sign-up.`,
    topicsIntro: [
      'Each list gathers the Norwegian words you meet first in one area of life: at the table, at the doctor, at work, on the bus. Every word comes with its English meaning, the forms that Norwegian textbooks expect you to know and a short sentence that shows it in use.',
      'Nouns are given with their article (en, ei or et), verbs with their past and perfect forms. The forms are checked against Bokmålsordboka, the official Bokmål dictionary.',
    ],
    dictTitle: (n) => `Norwegian–English dictionary: ${n} common words | Paralinum`,
    dictH1: (n) => `Norwegian–English dictionary: the ${n} most common words`,
    dictDesc: (n) => `The ${n} most frequent Norwegian Bokmål words from A to Å: English meanings, full inflection tables, example sentences and notes on typical mistakes.`,
    dictIntro: [
      'These are the words that make up most of any Norwegian text — the little ones like og, på and som as well as everyday verbs, nouns and adjectives. Knowing them well gets you further than knowing thousands of rare ones.',
      'Every entry shows the forms from Bokmålsordboka, example sentences with translations and a short note on what learners tend to get wrong.',
    ],
    groupsH: 'Topics', words: (n) => `${n} words`, wordsH: 'Words', allTopics: 'All topics',
    otherTopics: (g) => `More in “${g}”`, alsoDict: 'The most common Norwegian words', alsoTopics: 'Norwegian words by topic',
    thWord: 'Norwegian', thTr: 'English', thForms: 'Forms', thEx: 'Example',
    topicTitle: (t) => `${t} in Norwegian – vocabulary`,
    topicH1: (t) => `${t} in Norwegian`,
    topicDesc: (t, n, sample) => `${n} Norwegian words for ${t.toLowerCase()} with English translations, forms and examples: ${sample}…`,
    ctaTopic: 'Practise these words with flashcards',
    // Anki decks of the topics (scripts/anki-decks.mjs); a language without ankiRoot gets none
    ankiRoot: 'Norwegian by topic (paralinum.com)', ankiTopic: 'Download as an Anki deck', ankiAll: (n) => `All ${n} topics as one Anki deck`,
    ankiNote: 'The .apkg file opens in Anki on a computer, AnkiDroid and AnkiMobile. Free, like everything here.',
    ankiDesc: (n) => `${n} Norwegian words with English translations, forms and an example sentence. Made by Paralinum, free flashcards in the browser:`,
    // the cards to put on another site (/embed/<ui>/<topic>/, public/widget/); a language without it gets none
    embed: {
      title: (t) => `${t} in Norwegian: flashcards`, flip: 'Tap the card to see the translation', prev: 'Previous word', next: 'Next word',
      shuffle: 'Shuffle', more: 'Learn these words in Paralinum', h: 'Put these flashcards on your site',
      p: 'Paste this code into a page of your school site or blog. The cards work on phones, with no sign-in and no ads.',
    },
    // the language named first ("hus in English" alone also finds Swedish, Czech and "husband"), then the English
    // word: what "ost meaning norwegian" and "norwegian word for house" look for; at most 60 characters
    wordTitle: (w, x = {}) => {
      const t = (en, tail) => (en && en.toLowerCase() !== w.toLowerCase() ? `${w} – Norwegian for “${en}”${tail}` : '');
      const en = [x.enFull?.replace(/^to /, ''), x.en];
      return [...en.map((e) => t(e, ': forms and examples')), ...en.map((e) => t(e, ''))].find((s) => s && s.length <= 60)
        || `${w} – Norwegian to English: meaning, forms, examples`;
    },
    // the answer first, the forms with their names ("definite: huset"), so a snippet or an AI answer can quote it; the
    // page shows the same sentence under its headword. descMore: what follows in the description if it fits, the
    // word's first example, else a line about the page
    wordDesc: (w, pos, tr, forms) => `The Norwegian ${pos} ${w} means “${tr}”.${forms ? ` ${forms}.` : ''}`,
    descMore: [(ex) => ` Example: “${ex}”`, ' With examples and notes for learners.'],
    namedForms: true, // the description gets the forms with their names (seo-pages.mjs, namedForms)
    ctaWord: (w) => `Learn “${w}” in Paralinum`,
    updated: 'Updated', report: 'Report a mistake',
    phH: 'Useful phrases', plain: 'In simple Norwegian', examplesH: 'Examples', noteH: 'Good to know', formsH: 'Forms',
    officialH: 'In Bokmålsordboka', exprH: 'Fixed expressions', compoundsH: 'Compounds', relatedH: 'Related words', inTopicsH: 'In topics',
    prev: 'Previous word', next: 'Next word', letters: 'Words by letter', crumbs: 'Breadcrumbs',
    trLang: 'English',
    hubsH: 'Norwegian, ready to study',
    hubsP: 'Word lists by topic and the most common Norwegian words — readable right here, without installing anything.',
  },
  ru: {
    learn: 'norvezhskij',
    pos: POS.ru, gender: GENDER.ru, table: TABLE.ru, source: SOURCE,
    home: 'Paralinum', topicsHub: 'Норвежский по темам', dictHub: 'Норвежский словарь',
    topicsTitle: (n) => `Норвежский язык: слова по темам — ${n} ${plural(n, 'подборка', 'подборки', 'подборок')} | Paralinum`,
    topicsH1: 'Норвежские слова по темам',
    topicsDesc: (n, w) => `${n} ${plural(n, 'подборка', 'подборки', 'подборок')} норвежских слов по темам — ${w} ${plural(w, 'слово', 'слова', 'слов')} с переводом на русский, формами и примерами: от приветствий до налоговой. Бесплатно, без регистрации.`,
    topicsIntro: [
      'В каждой подборке — норвежские слова, которые нужны первыми в одной сфере жизни: за столом, у врача, на работе, в автобусе. У каждого слова есть перевод на русский, формы, которые требуют в любом учебнике, и короткое предложение-пример.',
      'Существительные даны с артиклем (en, ei или et), глаголы — с прошедшим временем и перфектом. Формы сверены с Bokmålsordboka, официальным словарём букмола.',
    ],
    dictTitle: (n) => `Норвежско-русский словарь: ${n} ${plural(n, 'частое слово', 'частых слова', 'частых слов')} | Paralinum`,
    dictH1: (n) => `Норвежско-русский словарь: ${n} ${plural(n, 'самое частое слово', 'самых частых слова', 'самых частых слов')}`,
    dictDesc: (n) => `${n} ${plural(n, 'самое частотное слово', 'самых частотных слова', 'самых частотных слов')} норвежского (букмол) от A до Å: перевод на русский, таблицы склонения и спряжения, примеры и типичные ошибки.`,
    dictIntro: [
      'Эти слова составляют большую часть любого норвежского текста: служебные og, på и som, самые нужные глаголы, существительные и прилагательные. Знать их уверенно полезнее, чем помнить тысячи редких.',
      'В каждой статье — формы из Bokmålsordboka, примеры с переводом и короткое пояснение, где русскоязычные учащиеся чаще всего ошибаются.',
    ],
    groupsH: 'Темы', words: (n) => `${n} ${plural(n, 'слово', 'слова', 'слов')}`, wordsH: 'Слова', allTopics: 'Все темы',
    otherTopics: (g) => `Ещё в разделе «${g}»`, alsoDict: 'Самые частые норвежские слова', alsoTopics: 'Норвежские слова по темам',
    thWord: 'Норвежский', thTr: 'Перевод', thForms: 'Формы', thEx: 'Пример',
    topicTitle: (t) => `${t} на норвежском: слова с переводом`,
    topicH1: (t) => `${t}: норвежские слова`,
    topicDesc: (t, n, sample) => `${n} ${plural(n, 'норвежское слово', 'норвежских слова', 'норвежских слов')} по теме «${t}» с переводом на русский, формами и примерами: ${sample}…`,
    ctaTopic: 'Учить эти слова по карточкам',
    ankiRoot: 'Норвежский по темам (paralinum.com)', ankiTopic: 'Скачать колоду для Anki', ankiAll: (n) => `Все ${n} ${plural(n, 'тема', 'темы', 'тем')} одной колодой для Anki`,
    ankiNote: 'Файл .apkg открывается в Anki на компьютере, в AnkiDroid и AnkiMobile. Бесплатно, как и всё здесь.',
    ankiDesc: (n) => `${n} ${plural(n, 'норвежское слово', 'норвежских слова', 'норвежских слов')} с переводом на русский, формами и примером. Сделано в Paralinum — бесплатные карточки в браузере:`,
    embed: {
      title: (t) => `${t} по-норвежски: карточки`, flip: 'Нажмите на карточку, чтобы увидеть перевод', prev: 'Предыдущее слово', next: 'Следующее слово',
      shuffle: 'Перемешать', more: 'Учить эти слова в Paralinum', h: 'Карточки для вашего сайта',
      p: 'Вставьте этот код на страницу школьного сайта или блога. Карточки работают на телефоне, без регистрации и рекламы.',
    },
    wordTitle: (w) => `${w} — перевод с норвежского, формы и примеры`,
    wordDesc: (w, pos, tr, forms) => `${w} — норвежское слово (${pos}): ${tr}.${forms ? ` Формы: ${forms}.` : ''}`,
    descMore: [(ex) => ` Пример: «${ex}»`, ' Примеры с переводом и советы для изучающих.'],
    ctaWord: (w) => `Учить «${w}» в Paralinum`,
    updated: 'Обновлено', report: 'Сообщить об ошибке',
    phH: 'Полезные сочетания', plain: 'Простыми словами по-норвежски', examplesH: 'Примеры', noteH: 'Что важно знать', formsH: 'Формы',
    officialH: 'В словаре Bokmålsordboka', exprH: 'Устойчивые выражения', compoundsH: 'Сложные слова', relatedH: 'Похожие слова', inTopicsH: 'В темах',
    prev: 'Предыдущее слово', next: 'Следующее слово', letters: 'Слова по буквам', crumbs: 'Навигационная цепочка',
    trLang: 'русский',
    hubsH: 'Норвежский: читать прямо здесь',
    hubsP: 'Подборки слов по темам и самые частые норвежские слова — с переводом, формами и примерами, без установки и регистрации.',
  },
  uk: {
    learn: 'norvezka',
    pos: POS.uk, gender: GENDER.uk, table: TABLE.uk, source: SOURCE,
    home: 'Paralinum', topicsHub: 'Норвезька за темами', dictHub: 'Норвезький словник',
    topicsTitle: (n) => `Норвезька мова: слова за темами — ${n} ${plural(n, 'добірка', 'добірки', 'добірок')} | Paralinum`,
    topicsH1: 'Норвезькі слова за темами',
    topicsDesc: (n, w) => `${n} ${plural(n, 'добірка', 'добірки', 'добірок')} норвезьких слів за темами — ${w} ${plural(w, 'слово', 'слова', 'слів')} з перекладом українською, формами й прикладами: від привітань до податкової. Безкоштовно.`,
    topicsIntro: [
      'У кожній добірці — норвезькі слова, які потрібні першими в одній сфері життя: за столом, у лікаря, на роботі, в автобусі. Кожне слово має переклад українською, форми, яких вимагає будь-який підручник, і коротке речення-приклад.',
      'Іменники подано з артиклем (en, ei або et), дієслова — з минулим часом і перфектом. Форми звірено з Bokmålsordboka, офіційним словником букмола.',
    ],
    dictTitle: (n) => `Норвезько-український словник: ${n} ${plural(n, 'часте слово', 'часті слова', 'частих слів')} | Paralinum`,
    dictH1: (n) => `Норвезько-український словник: ${n} ${plural(n, 'найчастіше слово', 'найчастіші слова', 'найчастіших слів')}`,
    dictDesc: (n) => `${n} ${plural(n, 'найчастотніше слово', 'найчастотніші слова', 'найчастотніших слів')} норвезької (букмол) від A до Å: переклад українською, таблиці відмінювання, приклади й типові помилки.`,
    dictIntro: [
      'Ці слова складають більшу частину будь-якого норвезького тексту: службові og, på і som, найпотрібніші дієслова, іменники й прикметники. Знати їх упевнено корисніше, ніж пам’ятати тисячі рідкісних.',
      'У кожній статті — форми з Bokmålsordboka, приклади з перекладом і коротке пояснення, де україномовні учні найчастіше помиляються.',
    ],
    groupsH: 'Теми', words: (n) => `${n} ${plural(n, 'слово', 'слова', 'слів')}`, wordsH: 'Слова', allTopics: 'Усі теми',
    otherTopics: (g) => `Ще в розділі «${g}»`, alsoDict: 'Найчастіші норвезькі слова', alsoTopics: 'Норвезькі слова за темами',
    thWord: 'Норвезькою', thTr: 'Переклад', thForms: 'Форми', thEx: 'Приклад',
    topicTitle: (t) => `${t} норвезькою: слова з перекладом`,
    topicH1: (t) => `${t}: норвезькі слова`,
    topicDesc: (t, n, sample) => `${n} ${plural(n, 'норвезьке слово', 'норвезькі слова', 'норвезьких слів')} на тему «${t}» з перекладом українською, формами й прикладами: ${sample}…`,
    ctaTopic: 'Вчити ці слова за картками',
    ankiRoot: 'Норвезька за темами (paralinum.com)', ankiTopic: 'Завантажити колоду для Anki', ankiAll: (n) => `Усі ${n} ${plural(n, 'тема', 'теми', 'тем')} однією колодою для Anki`,
    ankiNote: 'Файл .apkg відкривається в Anki на комп’ютері, в AnkiDroid і AnkiMobile. Безкоштовно, як і все тут.',
    ankiDesc: (n) => `${n} ${plural(n, 'норвезьке слово', 'норвезькі слова', 'норвезьких слів')} з перекладом українською, формами й прикладом. Зроблено в Paralinum — безкоштовні картки в браузері:`,
    embed: {
      title: (t) => `${t} норвезькою: картки`, flip: 'Натисніть на картку, щоб побачити переклад', prev: 'Попереднє слово', next: 'Наступне слово',
      shuffle: 'Перемішати', more: 'Вчити ці слова в Paralinum', h: 'Картки для вашого сайту',
      p: 'Вставте цей код на сторінку шкільного сайту чи блогу. Картки працюють на телефоні, без реєстрації та реклами.',
    },
    wordTitle: (w) => `${w} — переклад з норвезької, форми й приклади`,
    wordDesc: (w, pos, tr, forms) => `${w} — норвезьке слово (${pos}): ${tr}.${forms ? ` Форми: ${forms}.` : ''}`,
    descMore: [(ex) => ` Приклад: «${ex}»`, ' Приклади з перекладом і поради для тих, хто вчить мову.'],
    ctaWord: (w) => `Вчити «${w}» в Paralinum`,
    updated: 'Оновлено', report: 'Повідомити про помилку',
    phH: 'Корисні сполучення', plain: 'Простими словами норвезькою', examplesH: 'Приклади', noteH: 'Що важливо знати', formsH: 'Форми',
    officialH: 'У словнику Bokmålsordboka', exprH: 'Сталі вирази', compoundsH: 'Складні слова', relatedH: 'Схожі слова', inTopicsH: 'У темах',
    prev: 'Попереднє слово', next: 'Наступне слово', letters: 'Слова за літерами', crumbs: 'Навігаційний ланцюжок',
    trLang: 'українська',
    hubsH: 'Норвезька: читати просто тут',
    hubsP: 'Добірки слів за темами й найчастіші норвезькі слова — з перекладом, формами й прикладами, без встановлення та реєстрації.',
  },
  nb: {
    learn: 'norsk',
    pos: POS.nb, gender: GENDER.nb, table: TABLE.nb, source: SOURCE,
    home: 'Paralinum', topicsHub: 'Gloser etter tema', dictHub: 'Ordbok',
    topicsTitle: (n) => `Norske gloser etter tema: ${n} ordlister | Paralinum`,
    topicsH1: 'Norske gloser etter tema',
    topicsDesc: (n, w) => `${n} ordlister med norske gloser etter tema — ${w} ord med bøyning og eksempelsetninger, fra hilsener til Skatteetaten. Gratis og uten innlogging.`,
    topicsIntro: [
      'Hver liste samler ordene du trenger først på ett område: ved bordet, hos legen, på jobben, på bussen. Alle ordene står med bøyningsformene du må kunne og en kort setning som viser hvordan ordet brukes.',
      'Substantivene står med artikkel (en, ei eller et), verbene med preteritum og perfektum. Bøyningen er kontrollert mot Bokmålsordboka.',
    ],
    dictTitle: (n) => `Norsk ordbok for innlærere: ${n} vanlige ord | Paralinum`,
    dictH1: (n) => `De ${n} vanligste norske ordene`,
    dictDesc: (n) => `De ${n} vanligste ordene i norsk bokmål fra A til Å: enkel forklaring, hele bøyningen, eksempelsetninger og tips om typiske feil for deg som lærer norsk.`,
    dictIntro: [
      'Disse ordene utgjør det meste av enhver norsk tekst – småord som og, på og som, og de vanligste verbene, substantivene og adjektivene. Kan du dem godt, kommer du lenger enn med tusenvis av sjeldne ord.',
      'Hvert oppslag har bøyningen fra Bokmålsordboka, en forklaring med enkle ord, eksempelsetninger og et kort råd om hva innlærere ofte gjør feil.',
    ],
    groupsH: 'Temaer', words: (n) => `${n} ord`, wordsH: 'Ord', allTopics: 'Alle temaer',
    otherTopics: (g) => `Mer i «${g}»`, alsoDict: 'De vanligste norske ordene', alsoTopics: 'Norske gloser etter tema',
    thWord: 'Ord', thTr: 'Forklaring', thForms: 'Bøyning', thEx: 'Eksempel',
    topicTitle: (t) => `${t} – gloser på norsk`,
    topicH1: (t) => `${t}: norske gloser`,
    topicDesc: (t, n, sample) => `${n} norske gloser om ${t.toLowerCase()} med bøyning og eksempelsetninger: ${sample}…`,
    ctaTopic: 'Øv på disse ordene med ordkort',
    // for those who learn Norwegian in Norwegian: the forms and a plain explanation. Not "på engelsk": with the English
    // word in the title, Norwegians looking up a translation saw their answer in the results and had no reason to come in
    wordTitle: (w, x = {}) => `${x.verb ? `å ${w}` : w} – ${x.forms ? 'bøyning' : 'betydning'} og eksempler på enkel norsk`,
    wordDesc: (w, pos, tr, forms, x = {}) => `«${x.verb ? `å ${w}` : w}» (${pos})${forms ? ` bøyes: ${forms}` : ''}. Betyr: ${tr}.`,
    descMore: [(ex) => ` Eksempel: «${ex}»`, ' Forklart på enkel norsk for deg som lærer språket.'],
    descKeepsForms: true, // the forms are what Norwegian searches ask for: the meaning is shortened first
    ctaWord: (w) => `Lær «${w}» i Paralinum`,
    updated: 'Oppdatert', report: 'Meld fra om feil',
    phH: 'Nyttige uttrykk', plain: 'Forklaring', examplesH: 'Eksempler', noteH: 'Verdt å vite', formsH: 'Bøyning',
    officialH: 'I Bokmålsordboka', exprH: 'Faste uttrykk', compoundsH: 'Sammensatte ord', relatedH: 'Beslektede ord', inTopicsH: 'I temaene',
    prev: 'Forrige ord', next: 'Neste ord', letters: 'Ord etter forbokstav', crumbs: 'Brødsmulesti',
    trLang: 'Oversettelser',
    hubsH: 'Norsk, klart til å leses',
    hubsP: 'Gloser etter tema og de vanligste ordene – med bøyning og eksempler, rett her på siden.',
  },
  /* Polish: the largest group learning Norwegian in Norway. The app has no hand-made Polish interface, so the names
     it would give are here. A language without dictionary translations sets noDict to hide the dictionary links. */
  pl: {
    learn: 'norweski',
    pos: POS.pl, gender: GENDER.pl, table: TABLE.pl, source: SOURCE,
    home: 'Paralinum', topicsHub: 'Norweski według tematów', dictHub: 'Słownik norweski',
    topicsTitle: (n) => `Norweski: słówka według tematów — ${n} ${plural(n, 'lista', 'listy', 'list', 'pl')} | Paralinum`,
    topicsH1: 'Norweskie słówka według tematów',
    topicsDesc: (n, w) => `${n} ${plural(n, 'lista', 'listy', 'list', 'pl')} norweskich słówek według tematów — ${w} ${plural(w, 'słowo', 'słowa', 'słów', 'pl')} z tłumaczeniem na polski, formami i przykładami: od powitań po urząd skarbowy. Za darmo, bez rejestracji.`,
    topicsIntro: [
      'Każda lista zbiera norweskie słowa, które są potrzebne najpierw w jednej dziedzinie życia: przy stole, u lekarza, w pracy, w autobusie. Każde słowo ma tłumaczenie na polski, formy, których wymaga każdy podręcznik, i krótkie zdanie z przykładem.',
      'Rzeczowniki podajemy z rodzajnikiem (en, ei albo et), czasowniki z czasem przeszłym i perfektem. Formy są sprawdzone w Bokmålsordboka, oficjalnym słowniku bokmålu.',
    ],
    dictTitle: (n) => `Słownik norwesko-polski: ${n} ${plural(n, 'częste słowo', 'częste słowa', 'częstych słów', 'pl')} | Paralinum`,
    dictH1: (n) => `Słownik norwesko-polski: ${n} ${plural(n, 'najczęstsze słowo', 'najczęstsze słowa', 'najczęstszych słów', 'pl')}`,
    dictDesc: (n) => `${n} ${plural(n, 'najczęstsze słowo', 'najczęstsze słowa', 'najczęstszych słów', 'pl')} norweskiego (bokmål) od A do Å: tłumaczenie na polski, tabele odmiany, przykłady i typowe błędy.`,
    dictIntro: [
      'Te słowa stanowią większość każdego norweskiego tekstu: małe og, på i som oraz najpotrzebniejsze czasowniki, rzeczowniki i przymiotniki. Znać je dobrze to więcej niż pamiętać tysiące rzadkich.',
      'Każde hasło ma formy z Bokmålsordboka, przykłady z tłumaczeniem i krótką uwagę o tym, gdzie uczący się najczęściej popełniają błędy.',
    ],
    groupsH: 'Tematy', words: (n) => `${n} ${plural(n, 'słowo', 'słowa', 'słów', 'pl')}`, wordsH: 'Słowa', allTopics: 'Wszystkie tematy',
    otherTopics: (g) => `Więcej w dziale „${g}”`, alsoDict: 'Najczęstsze norweskie słowa', alsoTopics: 'Norweskie słówka według tematów',
    thWord: 'Po norwesku', thTr: 'Tłumaczenie', thForms: 'Formy', thEx: 'Przykład',
    topicTitle: (t) => (t.length > 22 ? `${t} po norwesku – słówka` : `${t} po norwesku: słówka z tłumaczeniem`), // about 60 characters at most
    topicH1: (t) => `${t}: norweskie słówka`,
    topicDesc: (t, n, sample) => `${n} ${plural(n, 'norweskie słówko', 'norweskie słówka', 'norweskich słówek', 'pl')} na temat „${t}” z tłumaczeniem na polski, formami i przykładami: ${sample}…`,
    ctaTopic: 'Ucz się tych słów z fiszkami',
    ankiRoot: 'Norweski według tematów (paralinum.com)', ankiTopic: 'Pobierz jako talię Anki', ankiAll: (n) => `Wszystkie ${n} ${plural(n, 'temat', 'tematy', 'tematów', 'pl')} w jednej talii Anki`,
    ankiNote: 'Plik .apkg otwiera się w Anki na komputerze, w AnkiDroid i AnkiMobile. Za darmo, jak wszystko tutaj.',
    ankiDesc: (n) => `${n} ${plural(n, 'norweskie słowo', 'norweskie słowa', 'norweskich słów', 'pl')} z tłumaczeniem na polski, formami i przykładem. Przygotowane przez Paralinum — darmowe fiszki w przeglądarce:`,
    embed: {
      title: (t) => `${t} po norwesku: fiszki`, flip: 'Kliknij kartę, aby zobaczyć tłumaczenie', prev: 'Poprzednie słowo', next: 'Następne słowo',
      shuffle: 'Przetasuj', more: 'Ucz się tych słów w Paralinum', h: 'Fiszki na twoją stronę',
      p: 'Wklej ten kod na stronę szkoły albo bloga. Fiszki działają na telefonie, bez rejestracji i reklam.',
    },
    wordTitle: (w) => `${w} — tłumaczenie z norweskiego, formy i przykłady`,
    wordDesc: (w, pos, tr, forms) => `${w} — słowo norweskie (${pos}): ${tr}.${forms ? ` Formy: ${forms}.` : ''}`,
    descMore: [(ex) => ` Przykład: „${ex}”`, ' Przykłady z tłumaczeniem i wskazówki dla uczących się.'],
    ctaWord: (w) => `Ucz się „${w}” w Paralinum`,
    updated: 'Zaktualizowano', report: 'Zgłoś błąd',
    phH: 'Przydatne zwroty', plain: 'Prostymi słowami po norwesku', examplesH: 'Przykłady', noteH: 'Warto wiedzieć', formsH: 'Formy',
    officialH: 'W słowniku Bokmålsordboka', exprH: 'Stałe wyrażenia', compoundsH: 'Wyrazy złożone', relatedH: 'Podobne słowa', inTopicsH: 'W tematach',
    prev: 'Poprzednie słowo', next: 'Następne słowo', letters: 'Słowa według liter', crumbs: 'Ścieżka nawigacji',
    trLang: 'polski',
    hubsH: 'Norweski do czytania od razu',
    hubsP: 'Listy norweskich słówek według tematów — z tłumaczeniem na polski, formami i przykładami, bez instalowania i rejestracji.',
    names: {
      'topic.greetings': 'Powitania i grzeczność', 'topic.core': 'Najczęstsze słowa', 'topic.numbers': 'Liczby i ilości',
      'topic.time': 'Czas i kalendarz', 'topic.colors': 'Kolory i kształty', 'topic.questions': 'Pytania i spójniki',
      'topic.family': 'Rodzina', 'topic.body': 'Ciało i zdrowie', 'topic.feelings': 'Uczucia i charakter', 'topic.clothes': 'Ubrania',
      'topic.home': 'Dom', 'topic.food': 'Jedzenie i napoje', 'topic.cooking': 'Kuchnia i gotowanie', 'topic.shopping': 'Zakupy i pieniądze',
      'topic.city': 'Miasto i transport', 'topic.nature': 'Przyroda i pogoda', 'topic.animals': 'Zwierzęta', 'topic.travel': 'Podróże',
      'topic.hobby': 'Sport i hobby', 'topic.culture': 'Kultura i sztuka', 'topic.work': 'Praca i zawody', 'topic.study': 'Szkoła i studia',
      'topic.tech': 'Technologia', 'topic.doctor': 'U lekarza', 'topic.official': 'Dokumenty i urzędy',
      'topic.verbs': 'Najważniejsze czasowniki', 'topic.adjectives': 'Najważniejsze przymiotniki', 'topic.preps': 'Przyimki i przysłówki', 'topic.phrases': 'Zwroty i idiomy',
      'group.start': 'Pierwsze kroki', 'group.people': 'Ludzie', 'group.daily': 'Życie codzienne', 'group.world': 'Świat wokół nas',
      'group.society': 'Praca i społeczeństwo', 'group.grammar': 'Gramatyka',
      'foot.about': 'Jak to działa',
    },
  },
  /* Arabic: many in Norway came from Syria, Iraq and other Arabic-speaking countries. The topic names come from the
     app's hand-made Arabic interface; the pages run right to left, the Norwegian in them left to right. The topic
     addresses are romanized by hand (slugs): Arabic letters have no plain ASCII form. */
  ar: {
    learn: 'narwiji',
    pos: POS.ar, gender: GENDER.ar, table: TABLE.ar, source: SOURCE, comma: '، ', // the Arabic comma between labels
    home: 'Paralinum', topicsHub: 'النرويجية حسب الموضوع', dictHub: 'القاموس النرويجي',
    topicsTitle: (n) => `كلمات نرويجية حسب الموضوع: ${arCount(n, 'قائمة', 'قائمتان', 'قوائم', 'قائمةً')} | Paralinum`,
    topicsH1: 'كلمات نرويجية حسب الموضوع',
    topicsDesc: (n, w) => `${arCount(n, 'قائمة', 'قائمتان', 'قوائم', 'قائمةً')} من الكلمات النرويجية حسب الموضوع — ${arCount(w, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} مع الترجمة العربية والصيغ والأمثلة: من التحيات إلى مصلحة الضرائب. مجانًا وبلا تسجيل.`,
    topicsIntro: [
      'تجمع كل قائمة الكلمات النرويجية التي تحتاجها أولًا في مجال واحد من الحياة: على المائدة، وعند الطبيب، وفي العمل، وفي الحافلة. لكل كلمة ترجمتها العربية، والصيغ التي يطلبها كل كتاب مدرسي، وجملة قصيرة تبيّن كيف تُستعمل.',
      'نذكر الأسماء مع أداة التنكير (en أو ei أو et)، والأفعال مع الماضي والماضي التام. والصيغ مدقّقة في Bokmålsordboka، القاموس الرسمي للبوكمول.',
    ],
    dictTitle: (n) => `قاموس نرويجي عربي: ${arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} شائعة | Paralinum`,
    dictH1: (n) => `قاموس نرويجي عربي: أكثر ${arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} شيوعًا`,
    dictDesc: (n) => `أكثر ${arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} شيوعًا في النرويجية (بوكمول) من A إلى Å: الترجمة العربية، وجداول التصريف، والأمثلة، والأخطاء الشائعة.`,
    dictIntro: [
      'هذه الكلمات تشكّل معظم أي نص نرويجي: الكلمات الصغيرة مثل og وpå وsom، وأكثر الأفعال والأسماء والصفات استعمالًا. أن تعرفها جيدًا أنفع من أن تحفظ آلاف الكلمات النادرة.',
      'في كل مدخل الصيغ من Bokmålsordboka، وأمثلة مع ترجمتها، وملاحظة قصيرة عمّا يخطئ فيه المتعلّمون الناطقون بالعربية في الغالب.',
    ],
    groupsH: 'المواضيع', words: (n) => arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة'), wordsH: 'الكلمات', allTopics: 'كل المواضيع',
    otherTopics: (g) => `المزيد في «${g}»`, alsoDict: 'أكثر الكلمات النرويجية شيوعًا', alsoTopics: 'كلمات نرويجية حسب الموضوع',
    thWord: 'بالنرويجية', thTr: 'الترجمة', thForms: 'الصيغ', thEx: 'مثال',
    topicTitle: (t) => `${t} بالنرويجية: كلمات مع الترجمة`,
    topicH1: (t) => `${t}: كلمات نرويجية`,
    topicDesc: (t, n, sample) => `${arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} نرويجية في موضوع «${t}» مع الترجمة العربية والصيغ والأمثلة: ${sample}…`,
    ctaTopic: 'تعلّم هذه الكلمات بالبطاقات',
    ankiRoot: 'النرويجية حسب الموضوع (paralinum.com)', ankiTopic: 'نزّل هذا الموضوع رزمةً لـ Anki', ankiAll: (n) => `كل المواضيع (${n}) في رزمة Anki واحدة`,
    ankiNote: 'يُفتح ملف .apkg في Anki على الحاسوب وفي AnkiDroid وAnkiMobile. مجانًا، ككل شيء هنا.',
    ankiDesc: (n) => `${arCount(n, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} نرويجية مع الترجمة العربية والصيغ وجملة مثال. من إعداد Paralinum، بطاقات تعليمية مجانية في المتصفح:`,
    embed: {
      title: (t) => `${t} بالنرويجية: بطاقات تعليمية`, flip: 'اضغط على البطاقة لترى الترجمة', prev: 'الكلمة السابقة', next: 'الكلمة التالية',
      shuffle: 'اخلط', more: 'تعلّم هذه الكلمات في Paralinum', h: 'ضع هذه البطاقات في موقعك',
      p: 'الصق هذا الرمز في صفحة من موقع مدرستك أو مدوّنتك. البطاقات تعمل على الهاتف، بلا تسجيل وبلا إعلانات.',
    },
    wordTitle: (w) => `${w} — الترجمة من النرويجية، الصيغ والأمثلة`,
    wordDesc: (w, pos, tr, forms) => `${w} — كلمة نرويجية (${pos}) معناها بالعربية: ${tr}.${forms ? ` الصيغ: ${forms}.` : ''}`,
    descMore: [(ex) => ` مثال: «${ex}»`, ' أمثلة مع الترجمة العربية ونصائح للمتعلّمين الناطقين بالعربية.'],
    ctaWord: (w) => `تعلّم «${w}» في Paralinum`,
    updated: 'آخر تحديث', report: 'أبلغ عن خطأ',
    phH: 'عبارات مفيدة', plain: 'بنرويجية بسيطة', examplesH: 'أمثلة', noteH: 'من المفيد أن تعرف', formsH: 'الصيغ',
    officialH: 'في قاموس Bokmålsordboka', exprH: 'تعابير ثابتة', compoundsH: 'كلمات مركّبة', relatedH: 'كلمات قريبة', inTopicsH: 'في المواضيع',
    prev: 'الكلمة السابقة', next: 'الكلمة التالية', letters: 'الكلمات حسب الحرف', crumbs: 'مسار التنقّل',
    trLang: 'العربية',
    hubsH: 'النرويجية جاهزة للقراءة',
    hubsP: 'قوائم كلمات حسب الموضوع وأكثر الكلمات النرويجية شيوعًا — مع الترجمة العربية والصيغ والأمثلة، بلا تثبيت وبلا تسجيل.',
    slugs: {
      greetings: 'at-tahiyyat-wal-mujamala', core: 'al-kalimat-al-akthar-shuyuan', numbers: 'al-adad-wal-kammiyyat',
      time: 'al-waqt-wat-taqwim', colors: 'al-alwan-wal-ashkal', questions: 'adawat-al-istifham-war-rabt',
      family: 'al-aila', body: 'al-jism-was-sihha', feelings: 'al-mashair-wash-shakhsiyya', clothes: 'al-malabis',
      home: 'al-manzil', food: 'at-taam-wash-sharab', cooking: 'al-matbakh-wat-tahy', shopping: 'at-tasawwuq-wal-mal',
      city: 'al-madina-wal-muwasalat', nature: 'at-tabia-wat-taqs', animals: 'al-hayawanat', travel: 'as-safar',
      hobby: 'ar-riyada-wal-hiwayat', culture: 'ath-thaqafa-wal-fann', work: 'al-amal-wal-mihan', study: 'al-madrasa-wal-jamia',
      tech: 'at-teknolojia', doctor: 'inda-at-tabib', official: 'al-wathaiq-wal-khadamat-al-hukumiyya',
      verbs: 'ahamm-al-afal', adjectives: 'ahamm-as-sifat', preps: 'huruf-al-jarr-waz-zuruf', phrases: 'ibarat-wa-taabir',
    },
  },
};
export const UIS = Object.keys(UI);

// Russian and Ukrainian: 1 and 21 слово; Polish: only 1 is słowo, 21 is słów
function plural(n, one, few, many, lang) {
  const m10 = n % 10, m100 = n % 100;
  if (lang === 'pl' ? n === 1 : m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

// Arabic counted nouns: 1 كلمة, 2 كلمتان, 3–10 كلمات, 11–99 the singular in the accusative (قائمةً), 100 and up
// the plural after 103–110 and the plain singular otherwise
function arCount(n, one, two, few, many) {
  const m100 = n % 100;
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${m100 >= 3 && m100 <= 10 ? few : n < 100 ? many : one}`;
}

// Cyrillic topic names in URLs: Russian and Ukrainian transliteration ("Еда и напитки" → "eda-i-napitki",
// "Їжа й напої" → "yizha-y-napoi"); "&" in English names becomes "and"
const CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
const UKR = { ...CYR, г: 'h', ґ: 'g', и: 'y', і: 'i', ї: 'yi', є: 'ye', х: 'kh', щ: 'shch', '’': '', "'": '' };
export const translit = (s, lang) => {
  if (lang === 'pl') return s.toLowerCase().replace(/ł/g, 'l'); // "Ciało i zdrowie" → cialo-i-zdrowie (ł does not decompose)
  const map = lang === 'uk' ? UKR : CYR;
  return s.toLowerCase().replace(/&/g, ' and ').replace(/./g, (c) => (c in map ? map[c] : c));
};

// "år" → "aar", "e-post" → "e-post": URLs stay plain ASCII
export const slug = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
  .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
