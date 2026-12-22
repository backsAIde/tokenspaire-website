// All visible text of the site, one object per language. German is the main language (/);
// the legal pages are binding in German, the English ones carry a translation notice.

export type Lang = 'de' | 'en';
export const LANGS: Lang[] = ['de', 'en'];

export const SITE = 'https://tokenspaire.de';
export const REPO = 'https://github.com/backsAIde/tokenspAIre';
export const RELEASES = 'https://github.com/backsAIde/tokenspAIre/releases';
export const LICENSE_URL = 'https://github.com/backsAIde/tokenspAIre/blob/main/LICENSE';
export const SETUP_URL = 'https://github.com/backsAIde/tokenspAIre/blob/main/SETUP.md';
export const BACKSAIDE = 'https://backsaide.de';
export const VERSION = '2.0.2';
export const MAIL = 'info@backsaide.de';
export const SECURITY_MAIL = 'sicherheit@backsaide.de';
export const PHONE = '+49 7273 7889286';
const TEL = `<a href="tel:${PHONE.replace(/ /g, '')}">${PHONE}</a>`;

/** "AI" in the product names always stands out (gradient fill, the ink stays for screen readers). */
export function brand(s: string): string {
  // only in text, never inside a tag (a link's href to github.com/backsAIde stays whole)
  return s.split(/(<[^<>]*>)/).map((part) => part.startsWith('<') ? part
    : part.replace(/tokenspAIre/g, 'tokensp<span class="ai">AI</span>re').replace(/backsAIde/g, 'backs<span class="ai">AI</span>de')).join('');
}

export const CMD_ADD = 'claude plugin marketplace add backsAIde/tokenspAIre';
export const CMD_INSTALL = 'claude plugin install tokenspaire@tokenspaire';
export const CMD_INSIDE = '/plugin install tokenspaire --marketplace backsAIde/tokenspAIre';

export interface LegalSection { h: string; p: string[] }
interface Tool { name: string; title: string; text: string; lines: string[] }
interface Row { name: string; detail: string }
interface Run { key: string; letter: string; title: string; sub: string; tokens: number; usd: string; delta: string; tone: 'base' | 'good' | 'back' | 'best' }

export interface Dict {
  lang: Lang;
  name: string;
  home: string;
  imprint: string;
  privacy: string;
  locale: string;          // number format
  meta: { title: string; description: string; ogLocale: string };
  skip: string; menu: string; langLabel: string; mainNav: string;
  nav: { how: string; safety: string; proof: string; install: string; faq: string };
  cta: string;
  hero: {
    kicker: string; h1: string; lead: string; primary: string; secondary: string;
    windowTitle: string; windowLabel: string; prompt: string; baseline: string; parts: [string, number][];
    proposals: string; levers: [string, string][]; next: string;
    floatLabel: string; floatNote: string;
    facts: [string, string][];
  };
  video: { h2: string; muted: string; text: string; note: string; voice: string; label: string; track: string; chapters: string; points: string[] };
  how: { h2: string; muted: string; tools: Tool[]; leversH2: string; leversMuted: string; diffTitle: string; diffLabel: string; diff: string[]; leversHead: string; levers: Row[]; leversNote: string; helpersHead: string; helpers: Row[] };
  safety: { h2: string; muted: string; checks: string[]; panelTitle: string; panelLabel: string; file: string; sum: string; state: string; ok: string; stopTitle: string; stopText: string; backups: string };
  proof: {
    h2: string; muted: string; videoLabel: string; promptHead: string; prompt: string; promptTranslation?: string; setup: string;
    runsH2: string; runsHead: string; runsStat: string; runsAction: string; runs: Run[]; tokensUnit: string; base: string; restored: string; honestHead: string; honest: string[];
  };
  install: {
    h2: string; muted: string; terminal: string; copy: string; copied: string; inside: string; after: string;
    reqHead: string; reqs: Row[]; claudeHead: string; claudeText: string; manualHead: string; manual: string;
    handbook: string; handbookDe: string; handbookEn: string; outLabel: string; out: string[];
  };
  faq: { h2: string; items: { q: string; a: string }[]; more: string; moreLink: string };
  close: { h2: string; line: string; button: string };
  footer: { lede: string; product: string; more: string; project: string; github: string; license: string; maker: string; handbook: string; imprint: string; privacy: string; marks: string };
  notFound: { title: string; text: string; back: string };
  legalNotice: string; privacyNotice: string;
  imprintPage: { title: string; sections: LegalSection[] };
  privacyPage: { title: string; sections: LegalSection[] };
}

const ADDRESS = 'Timo Kaepplinger<br>Raiffeisenstr. 29<br>76767 Hagenbach<br>';

const RUN_NUMBERS = { A: 179826, B: 135094, C: 178786, D: 118427 };

