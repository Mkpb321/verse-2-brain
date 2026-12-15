/*
 * Verse2Brain (V2B) – SLT 2000 mit Urtext (BHS / NA28).
 * Die drei Bibeltext-JSON-Dateien werden zur Laufzeit geladen (nicht im ZIP).
 * Erwartetes Format: { tables: { book: { rows: [...] }, verse: { rows: [...] } } }
 * Vers-IDs nutzen book_id / chapter / verse; Buchnamen werden über das
 * bestehende deutsche/englische Aliasverzeichnis auf Loccumer-Kürzel abgebildet.
 * Die Datenquelle kann später ausgetauscht werden, ohne die UI zu verändern.
 */

'use strict';

const STORAGE_KEY = 'bibelstellen-liste-v1';
const SETTINGS_KEY = 'verse2brain-settings-v1';
const BIBLE_FILE = './slt2000.json';
const ORIGINAL_FILES = {bhs: './BHS.json', na28: './NA28.json'};
// Bestehender localStorage-Schlüssel bleibt unverändert, damit vorherige
// Listen, Reihenfolge und Ein-/Ausklappzustände übernommen werden.

// Das sichtbare Kürzel ist immer der erste Parameter. Nach dem Kürzel folgen
// geläufige deutsche/englische Namen, Kurzformen und historische Schreibweisen.
function book(abbr, ...aliases) {
  return { abbr, aliases: [abbr, ...aliases] };
}

// Nummerierte Bücher: schreibt automatisch 1 Joh, 1.Joh, 1Joh, I. Joh,
// First John, Erster Johannesbrief, 1st John usw. in den Suchindex.
function numbered(n, short, stems, ...extraAliases) {
  const ordinalDE = ['','erster','zweiter','dritter','vierter'][n];
  const ordinalEN = ['','first','second','third','fourth'][n];
  const roman = ['','I','II','III','IV'][n];
  const variants = [];
  for (const stem of stems) {
    variants.push(
      `${n} ${stem}`, `${n}.${stem}`, `${n}. ${stem}`, `${n}${stem}`,
      `${roman}. ${stem}`, `${roman} ${stem}`,
      `${ordinalDE} ${stem}`, `${ordinalEN} ${stem}`,
      `${n}${['','st','nd','rd','th'][n]} ${stem}`
    );
  }
  return book(`${n} ${short}`, ...variants, ...extraAliases);
}

const BOOKS = [
  // 1–5 Mose / Pentateuch
  book('Gen', 'Genesis', '1 Mose', '1. Mose', '1.Mose', '1 Mos', '1 Mo',
    '1 Moses', '1 Buch Mose', '1. Buch Mose', 'erstes Buch Mose',
    'first book of Moses', 'book of Genesis', 'Bereschit', 'Bereshit', 'Gn'),
  book('Ex', 'Exodus', '2 Mose', '2. Mose', '2.Mose', '2 Mos', '2 Mo',
    '2 Moses', '2 Buch Mose', 'zweites Buch Mose', 'second book of Moses',
    'book of Exodus', 'Exod', 'Exo', 'Schmot', 'Shemot'),
  book('Lev', 'Levitikus', 'Leviticus', '3 Mose', '3. Mose', '3 Mos', '3 Mo',
    '3 Moses', '3 Buch Mose', 'drittes Buch Mose', 'third book of Moses',
    'Leviti kus', 'Levit', 'Wajikra', 'Vayikra'),
  book('Num', 'Numeri', 'Numbers', '4 Mose', '4. Mose', '4 Mos', '4 Mo',
    '4 Moses', '4 Buch Mose', 'viertes Buch Mose', 'fourth book of Moses',
    'Nm', 'Bamidbar'),
  book('Dtn', 'Deuteronomium', 'Deuteronomy', 'Deut', 'Dt', '5 Mose',
    '5. Mose', '5 Mos', '5 Mo', '5 Moses', '5 Buch Mose',
    'fünftes Buch Mose', 'fuenftes Buch Mose', 'fifth book of Moses', 'Devarim'),

  // Geschichtsbücher
  book('Jos', 'Josua', 'Joshua', 'Josh', 'Josuabuch', 'Buch Josua'),
  book('Ri', 'Richter', 'Buch der Richter', 'Richterbuch', 'Judges', 'Judg', 'Jdg'),
  book('Rut', 'Rut', 'Ruth', 'Buch Rut', 'Book of Ruth', 'Ru'),
  numbered(1, 'Sam', ['Sam','Samuel','Samuelbuch','Samuel book'],
    '1 Buch Samuel', '1. Buch Samuel', 'erstes Buch Samuel', '1st Samuel'),
  numbered(2, 'Sam', ['Sam','Samuel','Samuelbuch','Samuel book'],
    '2 Buch Samuel', '2. Buch Samuel', 'zweites Buch Samuel', '2nd Samuel'),
  numbered(1, 'Kön', ['Kön','Koen','Kon','Könige','Koenige','Königen',
    'Kings','King','Kgs','Königsbuch'],
    '1 Buch der Könige', '1. Buch der Könige', 'erstes Buch der Könige',
    '1st Kings'),
  numbered(2, 'Kön', ['Kön','Koen','Kon','Könige','Koenige','Königen',
    'Kings','King','Kgs','Königsbuch'],
    '2 Buch der Könige', '2. Buch der Könige', 'zweites Buch der Könige',
    '2nd Kings'),
  numbered(1, 'Chr', ['Chr','Chronik','Chroniken','Chronikbuch',
    'Chronicles','Chronicle','Chron'],
    '1 Buch der Chronik', '1. Buch der Chronik', 'erste Chronik', '1st Chronicles'),
  numbered(2, 'Chr', ['Chr','Chronik','Chroniken','Chronikbuch',
    'Chronicles','Chronicle','Chron'],
    '2 Buch der Chronik', '2. Buch der Chronik', 'zweite Chronik', '2nd Chronicles'),
  book('Esra', 'Ezra', 'Esdras', 'Buch Esra', 'Book of Ezra', 'Esr'),
  book('Neh', 'Nehemia', 'Nehemiah', 'Nehemias', 'Nehm', 'Buch Nehemia'),
  book('Tob', 'Tobit', 'Tobias', 'Tobiah', 'Book of Tobit', 'Buch Tobit'),
  book('Jdt', 'Judit', 'Judith', 'Buch Judit', 'Book of Judith', 'Jdth'),
  book('Est', 'Ester', 'Esther', 'Esth', 'Buch Ester', 'Book of Esther'),
  numbered(1, 'Makk', ['Makk','Makkabäer','Makkabaeer','Makkabäerbuch',
    'Maccabees','Maccabean','Macc'], '1 Buch der Makkabäer', '1 Macc'),
  numbered(2, 'Makk', ['Makk','Makkabäer','Makkabaeer','Makkabäerbuch',
    'Maccabees','Maccabean','Macc'], '2 Buch der Makkabäer', '2 Macc'),

  // Weisheit, Dichtung, Psalmen
  book('Ijob', 'Hiob', 'Job', 'Iob', 'Buch Hiob', 'Book of Job'),
  book('Ps', 'Psalm', 'Psalmen', 'Psalms', 'Psalter', 'Psa', 'Psm', 'Pss', 'Psalmbook'),
  book('Spr', 'Sprüche', 'Sprueche', 'Sprichwörter', 'Sprichwoerter',
    'Sprüche Salomos', 'Proverbs', 'Prov', 'Pro', 'Prv', 'Buch der Sprüche'),
  book('Koh', 'Kohelet', 'Koheleth', 'Prediger', 'Prediger Salomo',
    'Ecclesiastes', 'Eccl', 'Ecc', 'Ekklesiastes', 'Qohelet'),
  book('Hld', 'Hohelied', 'Hohes Lied', 'Hoheslied', 'Hohelied Salomos',
    'Lied der Lieder', 'Song of Songs', 'Song of Solomon', 'Song',
    'Canticles', 'Cant', 'Sos'),
  book('Weish', 'Weisheit', 'Weisheit Salomos', 'Buch der Weisheit',
    'Wisdom', 'Wisdom of Solomon', 'Wis', 'Wisd'),
  book('Sir', 'Jesus Sirach', 'Sirach', 'Buch Jesus Sirach', 'Ecclesiasticus',
    'Ecclus', 'Ben Sira', 'Sira', 'Sirac', 'Ekklesiastikus'),

  // Große und kleine Propheten
  book('Jes', 'Jesaja', 'Jesaia', 'Isaiah', 'Isa', 'Isaias', 'Esaias'),
  book('Jer', 'Jeremia', 'Jeremias', 'Jeremiah', 'Jr'),
  book('Klgl', 'Klagelieder', 'Klagelieder Jeremias', 'Klagelieder des Jeremia',
    'Lamentations', 'Lam', 'Klg', 'Klagen'),
  book('Bar', 'Baruch', 'Baruk', 'Book of Baruch'),
  book('Ez', 'Ezechiel', 'Ezekiel', 'Hesekiel', 'Hes', 'Ezek', 'Eze', 'Ezech'),
  book('Dan', 'Daniel', 'Book of Daniel', 'Dn'),
  book('Hos', 'Hosea', 'Hoschea', 'Osee', 'Ho'),
  book('Joël', 'Joel', 'Joël', 'Joëlbuch', 'Buch Joel', 'Jl'),
  book('Am', 'Amos', 'Book of Amos'),
  book('Obd', 'Obadja', 'Obadiah', 'Obadia', 'Obdias', 'Obad', 'Ob'),
  book('Jona', 'Jona', 'Jonah', 'Jonas', 'Buch Jona', 'Jon'),
  book('Mi', 'Micha', 'Micah', 'Michäas', 'Michaeas', 'Mic', 'Mika'),
  book('Nah', 'Nahum', 'Nachum', 'Naoum', 'Na'),
  book('Hab', 'Habakuk', 'Habakkuk', 'Habbakuk', 'Chabakkuk', 'Hb'),
  book('Zef', 'Zefanja', 'Zephanja', 'Zephaniah', 'Zeph', 'Zep',
    'Sophonias', 'Sefanja', 'Zefania'),
  book('Hag', 'Haggai', 'Haggäus', 'Haggaeus', 'Aggaeus', 'Hagg'),
  book('Sach', 'Sacharja', 'Sacharia', 'Sacharias', 'Zechariah', 'Zech',
    'Zec', 'Zacharias'),
  book('Mal', 'Maleachi', 'Malachi', 'Malachias', 'Ml'),

  // Evangelien, Geschichte
  book('Mt', 'Matthäus', 'Matthaeus', 'Matthew', 'Matt', 'Mat', 'Matth',
    'Matthäusevangelium', 'Evangelium nach Matthäus', 'Gospel of Matthew'),
  book('Mk', 'Markus', 'Mark', 'Marc', 'Mrk', 'Markusevangelium',
    'Evangelium nach Markus', 'Gospel of Mark'),
  book('Lk', 'Lukas', 'Luke', 'Luc', 'Luk', 'Lukasevangelium',
    'Evangelium nach Lukas', 'Gospel of Luke'),
  book('Joh', 'Johannes', 'John', 'Jn', 'Jhn', 'Johannesevangelium',
    'Johannes Evangelium', 'Evangelium nach Johannes', 'Gospel of John',
    'Johns Gospel'),
  book('Apg', 'Apostelgeschichte', 'Apostelgesch', 'Acts', 'Acts of the Apostles',
    'Act', 'Apostelgeschichte des Lukas'),

  // Paulusbriefe
  book('Röm', 'Römer', 'Roemer', 'Romer', 'Römerbrief', 'Brief an die Römer',
    'Romans', 'Rom', 'Römerbrief des Paulus'),
  numbered(1, 'Kor', ['Kor','Korinther','Korintherbrief','Cor',
    'Corinthians','Corinthian','Corinth'],
    '1 Brief an die Korinther', '1. Brief an die Korinther',
    'erster Brief an die Korinther', 'first epistle to the Corinthians'),
  numbered(2, 'Kor', ['Kor','Korinther','Korintherbrief','Cor',
    'Corinthians','Corinthian','Corinth'],
    '2 Brief an die Korinther', '2. Brief an die Korinther',
    'zweiter Brief an die Korinther', 'second epistle to the Corinthians'),
  book('Gal', 'Galater', 'Galaterbrief', 'Galatians', 'Galatian',
    'Brief an die Galater'),
  book('Eph', 'Epheser', 'Epheserbrief', 'Ephesians', 'Ephesian',
    'Brief an die Epheser'),
  book('Phil', 'Philipper', 'Philipperbrief', 'Philippians', 'Philippian',
    'Php', 'Philp', 'Brief an die Philipper'),
  book('Kol', 'Kolosser', 'Kolosserbrief', 'Colossians', 'Colossian',
    'Col', 'Brief an die Kolosser'),
  numbered(1, 'Thess', ['Thess','Thes','Thessalonicher','Thessalonicherbrief',
    'Thessalonians','Thessalonian'], '1 Brief an die Thessalonicher'),
  numbered(2, 'Thess', ['Thess','Thes','Thessalonicher','Thessalonicherbrief',
    'Thessalonians','Thessalonian'], '2 Brief an die Thessalonicher'),
  numbered(1, 'Tim', ['Tim','Timotheus','Timotheusbrief','Timothy','Timothee'],
    '1 Brief an Timotheus', 'first letter to Timothy'),
  numbered(2, 'Tim', ['Tim','Timotheus','Timotheusbrief','Timothy','Timothee'],
    '2 Brief an Timotheus', 'second letter to Timothy'),
  book('Tit', 'Titus', 'Titusbrief', 'Titusbrief des Paulus', 'Titus letter', 'Ti'),
  book('Phlm', 'Philemon', 'Philemonbrief', 'Phm', 'Philem', 'Brief an Philemon'),

  // Übrige Briefe und Offenbarung
  book('Hebr', 'Hebräer', 'Hebraeer', 'Hebraer', 'Hebräerbrief', 'Hebrews',
    'Heb', 'Hebräerbrief', 'Brief an die Hebräer'),
  book('Jak', 'Jakobus', 'Jakobusbrief', 'James', 'Jas', 'Jam',
    'Brief des Jakobus', 'Epistle of James'),
  numbered(1, 'Petr', ['Petr','Pet','Pt','Petrus','Petrusbrief','Peter'],
    '1 Brief des Petrus', '1. Brief des Petrus', 'first epistle of Peter'),
  numbered(2, 'Petr', ['Petr','Pet','Pt','Petrus','Petrusbrief','Peter'],
    '2 Brief des Petrus', '2. Brief des Petrus', 'second epistle of Peter'),
  numbered(1, 'Joh', ['Joh','Johannes','Johannesbrief','John','Jn','Jhn'],
    '1 Brief des Johannes', '1. Brief des Johannes', 'first epistle of John',
    'first letter of John'),
  numbered(2, 'Joh', ['Joh','Johannes','Johannesbrief','John','Jn','Jhn'],
    '2 Brief des Johannes', '2. Brief des Johannes', 'second epistle of John',
    'second letter of John'),
  numbered(3, 'Joh', ['Joh','Johannes','Johannesbrief','John','Jn','Jhn'],
    '3 Brief des Johannes', '3. Brief des Johannes', 'third epistle of John',
    'third letter of John'),
  book('Jud', 'Judas', 'Judasbrief', 'Brief des Judas', 'Jude', 'Jude epistle',
    'Epistle of Jude'),
  book('Offb', 'Offenbarung', 'Offenbarung des Johannes', 'Johannesoffenbarung',
    'Apokalypse', 'Apokalypse des Johannes', 'Revelation', 'Revelations',
    'Revelation of John', 'Rev', 'Apk', 'Off', 'Apocalypse'),

  // Weitere in verschiedenen Bibelkanones überlieferte Bücher / Anhänge
  numbered(1, 'Esr', ['Esdras'], '1 Esr', '1 Esra', '1. Buch Esra', 'first Esdras'),
  numbered(2, 'Esr', ['Esdras'], '2 Esr', '2 Esra', 'second Esdras'),
  numbered(3, 'Esr', ['Esdras'], '3 Esr', '3 Esra', 'third Esdras'),
  numbered(4, 'Esr', ['Esdras'], '4 Esr', '4 Esra', 'fourth Esdras'),
  numbered(3, 'Makk', ['Makk','Makkabäer','Maccabees','Macc'],
    '3 Buch der Makkabäer'),
  numbered(4, 'Makk', ['Makk','Makkabäer','Maccabees','Macc'],
    '4 Buch der Makkabäer'),
  book('GebMan', 'Gebet des Manasse', 'Gebet Manasses', 'Prayer of Manasseh',
    'Prayer of Manasses', 'Manassegebet'),
  book('BrJer', 'Brief des Jeremia', 'Brief Jeremias', 'Letter of Jeremiah',
    'Epistle of Jeremiah', 'Jeremiasbrief')
];

const BOOK_BY_ABBR = new Map(BOOKS.map(entry => [entry.abbr, entry]));
const SINGLE_CHAPTER_BOOKS = new Set(['Obd','Phlm','2 Joh','3 Joh','Jud','BrJer','GebMan']);

// Akzente, Groß-/Kleinschreibung, Leerzeichen, Bindestriche und Punkte
// werden ignoriert. Deutsche Umlaut-Transkription wird doppelt indexiert:
//   Kön = Koen = Kon; Römer = Roemer = Romer.
function normalizeName(value, mode = 'expanded') {
  let s = String(value).toLowerCase().trim();
  s = s.replace(/^(iv|iii|ii|i)\s*\.?\s+(?=[a-zäöü])/i,
    (_match, roman) => String({i:1,ii:2,iii:3,iv:4}[roman.toLowerCase()]) + ' ');
  s = s.replace(/\b(erste|erster|erstes|ersten|first)\b/g, '1')
    .replace(/\b(zweite|zweiter|zweites|zweiten|second)\b/g, '2')
    .replace(/\b(dritte|dritter|drittes|dritten|third)\b/g, '3')
    .replace(/\b(vierte|vierter|viertes|vierten|fourth)\b/g, '4')
    .replace(/\b([1-4])(?:st|nd|rd|th)\b/g, '$1')
    .replace(/ß/g, 'ss');
  if (mode === 'expanded') {
    s = s.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue');
  }
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

const ALIAS_INDEX = new Map();
for (const entry of BOOKS) {
  for (const alias of entry.aliases) {
    for (const mode of ['expanded','simple']) {
      const key = normalizeName(alias, mode);
      if (!key) continue;
      if (!ALIAS_INDEX.has(key)) ALIAS_INDEX.set(key, new Set());
      ALIAS_INDEX.get(key).add(entry.abbr);
    }
  }
}

function leadingNumber(key) {
  return /^[1-4]/.test(key) ? key[0] : '';
}

// Damerau–Levenshtein: erlaubt auch vertauschte Nachbarbuchstaben.
function editDistance(a, b) {
  const d = Array.from({length: a.length + 1}, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) d[i][0] = i;
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] &&
          a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function findBook(rawName) {
  const variants = [...new Set([
    normalizeName(rawName, 'expanded'),
    normalizeName(rawName, 'simple')
  ])].filter(Boolean);

  // 1. Exakte, fest eingetragene Schreibweisen – haben immer Vorrang.
  for (const key of variants) {
    const match = ALIAS_INDEX.get(key);
    if (match && match.size === 1) {
      return {abbr: [...match][0], fuzzy: false};
    }
    if (match && match.size > 1) return null; // keine willkürliche Auswahl
  }

  // 2. Erst danach Fuzzy-Matching; nummerierte Bücher bleiben getrennt.
  // Bei sehr kurzen Namen wird KEIN unsicherer Tippfehler geraten.
  const scores = new Map();
  for (const input of variants) {
    if (input.length < 4) continue;
    const maxErrors = input.length < 6 ? 1 : input.length < 10 ? 2 : 3;
    for (const [alias, books] of ALIAS_INDEX.entries()) {
      if (leadingNumber(alias) !== leadingNumber(input)) continue;
      if (Math.abs(input.length - alias.length) > maxErrors) continue;
      const distance = editDistance(input, alias);
      if (distance > maxErrors || distance / Math.max(input.length, alias.length) > 0.29) continue;
      for (const abbr of books) {
        const old = scores.get(abbr);
        if (old === undefined || distance < old) scores.set(abbr, distance);
      }
    }
  }
  if (scores.size === 0) return null;
  const minScore = Math.min(...scores.values());
  const winners = [...scores].filter(([_abbr, distance]) => distance === minScore);
  if (winners.length !== 1) return null; // Zweifelsfälle nicht erraten
  return {abbr: winners[0][0], fuzzy: true};
}

function parseReference(input) {
  let text = String(input).trim();
  if (!text) return {error: 'Bitte eine Bibelstelle eingeben.'};

  // Optional ausgeschriebene Kapitel-/Vers-Bezeichnungen tolerieren.
  text = text.replace(/\b(?:kapitel|chapter|chap\.?|kap\.?)\s*/gi, '')
    .replace(/\b(?:verse|vers|v\.)\s*/gi, '')
    .replace(/\s+/g, ' ');

  // Akzeptiert z. B. Joh 3,16, Joh3:16, Johannes 3 16, 1. Mose 1.1.
  // Der Trenner zwischen Kapitel und Vers muss vorhanden sein.
  const full = text.match(/^(.+?)(\d{1,3})\s*[,.:;\/\s-]\s*(\d{1,3})\s*$/u);
  let rawBook, chapter, verse;
  if (full) {
    rawBook = full[1].trim();
    chapter = Number(full[2]);
    verse = Number(full[3]);
  } else {
    // Ein-Kapitel-Bücher können auch als "Jud 4" eingegeben werden.
    const short = text.match(/^(.+?)\s+(\d{1,3})\s*$/u);
    if (!short) return {error: 'Format: Buch Kapitel,Vers – z. B. Joh 3,16.'};
    rawBook = short[1].trim();
    chapter = 1;
    verse = Number(short[2]);
    const shortBook = findBook(rawBook);
    if (!shortBook || !SINGLE_CHAPTER_BOOKS.has(shortBook.abbr)) {
      return {error: 'Format: Buch Kapitel,Vers – z. B. Joh 3,16.'};
    }
  }
  // Ein eingegebener Versbereich (Joh 3,16-18) darf nicht so zerlegt
  // werden, dass die ersten Zahlen unbemerkt Teil des Buchnamens werden.
  // Nur eine führende Buchnummer (1 Mose, 2 Joh usw.) ist erlaubt.
  const bookWithoutOrdinal = rawBook.replace(/^\s*[1-5]\s*(?:\.|st|nd|rd|th)?\s*/i, '');
  if (/\d/.test(bookWithoutOrdinal)) {
    return {error: 'Bitte nur einen einzelnen Vers eingeben.'};
  }
  if (!Number.isInteger(chapter) || chapter < 1 ||
      !Number.isInteger(verse) || verse < 1) {
    return {error: 'Kapitel und Vers müssen größer als 0 sein.'};
  }
  const result = findBook(rawBook);
  if (!result) return {error: 'Bibelbuch nicht eindeutig erkannt. Bitte anders schreiben.'};
  return {book: result.abbr, chapter, verse, fuzzy: result.fuzzy};
}

function formatReference(item) {
  return `${item.book} ${item.chapter},${item.verse}`;
}

// Die JSON-Datei enthält numerische book_id-Werte und 31.171 Einzelverse.
// Der Index wird nur einmal erstellt; alle Verse teilen sich eine Textquelle.
let bibleIndex = null;
let bibleBooks = null;
let bibleState = 'loading';
let bibleSequence = null;
let biblePositions = null;
let bibleAbbrById = null;

function getVerseText(bookAbbr, chapter, verse) {
  if (!bibleIndex || !bibleBooks) return bibleState === 'error'
    ? 'SLT 2000 konnte nicht geladen werden.' : 'Bibeltext wird geladen …';
  const id = bibleBooks.get(bookAbbr);
  if (id === undefined) return 'Dieser Vers ist in der SLT 2000 nicht enthalten.';
  return bibleIndex.get(`${id}:${chapter}:${verse}`) ??
    'Dieser Vers ist in der SLT 2000 nicht enthalten.';
}

function hasVerse(bookAbbr, chapter, verse) {
  const id = bibleBooks?.get(bookAbbr);
  return id !== undefined && bibleIndex?.has(`${id}:${chapter}:${verse}`) === true;
}

function readBibleData(payload) {
  const books = payload?.tables?.book?.rows;
  const rows = payload?.tables?.verse?.rows;
  if (!Array.isArray(books) || !Array.isArray(rows) || !books.length || !rows.length) {
    throw new Error('Die Datei besitzt keine gültigen book-/verse-Tabellen.');
  }

  const bookIds = new Map();
  const seenIds = new Set();
  for (const row of books) {
    if (!Number.isInteger(row?.id) || typeof row.name !== 'string' || seenIds.has(row.id)) {
      throw new Error('Ungültige Buch-IDs in der SLT-2000-Datei.');
    }
    const found = findBook(row.name);
    if (!found || found.fuzzy || bookIds.has(found.abbr)) {
      throw new Error(`Bibelbuch nicht eindeutig zuordenbar: ${row.name}`);
    }
    seenIds.add(row.id);
    bookIds.set(found.abbr, row.id);
  }

  const index = new Map();
  for (const row of rows) {
    if (!seenIds.has(row?.book_id) || !Number.isInteger(row.chapter) || row.chapter < 1 ||
        !Number.isInteger(row.verse) || row.verse < 1 || typeof row.text !== 'string') {
      throw new Error('Ungültige Versdaten in der SLT-2000-Datei.');
    }
    const key = `${row.book_id}:${row.chapter}:${row.verse}`;
    if (index.has(key)) throw new Error(`Vers doppelt vorhanden: ${key}`);
    index.set(key, row.text);
  }
  // Kanonische Reihenfolge für mehrere Kontextverse; funktioniert
  // auch an Kapitel- und Buchgrenzen und bei unsortierten JSON-Zeilen.
  const sequence = rows.map(row => ({id: row.book_id, chapter: row.chapter, verse: row.verse}));
  sequence.sort((a, b) => a.id - b.id || a.chapter - b.chapter || a.verse - b.verse);
  const positions = new Map();
  sequence.forEach((current, i) => {
    positions.set(`${current.id}:${current.chapter}:${current.verse}`, i);
  });
  const abbrById = new Map([...bookIds].map(([abbr, id]) => [id, abbr]));
  return {bookIds, index, sequence, positions, abbrById};
}

function setBibleData(payload) {
  const parsed = readBibleData(payload);
  bibleBooks = parsed.bookIds;
  bibleIndex = parsed.index;
  bibleSequence = parsed.sequence;
  biblePositions = parsed.positions;
  bibleAbbrById = parsed.abbrById;
  bibleState = 'ready';
  document.getElementById('data-status').hidden = true;
  document.getElementById('data-recovery').hidden = true;
  document.getElementById('data-status').classList.remove('error');
  document.getElementById('search-enter').disabled = false;
  renderRoute();
}

function showBibleLoadError(reason) {
  bibleState = 'error';
  const status = document.getElementById('data-status');
  status.hidden = false;
  status.classList.add('error');
  status.textContent = `slt2000.json nicht geladen (${reason}). Datei neben index.html ablegen und über einen Webserver öffnen – oder unten manuell auswählen.`;
  document.getElementById('data-recovery').hidden = false;
  document.getElementById('search-enter').disabled = true;
  renderRoute();
}

async function loadBibleFile() {
  try {
    const response = await fetch(BIBLE_FILE);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    setBibleData(await response.json());
  } catch (error) {
    showBibleLoadError(error instanceof Error ? error.message : 'Lesefehler');
  }
}

const listView = document.getElementById('list-view');
const detailView = document.getElementById('detail-view');
const statisticsView = document.getElementById('statistics-view');
const statisticsContent = document.getElementById('statistics-content');
const statisticsBack = document.getElementById('statistics-back');
const verseDateSettings = document.getElementById('verse-date-settings');
const learningDateMessage = document.getElementById('learning-date-message');
const dateFields = [
  {key: 'learningStart', input: document.getElementById('setting-learning-start'), prefix: 'learning-start'},
  {key: 'learningEnd', input: document.getElementById('setting-learning-end'), prefix: 'learning-end'}
];
let statisticsReturnHash = '#liste';
const listElement = document.getElementById('verse-list');
const emptyState = document.getElementById('empty-state');
const countElement = document.getElementById('verse-count');
const inputElement = document.getElementById('verse-search');
const messageElement = document.getElementById('message');
const detailReference = document.getElementById('detail-reference');
const detailText = document.getElementById('detail-text');
const modeReadButton = document.getElementById('mode-read');
const modeInitialsButton = document.getElementById('mode-initials');
const modeWordByWordButton = document.getElementById('mode-word-by-word');
const modeInitialsHintButton = document.getElementById('mode-initials-hint');
const modeOriginalButton = document.getElementById('mode-original');
const originalView = document.getElementById('original-view');
const originalLabel = document.getElementById('original-label');
const originalLogosPassage = document.getElementById('original-logos-passage');
const originalText = document.getElementById('original-text');
const originalStatus = document.getElementById('original-status');
const originalRecovery = document.getElementById('original-recovery');
const originalChooseFile = document.getElementById('original-choose-file');
const originalJsonFile = document.getElementById('original-json-file');
const originalTranslation = document.getElementById('original-translation');
const wordByWordPractice = document.getElementById('word-by-word-practice');
const wordByWordWords = document.getElementById('word-by-word-words');
const wordByWordProgress = document.getElementById('word-by-word-progress');
const wordByWordRestart = document.getElementById('word-by-word-restart');
const initialsHintPractice = document.getElementById('initials-hint-practice');
const initialsHintText = document.getElementById('initials-hint-text');
const initialsHintToggle = document.getElementById('initials-hint-toggle');
const initialsHintSolution = document.getElementById('initials-hint-solution');
const learningPractice = document.getElementById('learning-practice');
const learningWordsElement = document.getElementById('learning-words');
const learningInput = document.getElementById('learning-input');
const learningProgress = document.getElementById('learning-progress');
const learningRestart = document.getElementById('learning-restart');
const searchButton = document.getElementById('search-enter');
const settingsDialog = document.getElementById('settings-dialog');
const darkModeToggle = document.getElementById('setting-dark-mode');
const playbackToggle = document.getElementById('setting-show-playback');
const imagesToggle = document.getElementById('setting-show-images');
const versesBeforeInput = document.getElementById('setting-verses-before');
const versesAfterInput = document.getElementById('setting-verses-after');
const detailPrevious = document.getElementById('detail-previous');
const detailNext = document.getElementById('detail-next');
const detailMedia = document.getElementById('detail-media');
const detailPlayback = document.getElementById('detail-playback');
const detailImageWrap = document.getElementById('detail-image-wrap');

/*
 * Lokale Medien: Der Dateiname entspricht exakt der sichtbaren Loccumer-Stelle,
 * z. B. "./media/1 Kor 5,5.mp3". Es gibt keine Verzeichnis-API im Browser;
 * deshalb prüfen wir die bekannten Endungen auf Existenz. Die Reihenfolge
 * ist die feste Priorität, wenn mehrere Dateien desselben Typs existieren.
 * Audio hat Vorrang vor Video; ein Bild kann zusätzlich gezeigt werden.
 * Der Browser bestimmt, welche Codecs er tatsächlich wiedergeben kann.
 */
const MEDIA_DIRECTORY = './media/';
const AUDIO_EXTENSIONS = [
  'mp3', 'm4a', 'aac', 'wav', 'wave', 'ogg', 'oga', 'opus', 'flac',
  'weba', 'aif', 'aiff', 'caf', 'wma', 'mid', 'midi'
];
const VIDEO_EXTENSIONS = [
  'mp4', 'webm', 'ogv', 'm4v', 'mov', 'mkv', 'avi', 'mpeg', 'mpg', '3gp'
];
const IMAGE_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg', 'apng', 'bmp',
  'heic', 'heif', 'tif', 'tiff', 'ico', 'jxl'
];
let mediaRenderId = 0;