const de: Dict = {
  lang: 'de', name: 'Deutsch', home: '/', imprint: '/impressum/', privacy: '/datenschutz/', locale: 'de-DE',
  meta: {
    title: 'tokenspAIre: Token-Verbrauch von Claude Code messen und senken',
    description: 'Kostenloses Plugin für Claude Code: misst die Grundlast, schaltet ungenutzte Konnektoren je Ordner ab und nimmt jede Änderung zurück. MIT-Lizenz, läuft nur lokal.',
    ogLocale: 'de_DE',
  },
  skip: 'Zum Inhalt', menu: 'Menü', langLabel: 'Sprache', mainNav: 'Hauptmenü',
  nav: { how: 'So geht’s', safety: 'Sicherheit', proof: 'Beweis', install: 'Installieren', faq: 'Fragen' },
  cta: 'Auf GitHub',
  hero: {
    kicker: 'Für Claude Code · Version 2.0 · MIT-Lizenz, kostenlos',
    h1: 'Erst messen, dann sparen.',
    lead: 'tokenspAIre senkt den Token-Verbrauch von Claude Code. Es misst, was jeder Schritt liest, und setzt Sparhebel erst nach deinem OK um. Gemessen am eigenen Arbeitsplatz des Autors senkte „sparen“ die Grundlast von 88.582 auf 66.040 Tokens je Schritt (−25 %); mit einem weiteren, von Hand abgeschalteten Konnektor auf 58.907 (−33 %).',
    primary: 'Plugin installieren', secondary: 'Intro ansehen',
    windowTitle: 'Claude Code · ~/projekt', windowLabel: 'Nachgebaute Ansicht: tokenspAIre misst in Claude Code die Grundlast von 88.582 Tokens je Schritt und schlägt vier Sparhebel vor, ohne etwas zu ändern.',
    prompt: 'tokenspAIre: analyse',
    baseline: 'Grundlast je Schritt',
    parts: [['claude.ai-Konnektoren', 42600], ['Systemanweisungen, Werkzeuge, CLAUDE.md', 23800], ['Skills-Liste', 11700], ['Gedächtnis (MEMORY.md)', 8400], ['Lokale MCP-Server', 2100]],
    proposals: 'Vorschläge, noch nichts geändert',
    levers: [['konnektoren', '12 nie benutzt, nur in diesem Ordner aus'], ['skill_budget', 'Skill-Liste kürzen'], ['zusammenfassen', 'früher zusammenfassen'], ['sparregel', 'kurzer Block in CLAUDE.md']],
    next: 'Umsetzen mit „sparen“, zurück mit „rueckgaengig“.',
    floatLabel: 'Grundlast je Schritt', floatNote: '−25 % mit „sparen“, am Arbeitsplatz des Autors',
    facts: [['Daten', 'bleiben lokal'], ['Gelöscht', 'wird nichts'], ['Zurück', 'mit einem Befehl']],
  },
  video: {
    h2: 'Die Einführung in tokenspAIre.', muted: 'Was die Grundlast ist und wie tokenspAIre sie senkt.',
    text: 'Bei jedem Schritt liest Claude Code das ganze Arbeitsgedächtnis neu, noch bevor du etwas fragst. Das Video zeigt, woraus diese Grundlast besteht, warum Löschen der falsche Weg ist und wie die Analyse aussieht.',
    note: 'Das Video lädt erst, wenn du auf Abspielen drückst. Es kommt von diesem Server, ohne YouTube.', voice: 'Sprecherstimme synthetisch erzeugt.',
    label: 'Video: tokenspAIre in drei Minuten, Deutsch', track: 'Deutsch',
    chapters: 'Im Video',
    points: ['Woraus die Grundlast besteht', 'Vier Grundsätze: messen, nichts löschen, Sicherung, Beleg', 'Die Analyse in Claude Code', 'Installation mit zwei Befehlen'],
  },
  how: {
    h2: 'Drei Werkzeuge für den Alltag.', muted: 'Eins zeigt, eins spart, eins nimmt zurück.',
    tools: [
      { name: 'analyse', title: 'analyse: zeigt, wo Tokens hingehen', text: 'Misst die Grundlast mit einem kurzen Testlauf, findet Konnektoren, die in 30 Tagen nie benutzt wurden, und schlägt Hebel vor. Ändert nichts.',
        lines: ['> tokenspAIre: analyse', 'Messlauf: claude -p, eine Runde', 'Grundlast       88.582 Tokens', '  Konnektoren   ~42.600', '  Skills-Liste  ~11.700', 'nie benutzt     12 Konnektoren', '4 Vorschläge', 'Geändert: nichts'] },
      { name: 'sparen', title: 'sparen: setzt die Sparhebel um', text: 'Erst Bestandsaufnahme und Sicherung, dann die Hebel, danach eine neue Messung. Du siehst sofort, was es gebracht hat.',
        lines: ['> tokenspAIre: sparen', '✓ Bestandsaufnahme, 3 Prüfsummen', '✓ Sicherung angelegt', '✓ konnektoren   12 aus, nur hier', '✓ skill_budget  0.0025', '✓ zusammenfassen 250000', '✓ sparregel     eingefügt', 'Neue Messung    66.040 (−25 %)'] },
      { name: 'rueckgaengig', title: 'rueckgaengig: nimmt alles zurück', text: 'Nimmt einen Spar-Vorgang ganz oder einzelne Hebel zurück. Was du später selbst geändert hast, bleibt unberührt.',
        lines: ['> tokenspAIre: rueckgaengig', 'Vorgang wählen: ganz oder je Hebel', '↺ konnektoren   wieder an', '↺ skill_budget  alter Wert', '↺ zusammenfassen alter Wert', '↺ sparregel     Block entfernt', '✓ Prüfsummen wie vor dem Sparen', 'Gelöscht: nichts'] },
    ],
    leversH2: 'Die vier Sparhebel.', leversMuted: 'Was „sparen“ ändert, steht vorher fest: vier Einträge, jeder protokolliert.',
    diffTitle: 'sparen · 4 Einträge', diffLabel: 'Nachgebaute Ansicht: die vier Einträge, die sparen ändert, nach Datei.',
    diff: ['~/.claude.json · nur dieser Ordner', '+ disabledMcpServers: 12 Konnektoren', '~/.claude/settings.json', '+ skillListingBudgetFraction: 0.0025', '+ autoCompactWindow: 250000', '~/.claude/CLAUDE.md', '+ Sparregel, ein kurzer Block', 'Gelöscht: nichts'],
    leversHead: 'Was „sparen“ umstellt',
    levers: [
      { name: 'konnektoren', detail: 'Konnektoren, die in 30 Tagen nie benutzt wurden, nur im aktuellen Ordner ausschalten. Erst ab 10 Sitzungen über 7 Tage Verlauf.' },
      { name: 'skill_budget', detail: 'Die Skill-Liste kürzen (skillListingBudgetFraction 0,0025). Im Test mit 12 Aufgaben fand Claude passende Skills nicht seltener (5 statt 4 von 12).' },
      { name: 'zusammenfassen', detail: 'Früher zusammenfassen (autoCompactWindow 250.000), damit lange Sitzungen nicht immer mehr mitlesen.' },
      { name: 'sparregel', detail: 'Ein kurzer Regelblock in deiner ~/.claude/CLAUDE.md, außer du hast dort schon eine eigene Regel „Token-Sparen“.' },
    ],
    leversNote: 'Strengere eigene Werte werden nie gelockert.',
    helpersHead: 'Helfer, die Tokens vorher und nachher vergleichen',
    helpers: [
      { name: 'vergleich', detail: 'Vergleicht den Verbrauch vor und nach dem Vergleichspunkt und speichert den Bericht. Läuft ganz lokal.' },
      { name: 'stichtag', detail: 'Setzt den Vergleichspunkt auf jetzt, etwa nach eigenen Umstellungen.' },
      { name: 'grundlast', detail: 'Misst die Grundlast per kurzem Testlauf und schreibt sie in den Verlauf.' },
    ],
  },
  safety: {
    h2: 'Sicherheit vor jeder Änderung.', muted: 'Erst eine Bestandsaufnahme mit Prüfsummen, dann der erste Eingriff.',
    checks: [
      'Vor jeder Änderung prüft tokenspAIre settings.json, .claude.json und CLAUDE.md mit Prüfsummen.',
      'Weicht eine Datei ab, bricht es ab und meldet: „Nichts geändert.“',
      'Gelöscht wird nichts. Konnektoren werden nur im aktuellen Ordner ausgeschaltet.',
      'Jeder Vorgang lässt sich zurücknehmen, ganz oder Hebel für Hebel.',
      'Die 10 neuesten Sicherungen bleiben lokal in ~/.tokenspaire/sicherungen/.',
    ],
    panelTitle: 'Bestandsaufnahme', panelLabel: 'Nachgebaute Ansicht: die Bestandsaufnahme vor dem Sparen mit Prüfsummen der drei Einstellungsdateien.',
    file: 'Datei', sum: 'Prüfsumme', state: 'Zustand', ok: 'gesichert',
    stopTitle: 'Prüfsumme weicht ab?', stopText: 'Abbruch. Nichts geändert.',
    backups: 'Sicherungen: die 10 neuesten bleiben',
  },
  proof: {
    h2: 'Der Rücksicherungstest von tokenspAIre.', muted: 'Ein Prompt, vier Läufe, viermal ein fertiges Smiley.',
    videoLabel: 'Video: der Rücksicherungstest, knapp zwei Minuten, Deutsch',
    promptHead: 'Der Prompt, wortgleich in allen vier Läufen',
    prompt: 'Erzeuge ein fröhliches Smiley als SVG-Bild: gelbes rundes Gesicht mit dunklem Rand, zwei Augen und ein lachender Mund, 256 × 256 Pixel. Speichere es als smiley-test/smiley.svg. Antworte danach nur mit: fertig.',
    setup: 'Gemessen am 21.12.2026 mit claude -p, Modell Opus 5.5, Werkzeug Write: alle Tokens vom Start bis „fertig“.',
    runsH2: 'Vier Messläufe mit tokenspAIre.', runsHead: 'Tokens für ein Smiley, je Lauf gemessen.', runsStat: 'weniger Tokens nach „sparen“, Lauf B gegen Lauf A', runsAction: 'Plugin installieren',
    runs: [
      { key: 'A-alt', letter: 'A', title: 'Alter Stand', sub: 'ohne Sparen', tokens: RUN_NUMBERS.A, usd: '0,66 USD', delta: 'Basis', tone: 'base' },
      { key: 'B-gespart', letter: 'B', title: 'Nach „sparen“', sub: '12 Konnektoren aus, Skill-Liste gekürzt, Sparregel, früher zusammenfassen', tokens: RUN_NUMBERS.B, usd: '0,46 USD', delta: '−24,9 %', tone: 'good' },
      { key: 'C-zurueck', letter: 'C', title: 'Nach „rueckgaengig“', sub: 'alle vier Änderungen zurück', tokens: RUN_NUMBERS.C, usd: '0,50 USD', delta: 'wie vorher', tone: 'back' },
      { key: 'D-jetzt', letter: 'D', title: 'Von Hand eingerichtet', sub: 'der Stand des Autors heute', tokens: RUN_NUMBERS.D, usd: '0,40 USD', delta: '−34,1 %', tone: 'best' },
    ],
    tokensUnit: 'Tokens', base: 'Basis', restored: 'Rücksicherung belegt: Lauf C liegt 0,6 % unter Lauf A, die Prüfsummen von CLAUDE.md und settings.json sind wieder wie vor dem Sparen.',
    honestHead: 'Ehrlich gesagt',
    honest: [
      'Jeder Wert ist ein einzelner Lauf. Der Zwischenspeicher (Cache) von Claude schwankt, darum kostet C weniger als A, obwohl die Tokens fast gleich sind.',
      'Lauf D liegt tiefer, weil er den Endstand des Autors zeigt: zusätzlich ein weiterer, von Hand abgeschalteter Konnektor. Bei dir misst tokenspAIre selbst, bevor es etwas ändert.',
    ],
  },
  install: {
    h2: 'In zwei Befehlen installiert.', muted: 'Als Plugin für Claude Code, im Terminal.',
    terminal: 'Terminal', copy: 'Befehle kopieren', copied: 'Kopiert',
    inside: '# oder direkt in Claude Code:',
    after: 'Danach eine neue Sitzung starten und schreiben: „tokenspAIre: analyse“. Die Analyse liest nur, sie ändert nichts.',
    reqHead: 'Voraussetzungen für das Plugin',
    reqs: [
      { name: 'Claude Code', detail: '2.1.271 oder neuer' },
      { name: 'Node.js', detail: '20 oder neuer' },
      { name: 'Systeme', detail: 'Windows, macOS, Linux (automatische Tests)' },
    ],
    claudeHead: 'Von Claude einrichten lassen',
    claudeText: 'In Claude Code schreiben: „Richte tokenspAIre nach der SETUP.md ein.“ Claude folgt der Anleitung selbst und prüft am Ende, ob alles läuft.',
    manualHead: 'Von Hand', manual: 'Repository klonen und mit claude mcp add als Server eintragen; die Schritte stehen in der README.',
    handbook: 'Handbuch zum Plugin als PDF', handbookDe: 'Deutsch (PDF, 668 KB)', handbookEn: 'Englisch (PDF, 647 KB)',
    outLabel: 'Nachgebaute Ansicht: die Ausgabe nach der Installation und die erste Analyse, die nichts ändert.',
    out: ['✓ Marktplatz backsAIde/tokenspAIre hinzugefügt', '✓ Plugin tokenspaire 2.0.2 installiert', '> tokenspAIre: analyse', 'Grundlast       88.582 Tokens', '4 Vorschläge', 'Geändert: nichts'],
  },
  faq: {
    h2: 'Fragen zu tokenspAIre.',
    items: [
      { q: 'Schickt das Plugin meine Daten irgendwohin?', a: 'Nein. tokenspAIre läuft nur lokal, ohne Netzwerk und ohne Telemetrie. Aus den Sitzungsprotokollen liest es nur Zahlen, Zeitstempel und Werkzeugnamen, nie Inhalte. Eine Grundlast-Messung ist ein echter kurzer Claude-Code-Aufruf und geht wie jede Sitzung an Anthropic.' },
      { q: 'Was genau ändert das Plugin?', a: 'Vier Einträge: abgeschaltete Konnektoren für den aktuellen Ordner in ~/.claude.json, zwei Werte in settings.json und ein kurzer Regelblock in ~/.claude/CLAUDE.md. Sonst nichts.' },
      { q: 'Wie mache ich die Änderungen des Plugins rückgängig?', a: 'Mit rueckgaengig, ganz oder Hebel für Hebel. Es setzt nur die protokollierten Werte zurück. Was du danach selbst geändert hast, bleibt.' },
      { q: 'Was kostet tokenspAIre?', a: 'Nichts. Es ist freie Software unter der MIT-Lizenz, auch gewerblich nutzbar, ohne Gewähr. Eine Messung verbraucht etwa so viele Tokens wie deine Grundlast, beim Autor 60.000 bis 90.000.' },
      { q: 'Spare ich bei mir auch ein Viertel der Tokens?', a: 'Beim Autor brachte „sparen“ −25 %. Bei dir hängt es von deiner Einrichtung ab. Wer wenige Konnektoren hat, spart dort wenig. Darum misst tokenspAIre zuerst bei dir und zeigt die Zahl, bevor du entscheidest.' },
      { q: 'Gehört tokenspAIre zu Anthropic?', a: 'Nein, es ist ein unabhängiges Projekt. „Claude“ und „Claude Code“ sind Namen von Anthropic und stehen hier nur, um zu beschreiben, wofür das Werkzeug ist.' },
    ],
    more: 'Deine Frage ist nicht dabei? Stell sie auf GitHub als Issue.', moreLink: 'Frage auf GitHub stellen',
  },
  close: { h2: 'tokenspAIre auf GitHub holen', line: 'Version 2.0.2 vom 22. Dezember 2026, MIT-Lizenz, Handbuch auf Deutsch und Englisch. Hat dir tokenspAIre geholfen? Ein Stern auf GitHub hilft anderen, es zu finden.', button: 'Auf GitHub ansehen' },
  footer: {
    lede: 'Misst und senkt den Token-Verbrauch von Claude Code. Nichts wird gelöscht.',
    product: 'Produkt', more: 'Mehr', project: 'Projekt', github: 'Quellcode auf GitHub', license: 'MIT-Lizenz',
    maker: 'Von den Machern von backsAIde', handbook: 'Handbuch (PDF)', imprint: 'Impressum', privacy: 'Datenschutz',
    marks: '„Claude“ und „Claude Code“ sind Namen von Anthropic; tokenspAIre ist ein unabhängiges Projekt.',
  },
  notFound: { title: 'Seite nicht gefunden', text: 'Diese Adresse gibt es auf tokenspaire.de nicht.', back: 'Zur Startseite' },
  legalNotice: '', privacyNotice: '',
  imprintPage: { title: 'Impressum', sections: [
    { h: 'Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG) und § 18 Abs. 1 Medienstaatsvertrag (MStV)', p: [ADDRESS + 'Deutschland'] },
    { h: 'Kontakt', p: [`E-Mail: <a href="mailto:${MAIL}">${MAIL}</a><br>Telefon: ${TEL}`] },
    { h: 'Verantwortlich für den Inhalt', p: ['Timo Kaepplinger, Anschrift wie oben (§ 18 Abs. 2 Medienstaatsvertrag).'] },
    { h: 'Sicherheitslücken melden', p: [`Bitte vertraulich per E-Mail an <a href="mailto:${SECURITY_MAIL}">${SECURITY_MAIL}</a>. Bitte keine Schlüssel oder Zugangsdaten mitschicken.`] },
    { h: 'Haftung für Links', p: ['Verweise auf Seiten Dritter (zum Beispiel GitHub) dienen nur der Information. Auf deren Inhalte haben wir keinen Einfluss; verantwortlich ist der jeweilige Anbieter.'] },
    { h: 'Urheberrecht und Marken', p: [
      `© 2026 Timo Kaepplinger. Die Software tokenspAIre ist freie Software unter der MIT-Lizenz; Quellcode und <a href="${LICENSE_URL}">Lizenztext</a> stehen auf GitHub. Eigene Texte, Bilder, Videos und Handbücher dieser Webseite stehen unter der Lizenz <a href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a> (Namensnennung: Timo Kaepplinger); fremde Bausteine behalten ihre eigenen Lizenzen (siehe unten).`,
      'Die Terminal-Ansichten auf dieser Seite sind nachgebaute Beispiele. Ihre Zahlen stammen aus den Messungen des Autors (Dezember 2026). Die Videos sind Animationen und zeigen die Ergebnisse echter Messläufe; die Sprecherstimme ist synthetisch erzeugt.',
      'Die Webseite enthält fremde Bausteine unter eigenen Lizenzen: die Schriften Urbanist und JetBrains Mono, beide unter der SIL Open Font License 1.1, sowie Gestaltungsbausteine von taste-skill. Urheberhinweise und Lizenztexte: <a href="/lizenzen.txt">lizenzen.txt</a>.',
    ] },
    { h: 'Stimmen in den Videos', p: [
      'Die Sprecherstimmen wurden mit Kyutai Pocket TTS erzeugt (Modell-Lizenz <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, <a href="https://huggingface.co/kyutai/pocket-tts">huggingface.co/kyutai/pocket-tts</a>).',
      'Die englische Stimme beruht auf dem VCTK Corpus, CSTR, University of Edinburgh, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (<a href="https://doi.org/10.7488/ds/2645">doi.org/10.7488/ds/2645</a>). Die deutsche Stimme stammt aus den Voice-Zero/LibriVox-Aufnahmen, gemeinfrei (CC0).',
    ] },
    { h: 'Gewährleistung und Haftung für die Software', p: [
      'tokenspAIre wird unentgeltlich und ohne Gewährleistung überlassen, soweit gesetzlich zulässig (MIT-Lizenz). Die gesetzliche Haftung für Vorsatz und grobe Fahrlässigkeit, für arglistig verschwiegene Mängel, für Schäden an Leben, Körper oder Gesundheit und nach dem Produkthaftungsgesetz bleibt unberührt. Es gibt kein Support-Versprechen; Updates erscheinen freiwillig, ohne Zusage.',
      'tokenspAIre ist ein eigenständiges Projekt und steht in keiner Verbindung zu Anthropic. „Claude“ und „Claude Code“ sind Namen von Anthropic und werden nur beschreibend verwendet.',
    ] },
  ] },
  privacyPage: { title: 'Datenschutzerklärung', sections: [
    { h: '', p: ['Diese Erklärung gilt für die Webseite tokenspaire.de (und tokenspaire.com, die hierher weiterleitet). Das Programm tokenspAIre selbst läuft nur auf Ihrem Rechner und sendet uns keine Daten; was es liest, steht in der README auf GitHub.'] },
    { h: '1. Verantwortlich', p: [ADDRESS + `Deutschland<br>E-Mail: <a href="mailto:${MAIL}">${MAIL}</a>`] },
    { h: '2. Das Wichtigste in Kürze', p: [
      'Keine Cookies, kein Tracking, keine Analyse-Skripte, keine Besucherstatistik, keine Werbung, keine Formulare. Nur die Server-Protokolle unseres Hosting-Anbieters Codeberg (Abschnitt 3). Die Seite speichert nichts in Ihrem Browser (abgesehen vom üblichen Zwischenspeicher des Browsers). Sie liest auch nichts von Ihrem Endgerät aus, außer dem, was Ihr Browser zum Anzeigen der Seite ohnehin mitsendet (§ 25 Abs. 2 Nr. 2 TDDDG). Eine Einwilligung ist deshalb nicht nötig.',
      'Keine Schriften, Skripte, Bilder oder Videos von fremden Servern. Alles kommt von unserem Hosting bei Codeberg Pages (Abschnitt 4). Die Videos laden erst, wenn Sie auf Abspielen drücken.',
    ] },
    { h: '3. Aufruf der Webseite (Server-Protokolle)', p: [
      'Beim Aufruf überträgt Ihr Browser technisch notwendig Daten an den Webserver: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, Statuscode, übertragene Datenmenge, Browser-Kennung und gegebenenfalls die zuvor besuchte Seite. Diese Daten werden verarbeitet, um die Seite auszuliefern und den Server vor Angriffen zu schützen.',
      'Unser Hosting-Anbieter Codeberg (Abschnitt 4) kürzt nach eigenen Angaben die IP-Adresse, bevor er sie in Protokollen speichert, und bewahrt solche technischen Daten höchstens 7 Tage auf, soweit das Gesetz nichts anderes verlangt. Wir selbst haben auf diese Protokolle keinen Zugriff, sehen keine Besucherdaten und erstellen keine Statistik.',
      'Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren, funktionierenden Betrieb der Webseite).',
    ] },
    { h: '4. Hosting', p: [
      'Die Webseite wird über Codeberg Pages bereitgestellt, einen Dienst des gemeinnützigen Vereins Codeberg e. V., Arminiusstraße 2–4, 10551 Berlin, Deutschland. Die Server von Codeberg stehen nach dessen Angaben in Deutschland. Was Codeberg mit den Daten macht, beschreibt die <a href="https://codeberg.org/Codeberg/org/src/branch/main/PrivacyPolicy.md">Datenschutzerklärung von Codeberg</a>; dort finden Sie auch den Datenschutzbeauftragten von Codeberg.',
      'Einen gesonderten Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO) gibt es für diesen kostenlosen Dienst nicht. Nach der Auslegungshilfe des Bayerischen Landesamts für Datenschutzaufsicht vom 16.05.2019 ist das Hosting einer rein statischen Webseite, bei der keine Daten über die Seitenaufrufe an den Betreiber fließen und kein Tracking stattfindet, keine Auftragsverarbeitung. Das trifft auf diese Seite zu.',
    ] },
    { h: '5. Kontakt per E-Mail oder Telefon', p: [
      'Wenn Sie uns eine E-Mail schreiben, verarbeiten wir Ihre E-Mail-Adresse und den Inhalt Ihrer Nachricht, um Ihnen zu antworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung Ihrer Anfrage).',
      'Wenn Sie anrufen und uns eine Nachricht hinterlassen, verarbeiten wir Ihre Rufnummer (sofern übermittelt), Zeitpunkt und Inhalt der Nachricht, um Sie zurückzurufen; Rechtsgrundlage wie oben. E-Mail-Postfach und Anrufbeantworter betreibt die IONOS SE, Elgendorfer Str. 57, 56410 Montabaur, Deutschland, in unserem Auftrag auf Grundlage eines Vertrags zur Auftragsverarbeitung (Art. 28 DSGVO).',
      'Wir löschen Anfragen und Sprachnachrichten, wenn sie erledigt sind und keine gesetzlichen Aufbewahrungspflichten bestehen.',
    ] },
    { h: '6. Übermittlung in Drittländer', p: [
      'Wir übermitteln keine Daten in Länder außerhalb der EU bzw. des EWR. Die Webseite liegt bei Codeberg in Deutschland (Abschnitt 4); E-Mails und Sprachnachrichten verarbeitet IONOS in der EU bzw. im EWR.',
    ] },
    { h: '7. Links zu anderen Seiten', p: ['Die Seite verweist auf GitHub (GitHub, Inc., USA), wo Programm, Quellcode und Anleitungen liegen, auf backsaide.de und im Impressum auf die Quellen der Sprecherstimmen (huggingface.co, doi.org, creativecommons.org). Erst wenn Sie einen solchen Link anklicken, gelangen Sie auf die fremde Seite; dort gilt deren Datenschutzerklärung.'] },
    { h: '8. Ihre Rechte', p: [
      'Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20).',
      'Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel beim Landesbeauftragten für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz, Hintere Bleiche 34, 55116 Mainz.',
    ] },
    { h: 'Ihr Widerspruchsrecht (Art. 21 DSGVO)', p: ['Sie können der Verarbeitung Ihrer Daten auf Grundlage berechtigter Interessen (Abschnitte 3 und 5) jederzeit aus Gründen, die sich aus Ihrer besonderen Situation ergeben, widersprechen.'] },
    { h: '9. Pflicht zur Bereitstellung', p: ['Sie müssen uns keine Daten geben. Ohne die technischen Daten aus Abschnitt 3 kann die Seite allerdings nicht angezeigt werden. Eine automatisierte Entscheidungsfindung oder Profilbildung findet nicht statt.', 'Stand: Dezember 2026'] },
  ] },
};