function mediaFileUrl(reference, extension) {
  return `${MEDIA_DIRECTORY}${encodeURIComponent(reference)}.${extension}`;
}

// Lokale file://-Seiten dürfen fetch() je nach Browser nicht verwenden.
// Dort versuchen wir, die Dateien direkt mit den passenden Medien-Elementen
// zu laden; über HTTP(S) genügt für die Existenzprüfung ein HEAD-Request.
function probeLocalMedia(url, type) {
  return new Promise(resolve => {
    const element = type === 'image' ? new Image() : document.createElement(type);
    const success = type === 'image' ? 'load' : 'loadedmetadata';
    let finished = false;
    const finish = available => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      element.removeEventListener(success, onSuccess);
      element.removeEventListener('error', onError);
      if (type !== 'image') {
        element.removeAttribute('src');
        element.load();
      }
      resolve(available);
    };
    const onSuccess = () => finish(true);
    const onError = () => finish(false);
    const timeout = setTimeout(() => finish(false), 4500);
    element.addEventListener(success, onSuccess);
    element.addEventListener('error', onError);
    if (type !== 'image') element.preload = 'metadata';
    element.src = url;
    if (type !== 'image') element.load();
  });
}

async function mediaExists(url, type) {
  if (location.protocol === 'file:') return probeLocalMedia(url, type);
  try {
    let response = await fetch(url, {method: 'HEAD'});
    if (response.status === 405 || response.status === 501) {
      // Hosts ohne HEAD-Unterstützung: Inhalt mit kleinem Range-GET prüfen.
      response = await fetch(url, {
        method: 'GET', headers: {Range: 'bytes=0-0'}
      });
      // Bei Hosts ohne Range-Unterstützung keine ganze Mediendatei laden.
      if (response.body) await response.body.cancel();
    }
    if (!response.ok) return false;
    // Manche SPA-Hosts beantworten unbekannte Pfade mit index.html (HTTP 200).
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) return false;
    return true;
  } catch (_error) {
    return false;
  }
}

async function existingMediaFiles(reference, extensions, type) {
  // Parallel prüfen, aber die ursprüngliche Endungs-Priorität beibehalten.
  const matches = await Promise.all(extensions.map(async extension => {
    const url = mediaFileUrl(reference, extension);
    return await mediaExists(url, type) ? {url, type, extension} : null;
  }));
  return matches.filter(Boolean);
}

function updateDetailMediaVisibility() {
  detailMedia.hidden = detailPlayback.hidden && detailImageWrap.hidden;
}

// canPlayType prüft die Fähigkeiten des jeweiligen Browsers (wichtig auf iOS,
// das OGG je nach Codec/Browserversion nicht wiedergeben kann). Die Prüfung
// ist nur ein Hinweis: Ein echter Playback-Fehler wird zusätzlich abgefangen.
const MEDIA_MIME = {
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac',
  wav: 'audio/wav', wave: 'audio/wav', ogg: 'audio/ogg',
  oga: 'audio/ogg', opus: 'audio/ogg; codecs="opus"',
  flac: 'audio/flac', weba: 'audio/webm', aif: 'audio/aiff',
  aiff: 'audio/aiff', caf: 'audio/x-caf', wma: 'audio/x-ms-wma',
  mid: 'audio/midi', midi: 'audio/midi',
  mp4: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg',
  m4v: 'video/mp4', mov: 'video/quicktime', mkv: 'video/x-matroska',
  avi: 'video/x-msvideo', mpeg: 'video/mpeg', mpg: 'video/mpeg',
  '3gp': 'video/3gpp'
};

function browserCanPlay(candidate) {
  const mediaElement = document.createElement(candidate.type);
  const mime = MEDIA_MIME[candidate.extension];
  // Unbekannte Formate nicht vorab ausschließen: die echte Wiedergabe prüft der Player.
  return !mime || mediaElement.canPlayType(mime) !== '';
}

function showMediaWarning(candidate, reference) {
  detailPlayback.replaceChildren();
  if (!candidate) {
    detailPlayback.hidden = true;
    updateDetailMediaVisibility();
    return;
  }
  const warning = document.createElement('p');
  warning.className = 'media-warning';
  warning.append(document.createTextNode(
    `Die ${candidate.type === 'audio' ? 'Audio-' : 'Video-'}Datei (.${candidate.extension}) kann auf diesem Gerät nicht abgespielt werden. `
  ));
  const link = document.createElement('a');
  link.href = candidate.url;
  link.textContent = 'Datei öffnen';
  link.setAttribute('aria-label', `Mediendatei zu ${reference} öffnen`);
  warning.append(link);
  detailPlayback.append(warning);
  detailPlayback.hidden = false;
  updateDetailMediaVisibility();
}

function showMediaPlayer(candidates, reference, requestId) {
  if (requestId !== mediaRenderId) return;
  if (!candidates.length) {
    showMediaWarning(null, reference);
    return;
  }
  const playable = candidates.filter(browserCanPlay);
  // Nur nicht abspielbare Formate gefunden: Die Medien-Datei nicht still
  // verschwinden lassen, sondern kurz auf das Problem hinweisen.
  if (!playable.length) {
    showMediaWarning(candidates[0], reference);
    return;
  }
  let nextIndex = 0;
  const tryNext = () => {
    if (requestId !== mediaRenderId) return;
    if (nextIndex >= playable.length) {
      showMediaWarning(playable[0], reference);
      return;
    }
    const next = playable[nextIndex++];
    const player = document.createElement(next.type);
    player.controls = true;
    player.preload = 'metadata';
    player.setAttribute('aria-label',
      `${next.type === 'audio' ? 'Audio' : 'Video'} zu ${reference}`);
    if (next.type === 'video') player.playsInline = true;
    player.addEventListener('error', () => {
      // Fehler kann erst beim Drücken auf Play auftreten, vor allem in Safari.
      if (requestId === mediaRenderId && detailPlayback.contains(player)) tryNext();
    }, {once: true});
    detailPlayback.replaceChildren(player);
    detailPlayback.hidden = false;
    updateDetailMediaVisibility();
    player.src = next.url;
  };
  tryNext();
}

function showMediaImage(candidates, reference, requestId) {
  if (requestId !== mediaRenderId) return;
  const next = candidates.shift();
  if (!next) {
    detailImageWrap.replaceChildren();
    detailImageWrap.hidden = true;
    updateDetailMediaVisibility();
    return;
  }
  const image = document.createElement('img');
  image.alt = `Bild zu ${reference}`;
  image.decoding = 'async';
  image.addEventListener('load', () => {
    if (requestId !== mediaRenderId) return;
    detailImageWrap.replaceChildren(image);
    detailImageWrap.hidden = false;
    updateDetailMediaVisibility();
  }, {once: true});
  image.addEventListener('error', () => {
    if (requestId === mediaRenderId) showMediaImage(candidates, reference, requestId);
  }, {once: true});
  image.src = next.url;
}

function clearDetailMedia() {
  // Laufende Medien und Suchabfragen sofort beenden, sobald der Lernmodus startet.
  ++mediaRenderId;
  detailMedia.hidden = true;
  detailPlayback.hidden = true;
  detailImageWrap.hidden = true;
  detailPlayback.replaceChildren();
  detailImageWrap.replaceChildren();
}

function renderDetailMedia(reference) {
  clearDetailMedia();
  const requestId = mediaRenderId;

  // Medien nur für einen geöffneten Listeneintrag suchen, niemals für
  // sämtliche Bibelstellen oder für die Hauptliste.
  // Deaktivierte Medienarten werden weder gesucht noch geladen.
  if (learningMode !== 'read' || !settings.showPlayback && !settings.showImages) return;
  Promise.all([
    settings.showPlayback ? existingMediaFiles(reference, AUDIO_EXTENSIONS, 'audio') : Promise.resolve([]),
    settings.showPlayback ? existingMediaFiles(reference, VIDEO_EXTENSIONS, 'video') : Promise.resolve([]),
    settings.showImages ? existingMediaFiles(reference, IMAGE_EXTENSIONS, 'image') : Promise.resolve([])
  ]).then(([audioFiles, videoFiles, imageFiles]) => {
    if (requestId !== mediaRenderId) return; // Nutzer hat Vers oder Einstellung gewechselt
    if (settings.showPlayback) showMediaPlayer([...audioFiles, ...videoFiles], reference, requestId);
    if (settings.showImages) showMediaImage(imageFiles, reference, requestId);
  }).catch(() => { /* Fehlende / unzugängliche Medien bleiben unsichtbar. */ });
}

// 0 unterdrückt den jeweiligen Kontext. Ältere Einstellungen mit deaktiviertem
// Nachbarvers-Schalter werden auf 0/0 migriert (statt unerwartet 5/5 zu zeigen).
function parseVerseCount(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? Math.min(n, 9999) : fallback;
}

function loadSettings() {
  const defaults = {
    darkMode: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    showPlayback: true,
    showImages: true,
    versesBefore: 5,
    versesAfter: 5
  };
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return defaults;
    const oldCount = stored.showAdjacentVerses === false ? 0 : 5;
    return {
      darkMode: typeof stored.darkMode === 'boolean' ? stored.darkMode : defaults.darkMode,
      showPlayback: typeof stored.showPlayback === 'boolean' ? stored.showPlayback : true,
      showImages: typeof stored.showImages === 'boolean' ? stored.showImages : true,
      versesBefore: parseVerseCount(stored.versesBefore, oldCount),
      versesAfter: parseVerseCount(stored.versesAfter, oldCount)
    };
  } catch (_error) { return defaults; }
}

const settings = loadSettings();
function applySettings() {
  document.documentElement.dataset.theme = settings.darkMode ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',
    settings.darkMode ? '#181b20' : '#ffffff');
  darkModeToggle.checked = settings.darkMode;
  playbackToggle.checked = settings.showPlayback;
  imagesToggle.checked = settings.showImages;
  versesBeforeInput.value = settings.versesBefore;
  versesAfterInput.value = settings.versesAfter;
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
  catch (_error) { showMessage('Einstellungen konnten nicht gespeichert werden.', true); }
}
applySettings();

for (const trigger of document.querySelectorAll('.settings-trigger')) {
  trigger.addEventListener('click', () => {
    syncLearningDateSettings();
    settingsDialog.showModal();
  });
}
document.getElementById('settings-close').addEventListener('click', () => settingsDialog.close());
settingsDialog.addEventListener('click', event => {
  if (event.target === settingsDialog) settingsDialog.close();
});
darkModeToggle.addEventListener('change', () => {
  settings.darkMode = darkModeToggle.checked;
  applySettings();
  saveSettings();
});
// Änderungen wirken sofort in der geöffneten Einzelansicht. Alte Player werden
// entfernt und laufende Medienabfragen über mediaRenderId entwertet.
for (const [field, toggle] of [
  ['showPlayback', playbackToggle], ['showImages', imagesToggle]
]) {
  toggle.addEventListener('change', () => {
    settings[field] = toggle.checked;
    saveSettings();
    if (!detailView.hidden && learningMode === 'read') renderDetailMedia(detailReference.textContent);
  });
}
function updateVerseCountSetting(field, input) {
  // Leere oder ungültige Eingabe erst beim Verlassen des Felds korrigieren.
  if (input.value.trim() === '') return;
  const value = parseVerseCount(input.value, null);
  if (value === null) return;
  settings[field] = value;
  saveSettings();
  if (!detailView.hidden) renderAdjacentVerses();
}
for (const [field, input] of [
  ['versesBefore', versesBeforeInput], ['versesAfter', versesAfterInput]
]) {
  input.addEventListener('input', () => updateVerseCountSetting(field, input));
  input.addEventListener('change', () => {
    settings[field] = parseVerseCount(input.value, settings[field]);
    input.value = settings[field];
    saveSettings();
    if (!detailView.hidden) renderAdjacentVerses();
  });
}

// Kalendertage als ISO-Datum ohne Uhrzeit speichern. Alte Einträge bleiben leer.
function normalizeLearningDate(value) {
  if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? value : '';
}

function localToday() {
  const now = new Date();
  return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function learningDuration(item) {
  if (!item.learningStart || !item.learningEnd || item.learningEnd < item.learningStart) return null;
  // UTC-Differenz reiner Kalendertage: unabhängig von Sommer-/Winterzeit.
  return (Date.parse(item.learningEnd) - Date.parse(item.learningStart)) / 86400000;
}

function loadList() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(data)) return [];
    return data.filter(item => item && typeof item.id === 'string' &&
        BOOK_BY_ABBR.has(item.book) && Number.isInteger(item.chapter) &&
        item.chapter > 0 && Number.isInteger(item.verse) && item.verse > 0)
      .map(item => ({id: item.id, book: item.book, chapter: item.chapter,
        verse: item.verse, open: item.open === true,
        learningStart: normalizeLearningDate(item.learningStart),
        learningEnd: normalizeLearningDate(item.learningEnd)}));
  } catch (_error) {
    return [];
  }
}

let verses = loadList();

function saveList() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(verses));
    return true;
  } catch (_error) {
    showMessage('Lokale Speicherung ist in diesem Browser nicht verfügbar.', true);
    return false;
  }
}

function currentDateItem() {
  return detailView.hidden ? null : verses.find(item => item.id === activeDetailId);
}

function setLearningDateMessage(text = '') {
  learningDateMessage.textContent = text;
  learningDateMessage.hidden = !text;
}

function syncLearningDateSettings() {
  const item = currentDateItem();
  verseDateSettings.hidden = !item;
  for (const {key, input, prefix} of dateFields) {
    input.value = item?.[key] || '';
    document.getElementById(prefix + '-clear').disabled = !input.value;
  }
  setLearningDateMessage(item?.learningStart && item.learningEnd && item.learningEnd < item.learningStart
    ? 'Ende liegt vor dem Start. Dieser Zeitraum zählt nicht zur Lerndauer.' : '');
}

function updateLearningDate(field, value) {
  const item = currentDateItem();
  if (!item) return;
  const date = normalizeLearningDate(value);
  if (value && !date) {
    syncLearningDateSettings();
    setLearningDateMessage('Bitte ein gültiges Datum wählen.');
    return;
  }
  const previous = item[field];
  item[field] = date;
  const saved = saveList();
  if (!saved) item[field] = previous;
  syncLearningDateSettings();
  if (!saved) setLearningDateMessage('Datum konnte nicht gespeichert werden.');
}

for (const {key, input, prefix} of dateFields) {
  input.addEventListener('change', () => {
    if (input.validity.badInput) return;
    updateLearningDate(key, input.value);
  });
  document.getElementById(prefix + '-today').addEventListener('click', () => updateLearningDate(key, localToday()));
  document.getElementById(prefix + '-clear').addEventListener('click', () => {
    updateLearningDate(key, '');
    input.focus();
  });
}

// Einmalige, bewusst ausgelöste Massenbearbeitung. Keine Änderung der Listenreihenfolge.
function buildDateDistribution(items, start, end, order = 'reverse', finishLast = false) {
  if (!items.length || !normalizeLearningDate(start) || !normalizeLearningDate(end) || end < start) return [];
  const ordered = order === 'forward' ? [...items] : [...items].reverse();
  const first = Date.parse(start), day = 86400000;
  const span = (Date.parse(end) - first) / day;
  // Rundung auf Kalendertage verteilt auch ungerade Abstände gleichmässig.
  const starts = ordered.map((_, i) => new Date(first + day * Math.round(
    ordered.length === 1 ? 0 : i * span / (ordered.length - 1)
  )).toISOString().slice(0, 10));
  return ordered.map((item, i) => ({item, learningStart: starts[i],
    learningEnd: starts[i + 1] || (finishLast ? end : '')}));
}

const distributionDialog = document.getElementById('date-distribution-dialog');
const distributionStart = document.getElementById('distribution-start');
const distributionEnd = document.getElementById('distribution-end');
const distributionOrder = document.getElementById('distribution-order');
const distributionFinishLast = document.getElementById('distribution-finish-last');
const distributionSummary = document.getElementById('distribution-summary');
const distributionPreview = document.getElementById('distribution-preview');
const distributionRows = document.getElementById('distribution-rows');
const distributionFeedback = document.getElementById('distribution-feedback');
const distributionApply = document.getElementById('distribution-apply');
let distributionOpeningHash = '';
let distributionStorageSnapshot = null;
let distributionStorageReadable = false;

function distributionMessage(text = '', error = false) {
  distributionFeedback.textContent = text;
  distributionFeedback.classList.toggle('error', error);
  distributionFeedback.hidden = !text;
}

function distributionPlan() {
  return buildDateDistribution(verses, distributionStart.value, distributionEnd.value,
    distributionOrder.value, distributionFinishLast.checked);
}

function displayLearningDate(value) {
  return value ? value.split('-').reverse().join('.') : '—';
}

function renderDistributionPreview() {
  distributionMessage();
  distributionRows.replaceChildren();
  distributionPreview.hidden = true;
  distributionApply.disabled = true;
  const start = normalizeLearningDate(distributionStart.value);
  const end = normalizeLearningDate(distributionEnd.value);
  if (!verses.length) {
    distributionSummary.textContent = 'Noch keine Verse gespeichert.';
    return;
  }
  if (!start || !end || end < start) {
    distributionSummary.textContent = 'Bitte einen gültigen Zeitraum wählen. Der letzte Start darf nicht vor dem ersten Start liegen.';
    return;
  }
  const plan = distributionPlan();
  const changed = plan.filter(row => row.learningStart !== row.item.learningStart || row.learningEnd !== row.item.learningEnd);
  const overwritten = changed.filter(row => row.item.learningStart || row.item.learningEnd).length;
  const sameDay = plan.some((row, i) => i > 0 && row.learningStart === plan[i - 1].learningStart);
  const notes = [`${plan.length} ${plan.length === 1 ? 'Vers' : 'Verse'} · ${changed.length} geändert · ${overwritten} mit vorhandenen Lerndaten werden überschrieben.`];
  if (sameDay) notes.push('Der Zeitraum enthält zu wenige Tage für unterschiedliche Startdaten. Mehrere Verse starten deshalb am selben Tag.');
  if (plan.length === 1) notes.push('Bei nur einem Vers wird der erste Start verwendet.');
  if (!distributionFinishLast.checked) notes.push('Der letzte Vers bleibt ohne Enddatum.');
  if (!distributionStorageReadable) notes.push('Die lokale Speicherung ist nicht verfügbar.');
  distributionSummary.textContent = notes.join(' ');
  const fragment = document.createDocumentFragment();
  for (const row of plan) {
    const tr = document.createElement('tr');
    for (const value of [formatReference(row.item), displayLearningDate(row.learningStart), displayLearningDate(row.learningEnd)]) {
      const td = document.createElement('td');
      td.textContent = value;
      tr.append(td);
    }
    fragment.append(tr);
  }
  distributionRows.append(fragment);
  distributionPreview.hidden = false;
  distributionApply.disabled = !changed.length || !distributionStorageReadable;
}

function openDateDistribution() {
  distributionOpeningHash = location.hash;
  distributionStart.value = '2026-10-23';
  distributionEnd.value = localToday();
  distributionOrder.value = 'reverse';
  distributionFinishLast.checked = false;
  try {
    distributionStorageSnapshot = localStorage.getItem(STORAGE_KEY);
    distributionStorageReadable = true;
  } catch (_) { distributionStorageReadable = false; }
  renderDistributionPreview();
  settingsDialog.close();
  distributionDialog.showModal();
}