const en: Dict = {
  lang: 'en', name: 'English', home: '/en/', imprint: '/en/imprint/', privacy: '/en/privacy/', locale: 'en-GB',
  meta: {
    title: 'tokenspAIre: measure and cut the token usage of Claude Code',
    description: 'A free plugin for Claude Code that measures the baseline, switches off unused connectors per folder and undoes every change. MIT licence, runs locally only.',
    ogLocale: 'en_GB',
  },
  skip: 'Skip to content', menu: 'Menu', langLabel: 'Language', mainNav: 'Main menu',
  nav: { how: 'How it works', safety: 'Safety', proof: 'Proof', install: 'Install', faq: 'FAQ' },
  cta: 'On GitHub',
  hero: {
    kicker: 'For Claude Code · version 2.0 · MIT licence, free',
    h1: 'Measure first, then save.',
    lead: 'tokenspAIre lowers the token usage of Claude Code. It measures what every step reads and applies savings only once you say so. On the author’s own setup, “sparen” cut the baseline from 88,582 to 66,040 tokens per step (−25 %); with one more connector switched off by hand, to 58,907 (−33 %).',
    primary: 'Install the plugin', secondary: 'Watch the intro',
    windowTitle: 'Claude Code · ~/project', windowLabel: 'Recreated view: tokenspAIre measures a baseline of 88,582 tokens per step in Claude Code and proposes four levers without changing anything.',
    prompt: 'tokenspAIre: analyse',
    baseline: 'Baseline per step',
    parts: [['claude.ai connectors', 42600], ['System prompt, tools, CLAUDE.md', 23800], ['Skill list', 11700], ['Memory (MEMORY.md)', 8400], ['Local MCP servers', 2100]],
    proposals: 'Proposals, nothing changed yet',
    levers: [['konnektoren', '12 never used, off in this folder only'], ['skill_budget', 'shorten the skill list'], ['zusammenfassen', 'compact earlier'], ['sparregel', 'short block in CLAUDE.md']],
    next: 'Apply with “sparen”, undo with “rueckgaengig”.',
    floatLabel: 'Baseline per step', floatNote: '−25 % with “sparen”, on the author’s own setup',
    facts: [['Data', 'stays local'], ['Deleted', 'nothing'], ['Undo', 'one command']],
  },
  video: {
    h2: 'An introduction to tokenspAIre.', muted: 'What the baseline is and how tokenspAIre lowers it.',
    text: 'Every step in Claude Code reads the whole working memory again, before you have asked anything. The video shows what that baseline is made of, why deleting things is the wrong fix and what the analysis looks like.',
    note: 'The video only loads when you press play. It comes from this server, not from YouTube.', voice: 'Narration uses a synthetic voice.',
    label: 'Video: tokenspAIre in three minutes, English', track: 'English',
    chapters: 'In the video',
    points: ['What the baseline is made of', 'Four principles: measure, delete nothing, back up, prove it', 'The analysis inside Claude Code', 'Installing with two commands'],
  },
  how: {
    h2: 'Three tools for everyday use.', muted: 'One shows, one saves, one undoes. Their names stay German.',
    tools: [
      { name: 'analyse', title: 'analyse: shows where tokens go', text: 'Measures the baseline with a short test run, finds connectors you have not used in 30 days and proposes levers. Changes nothing.',
        lines: ['> tokenspAIre: analyse', 'test run: claude -p, one turn', 'baseline        88,582 tokens', '  connectors    ~42,600', '  skill list    ~11,700', 'never used      12 connectors', '4 proposals', 'changed: nothing'] },
      { name: 'sparen', title: 'sparen (save): cuts the tokens', text: 'Inventory and backup first, then the levers and a new measurement that shows what it did.',
        lines: ['> tokenspAIre: sparen', '✓ inventory, 3 checksums', '✓ backup written', '✓ konnektoren   12 off, here only', '✓ skill_budget  0.0025', '✓ zusammenfassen 250000', '✓ sparregel     added', 'new measurement 66,040 (−25 %)'] },
      { name: 'rueckgaengig', title: 'rueckgaengig (undo): takes it all back', text: 'Undoes a savings run, whole or one lever at a time. Anything you changed yourself afterwards stays as it is.',
        lines: ['> tokenspAIre: rueckgaengig', 'pick a run: whole or per lever', '↺ konnektoren   back on', '↺ skill_budget  old value', '↺ zusammenfassen old value', '↺ sparregel     block removed', '✓ checksums as before saving', 'deleted: nothing'] },
    ],
    leversH2: 'The four token levers.', leversMuted: 'What sparen changes is known up front: four entries, each one logged.',
    diffTitle: 'sparen · 4 entries', diffLabel: 'Recreated view: the four entries sparen changes, by file.',
    diff: ['~/.claude.json · this folder only', '+ disabledMcpServers: 12 connectors', '~/.claude/settings.json', '+ skillListingBudgetFraction: 0.0025', '+ autoCompactWindow: 250000', '~/.claude/CLAUDE.md', '+ sparregel, a short rule block', 'deleted: nothing'],
    leversHead: 'What sparen changes',
    levers: [
      { name: 'konnektoren', detail: 'Connectors unused for 30 days are switched off in the current folder only. Needs a history of 10 sessions over 7 days.' },
      { name: 'skill_budget', detail: 'Shortens the skill list (skillListingBudgetFraction 0.0025). In a test with 12 tasks Claude found the right skill no less often (5 instead of 4 out of 12).' },
      { name: 'zusammenfassen', detail: 'Compacts earlier (autoCompactWindow 250,000), so long sessions don’t keep re-reading more and more.' },
      { name: 'sparregel', detail: 'A short rule block in your ~/.claude/CLAUDE.md, unless you already keep your own “Token-Sparen” rule there.' },
    ],
    leversNote: 'Stricter values you set yourself are never loosened.',
    helpersHead: 'Helpers that compare tokens before and after',
    helpers: [
      { name: 'vergleich', detail: 'Compares usage before and after the reference point and saves the report. Runs fully locally.' },
      { name: 'stichtag', detail: 'Sets the comparison point to now, for instance after you changed things yourself.' },
      { name: 'grundlast', detail: 'Measures the baseline with a short test run and adds it to the history.' },
    ],
  },
  safety: {
    h2: 'Safety before every change.', muted: 'An inventory with checksums comes first, then the first edit.',
    checks: [
      'Before any change tokenspAIre takes checksums of settings.json, .claude.json and CLAUDE.md.',
      'If a file does not match, it stops and reports: “Nothing changed.”',
      'Nothing is deleted. Connectors are switched off in the current folder only.',
      'Every run can be undone, whole or lever by lever.',
      'The 10 newest backups stay on your machine in ~/.tokenspaire/sicherungen/.',
    ],
    panelTitle: 'Inventory', panelLabel: 'Recreated view: the inventory before saving, with checksums of the three settings files.',
    file: 'File', sum: 'Checksum', state: 'State', ok: 'backed up',
    stopTitle: 'Checksum mismatch?', stopText: 'Stop. Nothing changed.',
    backups: 'Backups: the 10 newest are kept',
  },
  proof: {
    h2: 'The tokenspAIre restore test.', muted: 'One prompt, four runs, a finished smiley every time.',
    videoLabel: 'Video: the restore test, just under two minutes, English',
    promptHead: 'The prompt, word for word the same in all four runs',
    prompt: 'Erzeuge ein fröhliches Smiley als SVG-Bild: gelbes rundes Gesicht mit dunklem Rand, zwei Augen und ein lachender Mund, 256 × 256 Pixel. Speichere es als smiley-test/smiley.svg. Antworte danach nur mit: fertig.',
    promptTranslation: 'In English: create a happy smiley as an SVG image, a yellow round face with a dark outline, two eyes and a laughing mouth, 256 × 256 pixels. Save it as smiley-test/smiley.svg. Then reply only with: done.',
    setup: 'Measured on 21 December 2026 with claude -p, model Opus 5.5, tool Write: every token from the start to “fertig”.',
    runsH2: 'Four measured runs with tokenspAIre.', runsHead: 'Tokens for one smiley, measured per run.', runsStat: 'fewer tokens after “sparen”, run B against run A', runsAction: 'Install the plugin',
    runs: [
      { key: 'A-alt', letter: 'A', title: 'Old state', sub: 'no savings', tokens: RUN_NUMBERS.A, usd: 'USD 0.66', delta: 'baseline', tone: 'base' },
      { key: 'B-gespart', letter: 'B', title: 'After “sparen”', sub: '12 connectors off, shorter skill list, rule block, earlier compaction', tokens: RUN_NUMBERS.B, usd: 'USD 0.46', delta: '−24.9 %', tone: 'good' },
      { key: 'C-zurueck', letter: 'C', title: 'After “rueckgaengig”', sub: 'all four changes undone', tokens: RUN_NUMBERS.C, usd: 'USD 0.50', delta: 'as before', tone: 'back' },
      { key: 'D-jetzt', letter: 'D', title: 'Tuned by hand', sub: 'the author’s setup today', tokens: RUN_NUMBERS.D, usd: 'USD 0.40', delta: '−34.1 %', tone: 'best' },
    ],
    tokensUnit: 'tokens', base: 'baseline', restored: 'Restore proven: run C is 0.6 % below run A, and the checksums of CLAUDE.md and settings.json match the state before saving.',
    honestHead: 'To be fair',
    honest: [
      'Each number is a single run. Claude’s cache varies, which is why C costs less than A although the tokens are almost the same.',
      'Run D is lower because it shows the author’s final setup: one more connector switched off by hand. On yours, tokenspAIre measures first, before it changes anything.',
    ],
  },
  install: {
    h2: 'Installed with two commands.', muted: 'As a plugin for Claude Code, in your terminal.',
    terminal: 'Terminal', copy: 'Copy commands', copied: 'Copied',
    inside: '# or right inside Claude Code:',
    after: 'Then start a new session and write “tokenspAIre: analyse”. The analysis only reads.',
    reqHead: 'Requirements for the plugin',
    reqs: [
      { name: 'Claude Code', detail: '2.1.271 or newer' },
      { name: 'Node.js', detail: '20 or newer' },
      { name: 'Systems', detail: 'Windows, macOS, Linux (automated tests)' },
    ],
    claudeHead: 'Let Claude set it up',
    claudeText: 'Tell Claude Code: “Set up tokenspAIre following SETUP.md.” Claude follows the guide and checks at the end that it all runs.',
    manualHead: 'By hand', manual: 'Clone the repository and register it with claude mcp add; the steps are in the README.',
    handbook: 'The plugin manual as PDF', handbookDe: 'German (PDF, 668 KB)', handbookEn: 'English (PDF, 647 KB)',
    outLabel: 'Recreated view: the output after installing, and the first analysis, which changes nothing.',
    out: ['✓ marketplace backsAIde/tokenspAIre added', '✓ plugin tokenspaire 2.0.2 installed', '> tokenspAIre: analyse', 'baseline        88,582 tokens', '4 proposals', 'changed: nothing'],
  },
  faq: {
    h2: 'Questions about tokenspAIre.',
    items: [
      { q: 'Does the plugin send my data anywhere?', a: 'No. tokenspAIre runs locally, with no network access and no telemetry. From your session logs it reads only numbers, timestamps and tool names, never content. A baseline measurement is a real short Claude Code run and, like any session, goes to Anthropic.' },
      { q: 'What exactly does the plugin change?', a: 'Four entries: disabled connectors for the current folder in ~/.claude.json, two values in settings.json and a short rule block in ~/.claude/CLAUDE.md. Nothing else.' },
      { q: 'How do I undo the plugin’s changes?', a: 'With rueckgaengig, whole or lever by lever. It resets only the values it logged. Whatever you changed yourself afterwards stays.' },
      { q: 'What does tokenspAIre cost?', a: 'Nothing. It is free software under the MIT licence, commercial use included, with no warranty. One measurement uses about as many tokens as your baseline, 60,000 to 90,000 on the author’s setup.' },
      { q: 'Will I save a quarter of my tokens too?', a: 'On the author’s setup “sparen” brought −25 %. On yours it depends on your setup. With few connectors there is little to save there. That is why tokenspAIre measures on your machine first and shows you the number before you decide.' },
      { q: 'Is tokenspAIre made by Anthropic?', a: 'No, it is an independent project. “Claude” and “Claude Code” are Anthropic’s names and appear here only to say what the tool is for.' },
    ],
    more: 'Didn’t find your question? Ask it on GitHub as an issue.', moreLink: 'Ask on GitHub',
  },
  close: { h2: 'Get tokenspAIre on GitHub', line: 'Version 2.0.2 of 22 December 2026, MIT licence, manual in English and German. Did tokenspAIre help you? A star on GitHub helps others find it.', button: 'View on GitHub' },
  footer: {
    lede: 'Measures and cuts the token usage of Claude Code. Nothing gets deleted.',
    product: 'Product', more: 'More', project: 'Project', github: 'Source code on GitHub', license: 'MIT licence',
    maker: 'From the makers of backsAIde', handbook: 'Manual (PDF)', imprint: 'Legal notice', privacy: 'Privacy',
    marks: '“Claude” and “Claude Code” are Anthropic’s names; tokenspAIre is an independent project.',
  },
  notFound: { title: 'Page not found', text: 'This address does not exist on tokenspaire.de.', back: 'Go to the home page' },
  legalNotice: 'This is a translation for your convenience. Only the <a href="/impressum/">German version</a> is legally binding.',
  privacyNotice: 'This is a translation for your convenience. In case of differences, the <a href="/datenschutz/">German version</a> applies.',
  imprintPage: { title: 'Legal notice', sections: [
    { h: 'Information under § 5 of the German Digital Services Act (DDG) and § 18 (1) of the Interstate Media Treaty (MStV)', p: [ADDRESS + 'Germany'] },
    { h: 'Contact', p: [`Email: <a href="mailto:${MAIL}">${MAIL}</a><br>Phone: ${TEL}`] },
    { h: 'Responsible for the content', p: ['Timo Kaepplinger, address as above (§ 18 (2) MStV).'] },
    { h: 'Reporting security issues', p: [`Please report them confidentially to <a href="mailto:${SECURITY_MAIL}">${SECURITY_MAIL}</a>. Please do not send keys or credentials.`] },
    { h: 'Links', p: ['Links to third-party sites (for example GitHub) are for information only. We have no influence on their content; the respective provider is responsible.'] },
    { h: 'Copyright and trademarks', p: [
      `© 2026 Timo Kaepplinger. tokenspAIre is free software under the MIT licence; source code and <a href="${LICENSE_URL}">licence text</a> are on GitHub. Our own texts, images, videos and manuals on this website are licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (attribution: Timo Kaepplinger); third-party components keep their own licences (see below).`,
      'The terminal views on this site are recreated examples. Their numbers come from the author’s measurements (December 2026). The videos are animations showing the results of real measurement runs; the voice-over is synthetic.',
      'The website contains third-party components under their own licences: the Urbanist and JetBrains Mono fonts, both under the SIL Open Font License 1.1, and design components from taste-skill. Copyright notices and licence texts: <a href="/lizenzen.txt">lizenzen.txt</a>.',
    ] },
    { h: 'Voices in the videos', p: [
      'The narrator voices were generated with Kyutai Pocket TTS (model licence <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, <a href="https://huggingface.co/kyutai/pocket-tts">huggingface.co/kyutai/pocket-tts</a>).',
      'The English voice is based on the VCTK Corpus, CSTR, University of Edinburgh, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (<a href="https://doi.org/10.7488/ds/2645">doi.org/10.7488/ds/2645</a>). The German voice comes from the Voice-Zero/LibriVox recordings, public domain (CC0).',
    ] },
    { h: 'Warranty and liability for the software', p: [
      'tokenspAIre is provided free of charge and without warranty, to the extent permitted by law (MIT licence). Statutory liability for intent and gross negligence, for defects fraudulently concealed, for injury to life, body or health and under the Product Liability Act remains unaffected. There is no promise of support; updates are released voluntarily, without commitment.',
      'tokenspAIre is an independent project and is not affiliated with Anthropic. “Claude” and “Claude Code” are Anthropic’s names and are used only descriptively.',
    ] },
  ] },
  privacyPage: { title: 'Privacy policy', sections: [
    { h: '', p: ['This policy applies to the website tokenspaire.de (and tokenspaire.com, which redirects here). The program tokenspAIre itself runs only on your computer and sends us no data; what it reads is described in the README on GitHub.'] },
    { h: '1. Controller', p: [ADDRESS + `Germany<br>Email: <a href="mailto:${MAIL}">${MAIL}</a>`] },
    { h: '2. In brief', p: [
      'No cookies, no tracking, no analytics scripts, no visitor statistics, no advertising, no forms. Only the server logs of our hosting provider Codeberg (section 3). The site stores nothing in your browser (apart from the browser’s usual cache). Nor does it read anything from your device beyond what your browser sends anyway to display the page (§ 25(2) no. 2 TDDDG). No consent is therefore needed.',
      'No fonts, scripts, images or videos from other servers. Everything comes from our hosting on Codeberg Pages (section 4). The videos load only when you press play.',
    ] },
    { h: '3. Visiting the website (server logs)', p: [
      'When you visit, your browser technically has to send data to the web server: IP address, date and time, the address requested, status code, amount of data, browser identifier and, if applicable, the page visited before. This data is processed to deliver the site and to protect the server against attacks.',
      'According to Codeberg, our hosting provider (section 4) truncates the IP address before storing it in logs and keeps such technical data for no more than 7 days, unless the law requires otherwise. We have no access to these logs ourselves, see no visitor data and produce no statistics.',
      'The legal basis is Art. 6 (1) (f) GDPR (legitimate interest in a secure, working operation of the website).',
    ] },
    { h: '4. Hosting', p: [
      'The website is served through Codeberg Pages, a service of the non-profit association Codeberg e. V., Arminiusstraße 2–4, 10551 Berlin, Germany. According to Codeberg, its servers are located in Germany. What Codeberg does with the data is described in the <a href="https://codeberg.org/Codeberg/org/src/branch/main/PrivacyPolicy.md">Codeberg privacy policy</a>, which also names Codeberg’s data protection officer.',
      'There is no separate data processing agreement (Art. 28 GDPR) for this free service. According to the guidance of the Bavarian Data Protection Authority (BayLDA) of 16 May 2019, hosting a purely static website where no data about page visits flows to the operator and no tracking takes place is not processing on behalf. This applies to this site.',
    ] },
    { h: '5. Contact by email or phone', p: [
      'If you email us, we process your email address and the content of your message to reply. The legal basis is Art. 6 (1) (f) GDPR (legitimate interest in answering your enquiry).',
      'If you call and leave us a message, we process your phone number (if transmitted), the time and the content of the message to call you back; same legal basis. The mailbox and the answering machine are run on our behalf by IONOS SE, Elgendorfer Str. 57, 56410 Montabaur, Germany, under a data processing agreement (Art. 28 GDPR).',
      'We delete enquiries and voice messages once they are settled and no statutory retention duties apply.',
    ] },
    { h: '6. Transfers to third countries', p: [
      'We do not transfer data to countries outside the EU or EEA. The website is hosted by Codeberg in Germany (section 4); emails and voice messages are processed by IONOS in the EU or EEA.',
    ] },
    { h: '7. Links to other sites', p: ['The site links to GitHub (GitHub, Inc., USA), where the program, source code and guides are, to backsaide.de and, in the legal notice, to the sources of the narrator voices (huggingface.co, doi.org, creativecommons.org). Only when you click such a link do you reach the other site; its privacy policy applies there.'] },
    { h: '8. Your rights', p: [
      'You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18) and data portability (Art. 20).',
      'You may also lodge a complaint with a data protection supervisory authority, for example the Landesbeauftragter für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz, Hintere Bleiche 34, 55116 Mainz, Germany.',
    ] },
    { h: 'Your right to object (Art. 21 GDPR)', p: ['You may object at any time, on grounds relating to your particular situation, to processing based on legitimate interests (sections 3 and 5).'] },
    { h: '9. Obligation to provide data', p: ['You do not have to give us any data. Without the technical data from section 3, however, the site cannot be displayed. There is no automated decision-making or profiling.', 'Last updated: December 2026'] },
  ] },
};

export const DICTS: Record<Lang, Dict> = { de, en };

/** the same page in both languages, for hreflang and the language switch */
export const PAGES = {
  home: { de: '/', en: '/en/' },
  imprint: { de: '/impressum/', en: '/en/imprint/' },
  privacy: { de: '/datenschutz/', en: '/en/privacy/' },
} as const;