document.getElementById('open-date-distribution').addEventListener('click', openDateDistribution);
for (const input of [distributionStart, distributionEnd, distributionOrder, distributionFinishLast]) {
  input.addEventListener('change', renderDistributionPreview);
}
document.getElementById('distribution-today').addEventListener('click', () => {
  distributionEnd.value = localToday();
  renderDistributionPreview();
});
for (const id of ['distribution-close', 'distribution-cancel']) {
  document.getElementById(id).addEventListener('click', () => distributionDialog.close());
}
distributionDialog.addEventListener('close', () => {
  if (location.hash === distributionOpeningHash && !settingsDialog.open) {
    syncLearningDateSettings();
    settingsDialog.showModal();
    document.getElementById('open-date-distribution').focus();
  }
});
distributionApply.addEventListener('click', () => {
  const plan = distributionPlan();
  if (!plan.length || distributionApply.disabled) return;
  const changed = plan.filter(row => row.learningStart !== row.item.learningStart || row.learningEnd !== row.item.learningEnd);
  if (!changed.length) return;
  if (!window.confirm(`Lerndaten für ${changed.length} Verse übernehmen? Vorhandene Start- und Enddaten dieser Verse werden ersetzt.`)) return;
  try {
    if (localStorage.getItem(STORAGE_KEY) !== distributionStorageSnapshot) {
      distributionApply.disabled = true;
      distributionMessage('Die gespeicherte Liste wurde zwischenzeitlich geändert. Bitte die Anwendung neu laden und die Verteilung erneut öffnen.', true);
      return;
    }
  } catch (_) {
    distributionMessage('Lokale Speicherung ist nicht verfügbar.', true);
    return;
  }
  const previous = changed.map(({item}) => ({item, learningStart: item.learningStart, learningEnd: item.learningEnd}));
  for (const {item, learningStart, learningEnd} of changed) Object.assign(item, {learningStart, learningEnd});
  if (!saveList()) {
    for (const {item, learningStart, learningEnd} of previous) Object.assign(item, {learningStart, learningEnd});
    distributionMessage('Lerndaten konnten nicht gespeichert werden. Es wurden keine Änderungen übernommen.', true);
    return;
  }
  // saveList schreibt genau diese Darstellung in den lokalen Speicher.
  distributionStorageSnapshot = JSON.stringify(verses);
  syncLearningDateSettings();
  renderDistributionPreview();
  distributionMessage(`Lerndaten für ${changed.length} ${changed.length === 1 ? 'Vers' : 'Verse'} gespeichert.`);
});

document.getElementById('open-statistics').addEventListener('click', () => {
  settingsDialog.close();
  location.hash = '#statistiken';
});

function showMessage(text, error = false) {
  messageElement.textContent = text;
  messageElement.classList.toggle('error', error);
  messageElement.hidden = !text;
  inputElement.setAttribute('aria-invalid', error ? 'true' : 'false');
}

function actionButton(label, title, action, disabled = false, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.title = title;
  button.setAttribute('aria-label', title);
  button.className = className;
  button.disabled = disabled;
  button.addEventListener('click', action);
  return button;
}

function detailUrl(item) {
  return `#vers/${encodeURIComponent(item.id)}`;
}

// Verschieben mit Pointer Events statt HTML5-Drag-and-drop (funktioniert auch
// auf iOS/Android). Nur der Griff startet das Ziehen; Links bleiben klickbar.
const reorderStatus = document.getElementById('reorder-status');
let draggedVerse = null;
const reducedReorderMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const shiftAnimations = new WeakMap();

// FLIP: Erst die sichtbaren Positionen messen, dann das DOM umsortieren
// und die verdrängten Einträge sanft an ihren neuen Platz gleiten lassen.
// Nur die anderen Verse bewegen sich; der gezogene Vers bleibt am Pointer.
function moveVerseSmoothly(move) {
  if (reducedReorderMotion.matches) {
    move();
    return;
  }
  const otherRows = Array.from(listElement.children)
    .filter(row => row !== draggedVerse?.element);
  const previous = new Map(otherRows.map(row => [row, row.getBoundingClientRect().top]));

  // Bei schnellem Ziehen von der gerade sichtbaren Position aus weitergleiten.
  for (const row of otherRows) {
    shiftAnimations.get(row)?.cancel();
    shiftAnimations.delete(row);
  }
  move();
  for (const row of otherRows) {
    const distance = previous.get(row) - row.getBoundingClientRect().top;
    if (Math.abs(distance) < 1) continue;
    const animation = row.animate([
      { transform: `translate3d(0, ${distance}px, 0)` },
      { transform: 'translate3d(0, 0, 0)' }
    ], {
      duration: 175,
      easing: 'cubic-bezier(0.22, 0.70, 0.25, 1)'
    });
    shiftAnimations.set(row, animation);
    animation.onfinish = () => {
      if (shiftAnimations.get(row) === animation) shiftAnimations.delete(row);
    };
  }
}

function makeDragHandle(li, item, ref) {
  const handle = document.createElement('button');
  handle.type = 'button';
  handle.className = 'drag-handle';
  handle.title = `${ref} ziehen, um den Vers zu verschieben`;
  handle.setAttribute('aria-label', `${ref} verschieben`);
  handle.setAttribute('aria-keyshortcuts', 'Space ArrowUp ArrowDown Enter Escape');
  handle.setAttribute('aria-describedby', 'reorder-instructions reorder-status');
  handle.innerHTML = '<svg viewBox="0 0 18 24" aria-hidden="true" focusable="false"><circle cx="6" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="6" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>';
  handle.addEventListener('pointerdown', event => startPointerDrag(event, li, item.id));
  handle.addEventListener('keydown', event => onDragKeydown(event, li, item.id, ref));
  return handle;
}

function commitDomOrder() {
  const byId = new Map(verses.map(verse => [verse.id, verse]));
  verses = Array.from(listElement.children, li => byId.get(li.dataset.verseId))
    .filter(Boolean);
  saveList();
}

function restoreHandleFocus(id) {
  const li = Array.from(listElement.children)
    .find(element => element.dataset.verseId === id);
  li?.querySelector('.drag-handle')?.focus({preventScroll: true});
}

function stopPointerListeners() {
  window.removeEventListener('pointermove', onPointerDragMove);
  window.removeEventListener('pointerup', onPointerDragEnd);
  window.removeEventListener('pointercancel', onPointerDragCancel);
  window.removeEventListener('blur', onPointerDragCancel);
}

function cleanUpDrag() {
  const state = draggedVerse;
  if (!state) return;
  stopPointerListeners();
  if (state.scrollFrame != null) cancelAnimationFrame(state.scrollFrame);
  state.ghost?.remove();
  state.element.classList.remove('drag-placeholder', 'keyboard-dragging');
  document.body.classList.remove('dragging-verse');
  draggedVerse = null;
}

function announceReorder(text) {
  reorderStatus.textContent = text;
}

function startPointerDrag(event, element, id) {
  // Rechtsklick und zusätzliche Finger ignorieren.
  if (draggedVerse || event.button !== 0 || event.isPrimary === false) return;
  const rect = element.getBoundingClientRect();
  draggedVerse = {
    mode: 'pointer', pointerId: event.pointerId, element, id,
    startX: event.clientX, startY: event.clientY,
    pointerX: event.clientX, pointerY: event.clientY,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    rect, started: false, ghost: null, scrollFrame: null
  };
  window.addEventListener('pointermove', onPointerDragMove, {passive: false});
  window.addEventListener('pointerup', onPointerDragEnd);
  window.addEventListener('pointercancel', onPointerDragCancel);
  window.addEventListener('blur', onPointerDragCancel);
}

function liftPointerVerse(state) {
  const ghost = state.element.cloneNode(true);
  ghost.classList.remove('drag-placeholder');
  ghost.classList.add('verse-drag-ghost');
  ghost.removeAttribute('data-verse-id');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.querySelectorAll('a, button').forEach(node => { node.tabIndex = -1; });
  ghost.style.width = `${Math.min(state.rect.width, window.innerWidth - 16)}px`;
  document.body.append(ghost);
  state.ghost = ghost;
  state.started = true;
  state.element.classList.add('drag-placeholder');
  document.body.classList.add('dragging-verse');
  positionDragGhost(state);
}

function positionDragGhost(state) {
  if (!state.ghost) return;
  const width = state.ghost.getBoundingClientRect().width;
  const left = Math.max(8, Math.min(window.innerWidth - width - 8,
    state.pointerX - state.offsetX));
  const top = state.pointerY - state.offsetY;
  state.ghost.style.transform = reducedReorderMotion.matches
    ? `translate3d(${left}px, ${top}px, 0)`
    : `translate3d(${left}px, ${top}px, 0) rotate(-1.5deg) scale(1.035)`;
}

function insertAtPointer(pointerY) {
  const state = draggedVerse;
  if (!state || state.mode !== 'pointer' || !state.started) return;
  const siblings = Array.from(listElement.children)
    .filter(li => li !== state.element);
  for (const sibling of siblings) {
    // offsetTop bleibt auch während der FLIP-Animation an der Layoutposition.
    const middle = listElement.getBoundingClientRect().top +
      sibling.offsetTop + sibling.offsetHeight / 2;
    if (pointerY < middle) {
      if (state.element.nextElementSibling !== sibling) {
        moveVerseSmoothly(() => listElement.insertBefore(state.element, sibling));
      }
      return;
    }
  }
  if (listElement.lastElementChild !== state.element) {
    moveVerseSmoothly(() => listElement.append(state.element));
  }
}

function autoScrollDrag() {
  const state = draggedVerse;
  if (!state || state.mode !== 'pointer' || !state.started) return;
  state.scrollFrame = null;
  const edge = Math.min(85, Math.max(48, window.innerHeight * .13));
  const y = state.pointerY;
  let speed = 0;
  if (y < edge) speed = -Math.min(21, 4 + ((edge - y) / edge) * 17);
  if (y > window.innerHeight - edge) {
    speed = Math.min(21, 4 + ((y - (window.innerHeight - edge)) / edge) * 17);
  }
  if (speed !== 0) {
    window.scrollBy(0, speed);
    insertAtPointer(y);
    state.scrollFrame = requestAnimationFrame(autoScrollDrag);
  }
}

function onPointerDragMove(event) {
  const state = draggedVerse;
  if (!state || state.mode !== 'pointer' || event.pointerId !== state.pointerId) return;
  state.pointerX = event.clientX;
  state.pointerY = event.clientY;
  if (!state.started) {
    if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 5) return;
    liftPointerVerse(state);
  }
  event.preventDefault();
  positionDragGhost(state);
  insertAtPointer(state.pointerY);
  if (state.scrollFrame == null) {
    state.scrollFrame = requestAnimationFrame(autoScrollDrag);
  }
}

function onPointerDragEnd(event) {
  const state = draggedVerse;
  if (!state || state.mode !== 'pointer' || event.pointerId !== state.pointerId) return;
  const moved = state.started;
  if (moved) commitDomOrder();
  cleanUpDrag();
  if (moved) {
    // Nicht neu zeichnen: die kurzen Verschiebe-Animationen dürfen auslaufen.
    announceReorder('Vers verschoben. Neue Reihenfolge gespeichert.');
  }
}

function onPointerDragCancel() {
  if (!draggedVerse || draggedVerse.mode !== 'pointer') return;
  const wasDragging = draggedVerse.started;
  cleanUpDrag();
  if (wasDragging) renderList(); // nicht gespeicherte Position zurücksetzen
}

function finishKeyboardDrag(save) {
  const state = draggedVerse;
  if (!state || state.mode !== 'keyboard') return;
  if (save) commitDomOrder();
  const id = state.id;
  cleanUpDrag();
  if (!save) renderList(); // bei Abbruch die ursprüngliche Reihenfolge wiederherstellen
  restoreHandleFocus(id);
  announceReorder(save ? 'Neue Reihenfolge gespeichert.' : 'Verschieben abgebrochen.');
}

function onDragKeydown(event, element, id, ref) {
  const toggle = event.code === 'Space' || event.key === ' ' || event.key === 'Enter';
  if (toggle) {
    event.preventDefault();
    if (draggedVerse?.mode === 'keyboard' && draggedVerse.id === id) {
      finishKeyboardDrag(true);
    } else if (!draggedVerse) {
      draggedVerse = {mode: 'keyboard', element, id};
      element.classList.add('keyboard-dragging');
      announceReorder(`${ref} aufgenommen. Mit Pfeil hoch und runter verschieben, mit Enter ablegen, mit Escape abbrechen.`);
    }
    return;
  }
  if (!draggedVerse || draggedVerse.mode !== 'keyboard' || draggedVerse.id !== id) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    finishKeyboardDrag(false);
    return;
  }
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  if (event.key === 'ArrowUp' && element.previousElementSibling) {
    moveVerseSmoothly(() => listElement.insertBefore(element, element.previousElementSibling));
  } else if (event.key === 'ArrowDown' && element.nextElementSibling) {
    moveVerseSmoothly(() => listElement.insertBefore(element.nextElementSibling, element));
  }
  element.querySelector('.drag-handle')?.focus({preventScroll: true});
  element.scrollIntoView({block: 'nearest'});
  const position = Array.from(listElement.children).indexOf(element) + 1;
  announceReorder(`${ref}: Position ${position} von ${verses.length}.`);
}

document.addEventListener('keydown', event => {
  if (draggedVerse?.mode === 'keyboard' && event.key === 'Escape') {
    event.preventDefault();
    finishKeyboardDrag(false);
  }
});

function renderList() {
  if (draggedVerse) cleanUpDrag();
  countElement.textContent = `${verses.length} ${verses.length === 1 ? 'Vers' : 'Verse'}`;
  emptyState.hidden = verses.length > 0;
  document.getElementById('collapse-all').disabled = verses.length === 0;
  document.getElementById('expand-all').disabled = verses.length === 0;
  document.getElementById('clear-all').disabled = verses.length === 0;

  // Ein DOM-Fragment hält auch bei langen Listen die Neuzeichnung sparsam.
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < verses.length; index++) {
    const item = verses[index];
    const ref = formatReference(item);
    const li = document.createElement('li');
    li.className = 'verse-item';
    li.dataset.verseId = item.id;

    const row = document.createElement('div');
    row.className = 'verse-row';
    const link = document.createElement('a');
    link.className = 'verse-reference';
    link.href = detailUrl(item);
    link.textContent = ref;
    link.setAttribute('aria-label', `${ref} einzeln anzeigen`);
    row.append(link);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(
      actionButton(item.open ? '▾' : '▸',
        `${ref} ${item.open ? 'einklappen' : 'ausklappen'}`, () => {
          item.open = !item.open;
          saveList();
          renderList();
        }, false, 'toggle'),
      makeDragHandle(li, item, ref),
      actionButton('×', `${ref} löschen`, () => {
        verses.splice(index, 1);
        saveList();
        renderList();
      }, false, 'delete')
    );
    row.append(actions);
    li.append(row);

    if (item.open) {
      const textLink = document.createElement('a');
      textLink.className = 'verse-text';
      textLink.href = detailUrl(item);
      textLink.textContent = getVerseText(item.book, item.chapter, item.verse);
      textLink.setAttribute('aria-label', `${ref} einzeln anzeigen`);
      li.append(textLink);
    }
    fragment.append(li);
  }
  listElement.replaceChildren(fragment);
}

function renderAdjacentVerses() {
  // Beim Auswendiglernen niemals die benachbarten Verse als Lösungshinweis zeigen.
  // Das gilt auch, wenn die Einstellungen während des Lernens geändert werden.
  if (learningMode !== 'read') {
    detailPrevious.hidden = true;
    detailNext.hidden = true;
    return;
  }
  const match = location.hash.match(/^#vers\/(.+)$/);
  let id = '';
  if (match) {
    try { id = decodeURIComponent(match[1]); } catch (_error) { /* ungültiger Link */ }
  }
  const item = verses.find(entry => entry.id === id);
  const bookId = item && bibleBooks?.get(item.book);
  const position = bookId !== undefined && biblePositions
    ? biblePositions.get(`${bookId}:${item.chapter}:${item.verse}`) : undefined;

  const contexts = [
    [detailPrevious, settings.versesBefore, 'before'],
    [detailNext, settings.versesAfter, 'after']
  ];
  for (const [element, count, direction] of contexts) {
    if (position === undefined || count === 0 || !bibleSequence) {
      element.hidden = true;
      element.querySelector('.adjacent-text').textContent = '';
      continue;
    }
    const start = direction === 'before'
      ? Math.max(0, position - count) : position + 1;
    const end = direction === 'before'
      ? position : Math.min(bibleSequence.length, position + 1 + count);
    const text = bibleSequence.slice(start, end).map(row =>
      bibleIndex.get(`${row.id}:${row.chapter}:${row.verse}`)?.replace(/\s+/g, ' ').trim()
    ).filter(Boolean).join(' ');
    element.querySelector('.adjacent-text').textContent = text;
    element.hidden = !text;
  }
}


/*
 * Urtexte: Die BHS- und NA28-JSONs werden erst beim Öffnen des Modus
 * geladen. Die Buchnummern in diesen Dateien sind NICHT mit den SLT-IDs
 * identisch (vor allem im AT nach Nehemia). Die Tabellen werden anhand
 * des expliziten Kanons und der erwarteten Quellnummern zugeordnet.
 */
const BHS_BOOK_ORDER = [
  'Gen','Ex','Lev','Num','Dtn','Jos','Ri','Rut','1 Sam','2 Sam',
  '1 Kön','2 Kön','1 Chr','2 Chr','Esra','Neh','Est','Ijob','Ps',
  'Spr','Koh','Hld','Jes','Jer','Klgl','Ez','Dan','Hos','Joël',
  'Am','Obd','Jona','Mi','Nah','Hab','Zef','Hag','Sach','Mal'
];
const NA28_BOOK_ORDER = [
  'Mt','Mk','Lk','Joh','Apg','Röm','1 Kor','2 Kor','Gal','Eph',
  'Phil','Kol','1 Thess','2 Thess','1 Tim','2 Tim','Tit','Phlm',
  'Hebr','Jak','1 Petr','2 Petr','1 Joh','2 Joh','3 Joh','Jud','Offb'
];
const BHS_BOOK_NUMBERS = [
  10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,
  190,220,230,240,250,260,290,300,310,330,340,350,360,370,
  380,390,400,410,420,430,440,450,460
];
const NA28_BOOK_NUMBERS = NA28_BOOK_ORDER.map((_abbr, index) => 470 + index * 10);
const originalSources = {
  bhs: {name: 'BHS', filename: 'BHS.json', books: BHS_BOOK_ORDER,
    bookNumbers: BHS_BOOK_NUMBERS, state: 'idle', index: null, error: ''},
  na28: {name: 'NA28', filename: 'NA28.json', books: NA28_BOOK_ORDER,
    bookNumbers: NA28_BOOK_NUMBERS, state: 'idle', index: null, error: ''}
};
const OT_BOOKS = new Set(BHS_BOOK_ORDER);

// Strong-Nummern sind Metadaten und textkritische <f>-Zeichen keine Worte.
// <t> und <e> kennzeichnen dagegen echten griechischen Vers-Text.
// Nie innerHTML für Inhalte aus JSON verwenden.
function cleanOriginalText(value, sourceKey) {
  let text = value;
  if (sourceKey === 'bhs') {
    text = text.replace(/<s>[^<]*<\/s>/gi, '');
  } else {
    text = text.replace(/<f>[^<]*<\/f>/gi, '');
  }
  return text.replace(/<[^>]*>/g, '').replace(/\s+/gu, ' ').trim();
}

// Der Quelltext verwendet gelegentlich eine andere Verszählung als SLT 2000:
// z. B. Gen 32,1 = BHS Gen 31,55; Joel 3,1 = BHS Joel 2,28.
// Ein gemeinsamer Verslauf durch Blöcke mit geänderten Kapitelgrenzen
// vermeidet, dass nur wegen gleicher Nummer falsche Texte zusammenstehen.
// Fehlende/zusammengezogene Einzelverse werden nicht still erfunden.
function pairOriginalVerse(canonical, original, index, sourceAbbr) {
  const count = Math.min(canonical.length, original.length);
  for (let i = 0; i < count; i++) {
    const from = canonical[i];
    const to = original[i];
    index.set(`${sourceAbbr}:${from.chapter}:${from.verse}`, to);
  }
}

function alignOriginalBook(abbr, canonicalByChapter, originalByChapter, index, sourceKey) {
  const chapters = [...new Set([...canonicalByChapter.keys(), ...originalByChapter.keys()])]
    .sort((a, b) => a - b);
  if (abbr === 'Ps' && sourceKey === 'bhs') {
    // Die BHS-Datei fasst bei 62 Psalmen die separate SLT-Überschrift
    // (teils zwei Überschriftsverse) mit dem ersten Textvers zusammen.
    for (const chapter of chapters) {
      const slt = canonicalByChapter.get(chapter) || [];
      const bhs = originalByChapter.get(chapter) || [];
      const merged = Math.max(0, slt.length - bhs.length);
      for (let i = 0; i < slt.length; i++) {
        const row = bhs[Math.max(0, i - merged)];
        if (row) index.set(`${abbr}:${slt[i].chapter}:${slt[i].verse}`, row);
      }
    }
    return;
  }
  for (let i = 0; i < chapters.length;) {
    const current = chapters[i];
    const canonicalCount = (canonicalByChapter.get(current) || []).length;
    const originalCount = (originalByChapter.get(current) || []).length;
    if (canonicalCount === originalCount) {
      pairOriginalVerse(canonicalByChapter.get(current) || [],
        originalByChapter.get(current) || [], index, abbr);
      i++;
      continue;
    }
    // Zusammengehörige Kapitel mit verschobener Grenze bis zum Ausgleich
    // zusammenfassen. Bei einem tatsächlich fehlenden Vers danach wieder
    // ab Kapitelgrenze synchronisieren, statt alle Folgeverse zu verschieben.
    let delta = 0;
    let lastMismatch = i;
    let end = -1;
    for (let j = i; j < chapters.length; j++) {
      const c = chapters[j];
      const left = (canonicalByChapter.get(c) || []).length;
      const right = (originalByChapter.get(c) || []).length;
      delta += left - right;
      if (left !== right) lastMismatch = j;
      if (delta === 0) { end = j; break; }
    }
    if (end < 0) end = lastMismatch;
    const slt = [];
    const source = [];
    for (let j = i; j <= end; j++) {
      slt.push(...(canonicalByChapter.get(chapters[j]) || []));
      source.push(...(originalByChapter.get(chapters[j]) || []));
    }
    pairOriginalVerse(slt, source, index, abbr);
    // NA28 Apg 19,40 enthält auch den Text von SLT Apg 19,41.
    if (sourceKey === 'na28' && abbr === 'Apg' && current === 19 &&
        slt.length === source.length + 1) {
      index.set('Apg:19:41', source[source.length - 1]);
    }
    i = end + 1;
  }
}

function readOriginalData(payload, sourceKey) {
  const source = originalSources[sourceKey];
  const books = payload?.tables?.books?.rows;
  const verses = payload?.tables?.verses?.rows;
  if (!Array.isArray(books) || books.length !== source.books.length ||
      !Array.isArray(verses) || !verses.length) {
    throw new Error('Ungültige books-/verses-Tabellen.');
  }
  const names = new Map();
  for (let i = 0; i < books.length; i++) {
    if (books[i]?.book_number !== source.bookNumbers[i]) {
      throw new Error('Buchnummern passen nicht zum erwarteten Kanon.');
    }
    names.set(books[i].book_number, source.books[i]);
  }
  const originalByBook = new Map(source.books.map(abbr => [abbr, new Map()]));
  const seen = new Set();
  for (const verse of verses) {
    const abbr = names.get(verse?.book_number);
    if (!abbr || !Number.isInteger(verse.chapter) || verse.chapter < 1 ||
        !Number.isInteger(verse.verse) || verse.verse < 1 || typeof verse.text !== 'string') {
      throw new Error('Ungültige Urtext-Versdaten.');
    }
    const key = `${abbr}:${verse.chapter}:${verse.verse}`;
    if (seen.has(key)) throw new Error(`Vers doppelt vorhanden: ${key}`);
    seen.add(key);
    const byChapter = originalByBook.get(abbr);
    if (!byChapter.has(verse.chapter)) byChapter.set(verse.chapter, []);
    byChapter.get(verse.chapter).push({
      chapter: verse.chapter, verse: verse.verse,
      text: cleanOriginalText(verse.text, sourceKey)
    });
  }
  for (const byChapter of originalByBook.values()) {
    for (const rows of byChapter.values()) rows.sort((a, b) => a.verse - b.verse);
  }
  const canonicalByBook = new Map(source.books.map(abbr => [abbr, new Map()]));
  for (const row of bibleSequence) {
    const abbr = bibleAbbrById.get(row.id);
    const chapters = canonicalByBook.get(abbr);
    if (!chapters) continue;
    if (!chapters.has(row.chapter)) chapters.set(row.chapter, []);
    chapters.get(row.chapter).push(row);
  }
  const index = new Map();
  for (const abbr of source.books) {
    alignOriginalBook(abbr, canonicalByBook.get(abbr),
      originalByBook.get(abbr), index, sourceKey);
  }
  return index;
}

async function loadOriginalFile(sourceKey) {
  const source = originalSources[sourceKey];
  if (source.state === 'ready' || source.state === 'loading') return;
  source.state = 'loading';
  source.error = '';
  renderOriginalVerse();
  try {
    const response = await fetch(ORIGINAL_FILES[sourceKey]);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const index = readOriginalData(await response.json(), sourceKey);
    source.index = index;
    source.state = 'ready';
  } catch (error) {
    source.state = 'error';
    source.error = error instanceof Error ? error.message : 'Lesefehler';
  }
  renderOriginalVerse();
}

// Logos erwartet englische Buchbezeichner, nicht die Loccumer Kürzel.
const LOGOS_BOOKS = {
  Gen: 'Ge', Ex: 'Ex', Lev: 'Le', Num: 'Nu', Dtn: 'Dt', Jos: 'Jos',
  Ri: 'Jdg', Rut: 'Ru', '1 Sam': '1Sa', '2 Sam': '2Sa',
  '1 Kön': '1Ki', '2 Kön': '2Ki', '1 Chr': '1Ch', '2 Chr': '2Ch',
  Esra: 'Ezr', Neh: 'Ne', Est: 'Es', Ijob: 'Job', Ps: 'Ps', Spr: 'Pr',
  Koh: 'Ec', Hld: 'So', Jes: 'Is', Jer: 'Je', Klgl: 'La', Ez: 'Eze',
  Dan: 'Da', Hos: 'Ho', 'Joël': 'Joe', Am: 'Am', Obd: 'Ob', Jona: 'Jon',
  Mi: 'Mic', Nah: 'Na', Hab: 'Hab', Zef: 'Zep', Hag: 'Hag', Sach: 'Zec', Mal: 'Mal',
  Mt: 'Mt', Mk: 'Mk', Lk: 'Lk', Joh: 'Jn', Apg: 'Ac', 'Röm': 'Ro',
  '1 Kor': '1Co', '2 Kor': '2Co', Gal: 'Ga', Eph: 'Eph', Phil: 'Php', Kol: 'Col',
  '1 Thess': '1Th', '2 Thess': '2Th', '1 Tim': '1Ti', '2 Tim': '2Ti',
  Tit: 'Tt', Phlm: 'Phm', Hebr: 'Heb', Jak: 'Jas', '1 Petr': '1Pe', '2 Petr': '2Pe',
  '1 Joh': '1Jn', '2 Joh': '2Jn', '3 Joh': '3Jn', Jud: 'Jud', Offb: 'Re',
  Tob: 'Tob', Jdt: 'Jdt', '1 Makk': '1Macc', '2 Makk': '2Macc',
  Weish: 'Wis', Sir: 'Sir', Bar: 'Bar', '1 Esr': '1Esd', '2 Esr': '2Esd',
  '3 Esr': '3Esd', '4 Esr': '4Esd', '3 Makk': '3Macc', '4 Makk': '4Macc',
  GebMan: 'PrMan', BrJer: 'EpJer'
};

function logosGuideUrl(params) {
  const url = new URL('https://ref.ly/logos4/Guide');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url.href;
}

function logosPassageUrl(item) {
  const book = LOGOS_BOOKS[item.book];
  if (!book) return null;
  return logosGuideUrl({t: 'Passage Guide', ref: `Bible.${book}${item.chapter}.${item.verse}`});
}

function renderOriginalVerse() {
  if (learningMode !== 'original' || detailView.hidden) return;
  const item = verses.find(entry => entry.id === activeDetailId);
  if (!item) return;
  const sourceKey = OT_BOOKS.has(item.book) ? 'bhs' : 'na28';
  const source = originalSources[sourceKey];
  const isHebrew = sourceKey === 'bhs';
  originalText.lang = isHebrew ? 'he' : 'grc';
  originalText.dir = isHebrew ? 'rtl' : 'ltr';
  originalLabel.textContent = `${isHebrew ? 'Hebräisch' : 'Griechisch'} · ${source.name}`;
  originalTranslation.textContent = getVerseText(item.book, item.chapter, item.verse);
  const passageUrl = logosPassageUrl(item);
  originalLogosPassage.hidden = !passageUrl;
  if (passageUrl) {
    originalLogosPassage.href = passageUrl;
    originalLogosPassage.title = `Bibelstellen-Assistent in Logos: ${formatReference(item)}`;
  } else {
    originalLogosPassage.removeAttribute('href');
  }
  originalText.replaceChildren();
  originalText.hidden = true;
  originalStatus.hidden = true;
  originalStatus.classList.remove('error');
  originalRecovery.hidden = true;
  if (source.state === 'idle') {
    originalStatus.textContent = `${source.name} wird geladen …`;
    originalStatus.hidden = false;
    void loadOriginalFile(sourceKey);
  } else if (source.state === 'loading') {
    originalStatus.textContent = `${source.name} wird geladen …`;
    originalStatus.hidden = false;
  } else if (source.state === 'error') {
    originalStatus.textContent = `${source.filename} konnte nicht geladen werden (${source.error}). Datei neben index.html ablegen oder hier auswählen.`;
    originalStatus.classList.add('error');
    originalStatus.hidden = false;
    originalChooseFile.textContent = `${source.filename} auswählen`;
    originalRecovery.hidden = false;
  } else {
    const result = source.index.get(`${item.book}:${item.chapter}:${item.verse}`);
    if (!result?.text) {
      originalStatus.textContent = `Für diese Stelle ist im ${source.name}-Datensatz kein eigener Urtextvers vorhanden.`;
      originalStatus.hidden = false;
      return;
    }
    if (result.chapter !== item.chapter || result.verse !== item.verse) {
      originalLabel.textContent += ` (${item.book} ${result.chapter},${result.verse})`;
    }
    originalText.textContent = result.text;
    originalText.hidden = false;
  }
}

originalChooseFile.addEventListener('click', () => originalJsonFile.click());
originalJsonFile.addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const item = verses.find(entry => entry.id === activeDetailId);
  if (!item) return;
  const key = OT_BOOKS.has(item.book) ? 'bhs' : 'na28';
  const source = originalSources[key];
  try {
    const index = readOriginalData(JSON.parse(await file.text()), key);
    source.index = index;
    source.state = 'ready';
    source.error = '';
  } catch (error) {
    source.error = error instanceof Error ? error.message : 'Ungültige JSON-Datei';
    source.state = 'error';
  } finally {
    event.target.value = '';
    renderOriginalVerse();
  }
});

/*
 * Lernmodi: Alle arbeiten mit den Wörtern des Originalverses.
 * Satzzeichen und Zwischenräume werden beim Aufdecken automatisch übernommen.
 * Die Übungsfortschritte sind flüchtig und werden beim Wechsel des Modus zurückgesetzt.
 */
const INITIAL_WORD_PATTERN = /[\p{L}\p{M}\p{N}]+(?:['’\-‐‑][\p{L}\p{M}\p{N}]+)*/gu;
let activeDetailId = null;
let learningMode = 'read';
let learningSourceText = '';
let learningWordMatches = [];
let learningIndex = 0;
let learningCurrentMistake = false;
let learningErrors = [];
let wordRevealIndex = 0;

function parseLearningWords(text) {
  return Array.from(text.matchAll(INITIAL_WORD_PATTERN), match => ({
    start: match.index,
    end: match.index + match[0].length,
    word: match[0],
    initial: Array.from(match[0])[0].normalize('NFC').toLocaleLowerCase('de-DE')
  }));
}

function resetLearningWords() {
  learningSourceText = detailText.textContent;
  learningWordMatches = parseLearningWords(learningSourceText);
}

function revealedWordsFragment(count, errors = []) {
  const fragment = document.createDocumentFragment();
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const current = learningWordMatches[i];
    fragment.append(document.createTextNode(learningSourceText.slice(cursor, current.start)));
    const span = document.createElement('span');
    span.textContent = current.word;
    if (errors[i]) span.className = 'word-mistake';
    fragment.append(span);
    cursor = current.end;
  }
  // Nach dem letzten aufgedeckten Wort erscheinen auch folgende Satzzeichen.
  if (count) {
    const upcoming = learningWordMatches[count];
    fragment.append(document.createTextNode(
      learningSourceText.slice(cursor, upcoming ? upcoming.start : undefined)
    ));
  }
  return fragment;
}

// Anfangsbuchstaben tippen: Nur der erste Buchstabe des nächsten Wortes zählt.
// Ein Fehlversuch wird erst sichtbar, wenn das Wort korrekt aufgedeckt wird.
function resetLearningPractice() {
  resetLearningWords();
  learningIndex = 0;
  learningCurrentMistake = false;
  learningErrors = [];
  learningInput.value = '';
  renderLearningPractice();
}

function renderLearningPractice() {
  learningWordsElement.replaceChildren(revealedWordsFragment(learningIndex, learningErrors));
  const total = learningWordMatches.length;
  const done = learningIndex === total;
  learningProgress.textContent = done
    ? `Geschafft – ${total} ${total === 1 ? 'Wort' : 'Wörter'}`
    : `${learningIndex} / ${total} Wörter`;
  learningInput.hidden = done;
  learningRestart.hidden = !done;
}

// Wort für Wort: Ein Tap/Klick auf die Seite deckt das nächste Wort mitsamt
// Satzzeichen auf. Bedienknöpfe, Einstellungen und Links bleiben unberührt.
function resetWordByWordPractice() {
  resetLearningWords();
  wordRevealIndex = 0;
  renderWordByWordPractice();
}

function renderWordByWordPractice() {
  wordByWordWords.replaceChildren(revealedWordsFragment(wordRevealIndex));
  const total = learningWordMatches.length;
  const done = wordRevealIndex === total;
  wordByWordProgress.textContent = done
    ? `Geschafft – ${total} ${total === 1 ? 'Wort' : 'Wörter'}`
    : `${wordRevealIndex} / ${total} Wörter · Tippen zum Aufdecken`;
  wordByWordRestart.hidden = !done;
}

function revealNextWord() {
  if (learningMode !== 'word-by-word' || detailView.hidden) return;
  if (wordRevealIndex >= learningWordMatches.length) return;
  wordRevealIndex += 1;
  renderWordByWordPractice();
  if (wordRevealIndex === learningWordMatches.length) {
    wordByWordRestart.focus({preventScroll: true});
  }
}

// Auch ein Tap auf freie Fläche neben / unter dem Text funktioniert.
// Interaktive Elemente dürfen dabei nicht versehentlich eine Aufdeckung auslösen.
document.addEventListener('click', event => {
  if (learningMode !== 'word-by-word' || detailView.hidden || settingsDialog.open) return;
  if (event.target instanceof Element && event.target.closest(
    'button, a, input, textarea, select, summary, dialog, [role="button"]'
  )) return;
  revealNextWord();
});

// Ohne sichtbaren "Nächstes Wort"-Knopf auch mit der Tastatur bedienbar.
wordByWordPractice.addEventListener('keydown', event => {
  if (event.target !== wordByWordPractice) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    revealNextWord();
  }
});
wordByWordRestart.addEventListener('click', () => {
  resetWordByWordPractice();
  wordByWordPractice.focus({preventScroll: true});
});

// Anfangsbuchstaben anzeigen: Der vollständige Vers bleibt verborgen;
// die Initialen und Originalsatzzeichen dienen als Gedächtnisstütze.
function initialLettersPreview(text) {
  let position = 0;
  let preview = '';
  for (const match of parseLearningWords(text)) {
    preview += text.slice(position, match.start);
    preview += Array.from(match.word)[0];
    position = match.end;
  }
  return preview + text.slice(position);
}

function resetInitialsHintPractice() {
  const text = detailText.textContent;
  initialsHintText.textContent = initialLettersPreview(text);
  initialsHintSolution.textContent = text;
  initialsHintSolution.hidden = true;
  initialsHintToggle.textContent = 'Text anzeigen';
  initialsHintToggle.setAttribute('aria-expanded', 'false');
}

initialsHintToggle.addEventListener('click', () => {
  if (learningMode !== 'initials-hint') return;
  const show = initialsHintSolution.hidden;
  initialsHintSolution.hidden = !show;
  initialsHintToggle.textContent = show ? 'Text verbergen' : 'Text anzeigen';
  initialsHintToggle.setAttribute('aria-expanded', String(show));
});

function setLearningMode(mode, refreshMedia = true) {
  if (!['read', 'initials', 'word-by-word', 'initials-hint', 'original'].includes(mode)) return;
  if (mode !== 'read' && bibleState !== 'ready') return;
  const previousMode = learningMode;
  learningMode = mode;
  modeReadButton.setAttribute('aria-pressed', String(mode === 'read'));
  modeInitialsButton.setAttribute('aria-pressed', String(mode === 'initials'));
  modeWordByWordButton.setAttribute('aria-pressed', String(mode === 'word-by-word'));
  modeInitialsHintButton.setAttribute('aria-pressed', String(mode === 'initials-hint'));
  modeOriginalButton.setAttribute('aria-pressed', String(mode === 'original'));
  detailText.hidden = mode !== 'read';
  learningPractice.hidden = mode !== 'initials';
  wordByWordPractice.hidden = mode !== 'word-by-word';
  initialsHintPractice.hidden = mode !== 'initials-hint';
  originalView.hidden = mode !== 'original';
  if (mode === 'original') renderOriginalVerse();
  // Nachbarverse und Medien sind ausschließlich im Lesemodus sichtbar.
  renderAdjacentVerses();
  if (mode !== 'read') clearDetailMedia();
  else if (refreshMedia && previousMode !== 'read' && !detailView.hidden) {
    renderDetailMedia(detailReference.textContent);
  }
  if (mode === 'initials') {
    resetLearningPractice();
    // Ein direkter Knopfdruck erlaubt auch auf iOS das Öffnen der Tastatur.
    learningInput.focus({preventScroll: true});
  } else if (mode === 'word-by-word') {
    resetWordByWordPractice();
    wordByWordPractice.focus({preventScroll: true});
  } else if (mode === 'initials-hint') {
    resetInitialsHintPractice();
  }
}

modeReadButton.addEventListener('click', () => setLearningMode('read'));
modeInitialsButton.addEventListener('click', () => setLearningMode('initials'));
modeWordByWordButton.addEventListener('click', () => setLearningMode('word-by-word'));
modeInitialsHintButton.addEventListener('click', () => setLearningMode('initials-hint'));
modeOriginalButton.addEventListener('click', () => setLearningMode('original'));
learningRestart.addEventListener('click', () => {
  resetLearningPractice();
  learningInput.focus({preventScroll: true});
});

function handleLearningCharacters(value) {
  for (const raw of Array.from(value.normalize('NFC'))) {
    if (!/[\p{L}\p{N}]/u.test(raw) || learningIndex >= learningWordMatches.length) continue;
    const expected = learningWordMatches[learningIndex].initial;
    if (raw.toLocaleLowerCase('de-DE') === expected) {
      learningErrors.push(learningCurrentMistake);
      learningIndex += 1;
      learningCurrentMistake = false;
      renderLearningPractice();
    } else {
      learningCurrentMistake = true;
    }
  }
}
learningInput.addEventListener('input', event => {
  if (event.isComposing) return;
  const value = learningInput.value;
  learningInput.value = '';
  handleLearningCharacters(value);
});
learningInput.addEventListener('compositionend', () => {
  const value = learningInput.value;
  learningInput.value = '';
  handleLearningCharacters(value);
});

// Globale Statistiken: unabhängig von Bibeltexten und ohne externe Bibliotheken.
function collectStatistics(items) {
  const totals = {total: items.length, started: 0, ended: 0, open: 0, none: 0, endOnly: 0, invalid: 0};
  const months = new Map(), books = new Map(), durations = [];
  function countMonth(date, field) {
    if (!date) return;
    const key = date.slice(0, 7);
    if (!months.has(key)) months.set(key, {started: 0, ended: 0});
    months.get(key)[field]++;
  }
  for (const item of items) {
    const start = item.learningStart, end = item.learningEnd;
    if (start) totals.started++;
    if (end) totals.ended++;
    if (start && !end) totals.open++;
    if (!start && !end) totals.none++;
    if (!start && end) totals.endOnly++;
    if (start && end && end < start) totals.invalid++;
    countMonth(start, 'started');
    countMonth(end, 'ended');
    books.set(item.book, (books.get(item.book) || 0) + 1);
    const duration = learningDuration(item);
    if (duration !== null) durations.push(duration);
  }
  return {totals, months, books, durations};
}

function statisticsElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function statisticsSection(title, description) {
  const section = statisticsElement('section', 'statistics-section');
  section.append(statisticsElement('h2', '', title), statisticsElement('p', 'statistics-note', description));
  statisticsContent.append(section);
  return section;
}

function statisticsBar(value, max, kind) {
  const row = statisticsElement('div', 'statistics-bar-line');
  const track = statisticsElement('div', 'statistics-track');
  const bar = statisticsElement('div', `statistics-bar ${kind}`);
  bar.style.width = `${max > 0 ? value / max * 100 : 0}%`;
  track.setAttribute('aria-hidden', 'true');
  track.append(bar);
  row.append(track, statisticsElement('span', 'statistics-value', String(value)));
  return row;
}

function statisticsBars(section, rows, max, kind = 'bar-neutral') {
  const chart = statisticsElement('div', 'statistics-chart');
  for (const [label, value, color] of rows) {
    const row = statisticsElement('div', 'statistics-chart-row');
    row.append(statisticsElement('span', 'statistics-label', label), statisticsBar(value, max, color || kind));
    chart.append(row);
  }
  section.append(chart);
}

function renderStatistics() {
  const {totals: t, months, books, durations} = collectStatistics(verses);
  statisticsContent.replaceChildren();
  const number = new Intl.NumberFormat('de-CH', {maximumFractionDigits: 1});
  const mean = durations.length ? number.format(durations.reduce((a, b) => a + b, 0) / durations.length) + ' Tage' : '–';
  const percent = t.total ? Math.round(t.ended / t.total * 100) : 0;
  const metrics = statisticsElement('div', 'statistics-metrics');
  for (const [label, value] of [
    ['Gespeicherte Verse', t.total], ['Mit Startdatum', t.started],
    ['In Arbeit', t.open], ['Mit Enddatum', t.ended],
    ['Abgeschlossen', t.total ? `${percent} %` : '–'], ['Ø Lerndauer', mean]
  ]) {
    const metric = statisticsElement('div', 'statistics-metric');
    metric.append(statisticsElement('strong', '', String(value)), statisticsElement('span', '', label));
    metrics.append(metric);
  }
  statisticsContent.append(metrics);
  if (!t.total) {
    statisticsContent.append(statisticsElement('p', 'empty', 'Noch keine Verse gespeichert. Füge in der Übersicht Verse hinzu.'));
    return;
  }
  const status = statisticsSection('Lernstatus', 'Ein Enddatum markiert einen Vers als abgeschlossen, auch wenn kein Startdatum gesetzt ist.');
  statisticsBars(status, [
    ['Ohne Lerndaten', t.none, 'bar-neutral'], ['In Arbeit', t.open, 'bar-start'],
    ['Abgeschlossen', t.ended, 'bar-end']
  ], t.total);

  const history = statisticsSection('Starts und Abschlüsse pro Monat', 'Alle Monate mit eingetragenen Lerndaten, chronologisch. Monate ohne Einträge werden ausgelassen.');
  if (!months.size) history.append(statisticsElement('p', 'empty', 'Noch keine Start- oder Enddaten eingetragen.'));
  else {
    const legend = statisticsElement('div', 'statistics-legend');
    for (const [label, kind] of [['Starts', 'bar-start'], ['Abschlüsse', 'bar-end']]) {
      const item = statisticsElement('span', 'statistics-legend-item');
      item.append(statisticsElement('span', `statistics-swatch ${kind}`), document.createTextNode(label));
      legend.append(item);
    }
    history.append(legend);
    const sorted = [...months].sort(([a], [b]) => a.localeCompare(b));
    const max = sorted.reduce((n, [, v]) => Math.max(n, v.started, v.ended), 1);
    const chart = statisticsElement('div', 'statistics-chart');
    const formatter = new Intl.DateTimeFormat('de-CH', {month: 'short', year: 'numeric', timeZone: 'UTC'});
    for (const [key, value] of sorted) {
      const row = statisticsElement('div', 'statistics-chart-row');
      const bars = statisticsElement('div', 'statistics-paired-bars');
      const start = statisticsBar(value.started, max, 'bar-start');
      const end = statisticsBar(value.ended, max, 'bar-end');
      start.prepend(statisticsElement('span', 'sr-only', 'Starts: '));
      end.prepend(statisticsElement('span', 'sr-only', 'Abschlüsse: '));
      bars.append(start, end);
      row.append(statisticsElement('span', 'statistics-label', formatter.format(new Date(key + '-01T00:00:00Z'))), bars);
      chart.append(row);
    }
    history.append(chart);
  }

  const duration = statisticsSection('Lerndauer', `${durations.length} Verse mit gültigem Start- und Enddatum. Kalendertage zwischen den Daten; am selben Tag = 0 Tage.`);
  if (!durations.length) duration.append(statisticsElement('p', 'empty', 'Noch keine vollständigen, gültigen Lernzeiträume.'));
  else {
    const buckets = [0, 0, 0, 0, 0, 0];
    for (const d of durations) buckets[d === 0 ? 0 : d <= 3 ? 1 : d <= 7 ? 2 : d <= 14 ? 3 : d <= 30 ? 4 : 5]++;
    statisticsBars(duration, ['0 Tage', '1–3 Tage', '4–7 Tage', '8–14 Tage', '15–30 Tage', '31+ Tage'].map((label, i) => [label, buckets[i]]), Math.max(...buckets), 'bar-end');
  }
  if (t.endOnly || t.invalid) duration.append(statisticsElement('p', 'statistics-note', `Nicht in der Lerndauer enthalten: ${t.endOnly} ohne Startdatum, ${t.invalid} mit Ende vor Start.`));

  const distribution = statisticsSection('Verse pro Bibelbuch', 'Verteilung aller gespeicherten Einträge, unabhängig vom Lernstatus.');
  const bookRows = [...books].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'));
  statisticsBars(distribution, bookRows, bookRows[0][1]);
}

function renderRoute() {
  if (distributionDialog.open && location.hash !== distributionOpeningHash) distributionDialog.close();
  if (location.hash === '#statistiken') {
    const entering = statisticsView.hidden;
    if (entering) {
      if (settingsDialog.open) settingsDialog.close();
      if (!detailView.hidden && activeDetailId) statisticsReturnHash = `#vers/${encodeURIComponent(activeDetailId)}`;
      else statisticsReturnHash = '#liste';
      activeDetailId = null;
      setLearningMode('read', false);
      clearDetailMedia();
    }
    listView.hidden = true;
    detailView.hidden = true;
    statisticsView.hidden = false;
    statisticsBack.href = statisticsReturnHash;
    renderStatistics();
    document.title = 'Statistiken – Verse2Brain';
    if (entering) {
      window.scrollTo(0, 0);
      document.getElementById('statistics-title').focus({preventScroll: true});
    }
    return;
  }
  statisticsView.hidden = true;
  const match = location.hash.match(/^#vers\/(.+)$/);
  if (match) {
    let id;
    try { id = decodeURIComponent(match[1]); }
    catch (_error) { id = ''; }
    const item = verses.find(entry => entry.id === id);
    if (item) {
      listView.hidden = true;
      detailView.hidden = false;
      detailReference.textContent = formatReference(item);
      const verseText = getVerseText(item.book, item.chapter, item.verse);
      const changedVerse = activeDetailId !== item.id || detailText.textContent !== verseText;
      detailText.textContent = verseText;
      if (changedVerse) {
        activeDetailId = item.id;
        setLearningMode('read', false);
      }
      const unavailable = bibleState !== 'ready' ||
        !hasVerse(item.book, item.chapter, item.verse);
      modeInitialsButton.disabled = unavailable;
      modeWordByWordButton.disabled = unavailable;
      modeInitialsHintButton.disabled = unavailable;
      modeOriginalButton.disabled = unavailable;
      if (learningMode === 'original') renderOriginalVerse();
      renderAdjacentVerses();
      renderDetailMedia(formatReference(item));
      if (settingsDialog.open) syncLearningDateSettings();
      document.title = `${formatReference(item)} – Verse2Brain`;
      window.scrollTo(0, 0);
      return;
    }
  }
  activeDetailId = null;
  setLearningMode('read', false);
  clearDetailMedia();
  listView.hidden = false;
  detailView.hidden = true;
  if (settingsDialog.open) syncLearningDateSettings();
  document.title = 'Verse2Brain';
  renderList();
}

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

document.getElementById('search-form').addEventListener('submit', event => {
  event.preventDefault();
  if (bibleState !== 'ready') {
    showMessage('Bibeltext ist noch nicht geladen.', true);
    return;
  }
  const result = parseReference(inputElement.value);
  if (result.error) {
    showMessage(result.error, true);
    inputElement.focus();
    return;
  }

  if (!hasVerse(result.book, result.chapter, result.verse)) {
    showMessage(`${formatReference(result)} ist in der SLT 2000 nicht enthalten.`, true);
    inputElement.focus();
    return;
  }

  verses.unshift({id: newId(), book: result.book, chapter: result.chapter,
    verse: result.verse, open: false, learningStart: '', learningEnd: ''});
  saveList();
  inputElement.value = '';
  const reference = formatReference(verses[0]);
  showMessage(result.fuzzy ? `Ähnliche Schreibweise erkannt: ${reference}` : '');
  if (location.hash.startsWith('#vers/')) location.hash = '#liste';
  renderList();
  inputElement.focus();
});

inputElement.addEventListener('input', () => {
  if (!messageElement.hidden) showMessage('');
});

document.getElementById('collapse-all').addEventListener('click', () => {
  verses.forEach(item => { item.open = false; });
  saveList(); renderList();
});

document.getElementById('expand-all').addEventListener('click', () => {
  verses.forEach(item => { item.open = true; });
  saveList(); renderList();
});

document.getElementById('clear-all').addEventListener('click', () => {
  if (!verses.length) return;
  if (!window.confirm(`Alle ${verses.length} Bibelstellen wirklich löschen?`)) return;
  verses = [];
  saveList(); renderList(); showMessage('');
});

document.getElementById('choose-json').addEventListener('click', () => {
  document.getElementById('json-file').click();
});

document.getElementById('json-file').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    setBibleData(JSON.parse(await file.text()));
    showMessage('SLT 2000 geladen.');
  } catch (error) {
    showBibleLoadError(error instanceof Error ? error.message : 'Ungültige JSON-Datei');
  } finally {
    event.target.value = '';
  }
});

window.addEventListener('hashchange', renderRoute);
searchButton.disabled = true;
// Auf GitHub Pages (HTTPS) ohne Backend: lokale Dateien per Service Worker speichern.
async function startOfflineCache() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const prepare = () => {
    if (navigator.onLine) navigator.serviceWorker.controller?.postMessage('V2B_PREPARE');
  };
  navigator.serviceWorker.addEventListener('controllerchange', prepare);
  window.addEventListener('online', prepare);
  try {
    // Die Erstinstallation darf das Laden der Anwendung nicht dauerhaft blockieren.
    await Promise.race([
      navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(async () => {
        await navigator.serviceWorker.ready;
        if (!navigator.serviceWorker.controller) {
          await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once: true}));
        }
      }),
      new Promise(resolve => setTimeout(resolve, 5000))
    ]);
    prepare();
  } catch (_) { /* Ohne Service Worker funktioniert die App weiterhin online. */ }
}
startOfflineCache().finally(() => {
  renderRoute();
  loadBibleFile();
});
