const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('local references exist and carry no raw spaces', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    assert.ok(!ref.includes(' '), `raw space in reference: ${ref}`);
    if (/^(https?:|mailto:|#)/.test(ref)) continue;
    const local = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (local) assert.ok(fs.existsSync(path.join(root, local)), `missing: ${ref}`);
  }
});

test('headline claims stay the checked ones', () => {
  assert.match(html, /12 merged upstream pull requests/);
  assert.doesNotMatch(html, /12\+/);
  // 599 is the page count, not the guide count: the guides
  // themselves number fewer, and the copy must not promote
  // pages into guides.
  assert.match(html, /2,097 scents across 192 brands, 560 guides on 599 pages and 134 verified bottle photos \(1 Jan 2027\)/);
  assert.doesNotMatch(html, /599 guides|558 guides/);
  assert.match(html, /Staff-only — no public link/);
  assert.doesNotMatch(html, /Dot Leader|Menu Scanner/);
});

test('first screen carries dated proof, not just adjectives', () => {
  const hero = html.slice(0, html.indexOf('stats-strip'));
  assert.match(hero, /12 merged upstream pull requests · 31 Dec 2026/);
  assert.doesNotMatch(hero, /12\+/);
});

test('carousel position names a card even when none fits whole', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  assert.match(main, /nearest the centre/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('filtering projects announces how many are showing', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // Pressing a filter changed the grid in silence: a screen
  // reader heard the button state and nothing about the result.
  assert.match(html, /data-filter-status[^>]*aria-live="polite"/);
  assert.match(main, /Showing \$\{shown\} of \$\{projectCards\.length\} projects/);
});

test('decorative icons stay out of the accessibility tree', () => {
  const icons = [...html.matchAll(/<i class="fa[^>]*>/g)].map((m) => m[0]);
  assert.ok(icons.length > 0);
  // 42 of 44 Font Awesome icons had no aria-hidden: decoration
  // announced alongside the text it was decorating.
  for (const icon of icons) assert.match(icon, /aria-hidden="true"/, icon);
});

test('project tags carry no undated figures', () => {
  const tags = [...html.matchAll(/<div class="project-tags">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  assert.ok(tags.length > 0);
  for (const tagRow of tags) {
    // The Sillage chips read "2,097 scents" / "134 bottle photos"
    // with no date: cropped or screenshotted, they outlive the
    // dated paragraph above them and go stale in silence.
    assert.doesNotMatch(tagRow, /\d[\d,]*\s+(scents|guides|photos|tests|stars|users|projects)/, tagRow);
  }
});

test('every image reserves its space before it loads', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length > 0);
  for (const img of imgs) {
    // The Sentinel dashboard and the earlier Sillage design had
    // no width or height: the page reflowed around each when it
    // arrived, unlike every other screenshot on the page.
    assert.match(img, /width="\d+"/, img);
    assert.match(img, /height="\d+"/, img);
  }
});

test('guestbook clear and download need a doodle first', () => {
  const guestbook = fs.readFileSync(path.join(root, 'guestbook.html'), 'utf8');
  // Clearing a blank canvas pushed an undo snapshot of nothing,
  // and Download saved a blank PNG to attach to an entry: both
  // acted as if a doodle existed when none did.
  assert.match(guestbook, /id="clearDoodle" disabled/);
  assert.match(guestbook, /id="downloadDoodle" disabled/);
  assert.match(guestbook, /hasDrawing/);
});

test('guestbook drawing after a mid-stroke clear still counts', () => {
  const guestbook = fs.readFileSync(path.join(root, 'guestbook.html'), 'utf8');
  // Clearing (or undoing) with a second finger mid-stroke set
  // the flag false, and the first finger kept drawing a doodle
  // Clear and Download then refused to act on.
  assert.match(guestbook, /pointermove[\s\S]*?hasDrawing = true/);
});

test('filtering does not strand focus inside a hidden card', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // A keyboard user tabbed to a card link, then pressed a filter
  // that hid that card (or closed the other-projects panel over
  // it, or hid the carousel controls under the focused button):
  // focus fell to the page body and the next Tab restarted from
  // the top. Focus returns to the filter that was pressed.
  assert.match(main, /activeElement[\s\S]*?closest\('\[hidden\], \.is-hidden'\)/);
  assert.match(main, /otherPanel\.inert && otherPanel\.contains\(active\)/);
  assert.match(main, /button\.focus\(\{preventScroll: true\}\)/);
  assert.match(main, /controls\.hidden && controls\.contains\(document\.activeElement\)[\s\S]*?track\.focus/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('a carousel arrow does not disable itself under focus', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // Clicking Next to the end of the carousel disabled the very
  // button keyboard focus was sitting on, and focus fell to the
  // page body: the next Tab restarted from the top. The track
  // is the keyboard home for this carousel, as it already is
  // when the controls hide.
  assert.match(main, /previous\.disabled[\s\S]*?document\.activeElement[\s\S]*?track\.focus/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('other projects are reachable without JavaScript', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // The panel shipped inert and visibility-hidden in the raw
  // HTML, so with JavaScript off the toggle was dead and every
  // project behind it was unreachable. The script closes the
  // panel on load instead; a noscript style opens it.
  assert.doesNotMatch(html, /id="otherProjectsPanel"[^>]*\binert\b/);
  assert.match(html, /<noscript><style>[\s\S]*?\.other-projects-panel\s*\{[^}]*visibility:\s*visible/);
  assert.match(main, /setOtherOpen\(false\)/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('guestbook buttons do not disable themselves under focus', () => {
  const guestbook = fs.readFileSync(path.join(root, 'guestbook.html'), 'utf8');
  // Pressing Clear emptied the canvas and disabled Clear (and
  // Download) under the very focus that pressed it; undoing the
  // last stroke did the same to Undo. Focus fell to the page
  // body and the next Tab restarted from the top. The canvas is
  // the keyboard home here.
  assert.match(guestbook, /document\.activeElement/);
  assert.match(guestbook, /canvas\.focus\(\{ preventScroll: true \}\)/);
});

test('github stats label says only what happened', () => {
  const stats = fs.readFileSync(path.join(root, 'scripts/github-stats.js'), 'utf8');
  // A fresh fetch claimed "Saved for 15 minutes" before the save
  // was even attempted, so a browser that refused storage still
  // promised a cache that did not exist. And saved data shown
  // after a failed refresh — hours old, refresh just tried —
  // said it "refreshes on a later visit once it is 15 minutes
  // old", as if it were still young and unrefreshed.
  assert.match(stats, /let savedOk = false;/);
  assert.match(stats, /savedOk = true;/);
  assert.match(stats, /render\(data, savedOk \? 'fresh-saved' : 'fresh'\);/);
  assert.match(stats, /render\(cached, 'stale'\);/);
  assert.match(stats, /Live data could not be loaded just now/);
  assert.match(html, /scripts\/github-stats\.js\?v=micro-10/);
});

test('the winning move does not disable itself under focus', () => {
  const rps = fs.readFileSync(path.join(root, 'demos/RockPaperScissorsGUI/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/RockPaperScissorsGUI/index.html'), 'utf8');
  // The move that ended the match disabled every choice button,
  // including the one keyboard focus was sitting on: focus fell
  // to the page body instead of landing on New match.
  assert.match(rps, /document\.activeElement/);
  assert.match(rps, /byId\('restart'\)\.focus\(\{preventScroll:true\}\)/);
  assert.match(page, /app\.js\?v=11/);
});

test('game over does not disable Pause under focus', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // Dying with keyboard focus on Pause disabled the very button
  // focus was sitting on, and focus fell to the page body
  // instead of landing on Start / restart.
  assert.match(snake, /document\.activeElement===byId\('pause'\)/);
  assert.match(snake, /byId\('start'\)\.focus\(\{preventScroll:true\}\)/);
  assert.match(page, /app\.js\?v=13/);
});

test('a mistyped address lands on a page with a way back', () => {
  // Without a 404 page a mistyped demo link stranded the
  // visitor on the host's generic error with no route home.
  // Links are absolute: the page is served at any depth.
  const page = fs.readFileSync(path.join(root, '404.html'), 'utf8');
  assert.match(page, /href="\/portfolio-website\/"/);
  assert.match(page, /noindex/);
});

test('line separators and C1 controls are invisible marks too', () => {
  // The mark sets caught bidi overrides and zero-width marks
  // but not U+2028/U+2029 or the C1 controls: a repo
  // description, place name or generated-portfolio field
  // carrying one printed a line break (or a control) its
  // author never wrote, splitting the text into wording that
  // reads as a second line of record.
  const stats = fs.readFileSync(path.join(root, 'scripts/github-stats.js'), 'utf8');
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const weather = fs.readFileSync(path.join(root, 'demos/weather-app/app.js'), 'utf8');
  const rps = fs.readFileSync(path.join(root, 'demos/RockPaperScissorsGUI/app.js'), 'utf8');
  for (const source of [stats, generator, weather, rps]) {
    assert.match(source, /\\u007f-\\u009f/);
    assert.match(source, /\\u2028\\u2029/);
  }
  assert.match(html, /scripts\/github-stats\.js\?v=micro-10/);
  const generatorPage = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  assert.match(generatorPage, /portfolio\.js\?v=21/);
  const weatherPage = fs.readFileSync(path.join(root, 'demos/weather-app/index.html'), 'utf8');
  assert.match(weatherPage, /app\.js\?v=17/);
});

test('a busy search does not disable the button under focus', () => {
  // Pressing Find locations (or Convert) disabled every input
  // including the button keyboard focus was sitting on, and
  // focus fell to the page body for the whole fetch — the same
  // stranding fixed in the games and guestbook. The status
  // line is the keyboard home while busy, and focus returns
  // to the control that was pressed when the fetch lands.
  const weather = fs.readFileSync(path.join(root, 'demos/weather-app/app.js'), 'utf8');
  const weatherPage = fs.readFileSync(path.join(root, 'demos/weather-app/index.html'), 'utf8');
  const currency = fs.readFileSync(path.join(root, 'demos/currency-converter/app.js'), 'utf8');
  const currencyPage = fs.readFileSync(path.join(root, 'demos/currency-converter/index.html'), 'utf8');
  assert.match(weather, /busyFocus/);
  assert.match(weather, /\$\('status'\)\.focus\(\{preventScroll:true\}\)/);
  assert.match(weatherPage, /id="status"[^>]*tabindex="-1"/);
  assert.match(weatherPage, /app\.js\?v=17/);
  assert.match(currency, /busyFocus/);
  assert.match(currency, /byId\('result'\)\.focus\(\{preventScroll:true\}\)/);
  assert.match(currencyPage, /id="result"[^>]*tabindex="-1"/);
  assert.match(currencyPage, /app\.js\?v=11/);
});

test('stars and forks do not borrow upstream numbers', () => {
  const stats = require('node:fs').readFileSync(require('node:path').join(root, 'scripts/github-stats.js'), 'utf8');
  // The totals summed every owned repository, forks included, so
  // stars and forks earned by an upstream project printed as
  // this account's. The cache key moved with the meaning.
  assert.match(stats, /repos\.filter\(repo => !repo\.fork\)[\s\S]*stargazers_count/);
  assert.match(stats, /repos\.filter\(repo => !repo\.fork\)[\s\S]*forks_count/);
  assert.match(stats, /portfolio:github:t3hj:v2/);
  assert.match(html, /stars and forks count original repositories only/);
});

test('downloading the generated portfolio does not strand focus', () => {
  const generator = require('node:fs').readFileSync(require('node:path').join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = require('node:fs').readFileSync(require('node:path').join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // Download hid itself while keyboard focus sat on it, so focus
  // fell to the page body for the whole export and stayed there.
  assert.match(generator, /document\.activeElement === button[\s\S]*portfolioName/);
  assert.match(generator, /button\.focus\(\{ preventScroll: true \}\)/);
  assert.match(page, /id="portfolioName"[^>]*tabindex="-1"/);
  assert.match(page, /portfolio\.js\?v=21/);
});

test('added experience and education fields carry real labels', () => {
  const generator = require('node:fs').readFileSync(require('node:path').join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = require('node:fs').readFileSync(require('node:path').join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // The added rows were placeholder-only: once filled, a screen
  // reader had no name for any of the seven fields.
  for (const label of ['Job title', 'Company', 'Duration', 'Description', 'Degree', 'Institution', 'Year']) {
    assert.match(generator, new RegExp(`aria-label="${label}"`), label);
  }
  assert.match(page, /portfolio\.js\?v=21/);
});

test('snake does not hijack browser shortcuts', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // The document key handler never looked at modifiers, so
  // Ctrl+P paused the game and swallowed the print shortcut,
  // and Alt+Arrow steered instead of navigating.
  assert.match(snake, /event\.ctrlKey\|\|event\.metaKey\|\|event\.altKey/);
  assert.match(page, /app\.js\?v=13/);
});

test('a conversion too small to represent is not printed as zero', () => {
  const unit = fs.readFileSync(path.join(root, 'demos/unit-converter/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/unit-converter/index.html'), 'utf8');
  // Tiny results kept their significant digits, but a result
  // below the smallest representable number underflowed to
  // exactly 0 and printed as an equality with nothing:
  // 5e-324 metres "equals" 0 kilometres.
  assert.match(unit, /converted===0&&Number\(value\)!==0&&byId\('category'\)\.value!=='Temperature'/);
  assert.match(unit, /Result is too small/);
  assert.match(page, /app\.js\?v=9/);
});

test('a minus-zero amount is not negative money', () => {
  const currency = fs.readFileSync(path.join(root, 'demos/currency-converter/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/currency-converter/index.html'), 'utf8');
  // "-0" is not below zero, so it passed the amount check, and
  // currency formatting printed it as -£0.00: a debt of nothing,
  // and the same-currency line spelled it "-0 GBP = -0 GBP".
  assert.match(currency, /amount===0\?0:amount/);
  assert.match(page, /app\.js\?v=11/);
});

test('holding P does not flicker snake pause on and off', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // Key repeat fired the pause toggle many times a second while
  // P was held: the game flickered paused/running and where it
  // landed depended on the exact moment the key came up.
  assert.match(snake, /event\.key\.toLowerCase\(\)==='p'&&running&&!event\.repeat/);
  assert.match(page, /app\.js\?v=13/);
});

test('a three-digit year is not a four-digit year', () => {
  const age = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/script.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/index.html'), 'utf8');
  // "99" was refused with "Use a four-digit year", but "999"
  // and "100" — three digits, the same ambiguity a digit
  // longer — were accepted and aged a thousand years.
  assert.match(age, /year < 1000/);
  assert.match(page, /script\.js\?v=9/);
});

test('losing pointer capture ends the guestbook stroke', () => {
  const guestbook = fs.readFileSync(path.join(root, 'guestbook.html'), 'utf8');
  // Pointer capture can be taken away mid-stroke (a system
  // gesture, the browser reclaiming the pointer) without a
  // pointerup or pointercancel reaching the canvas: drawing
  // stayed true, so the next finger or click was refused as
  // a second pointer and the canvas never drew again.
  assert.match(guestbook, /addEventListener\('lostpointercapture', endStroke\)/);
});

test('a same-currency conversion is formatted like any other', () => {
  const currency = fs.readFileSync(path.join(root, 'demos/currency-converter/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/currency-converter/index.html'), 'utf8');
  // Every fetched conversion printed through the currency
  // formatter, but the same-currency shortcut printed the raw
  // number: "1000000 GBP = 1000000 GBP" beside a page that
  // elsewhere says £1,000,000.00.
  assert.doesNotMatch(currency, /amount\+' '\+from\+' = '\+amount/);
  assert.match(currency, /same currency; no exchange needed/);
  assert.match(page, /app\.js\?v=11/);
});

test('a blank city is asked for, not searched for', () => {
  const weather = fs.readFileSync(path.join(root, 'demos/weather-app/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/weather-app/index.html'), 'utf8');
  // Two spaces pass the input's minlength, so a blank city was
  // sent to the geocoding service and came back as "No
  // matching locations" — a search result for a place nobody
  // named, instead of asking for the city.
  assert.match(weather, /Enter a city or town first/);
  assert.match(page, /app\.js\?v=17/);
});

test('a minus-zero measurement is not negative either', () => {
  const unit = fs.readFileSync(path.join(root, 'demos/unit-converter/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/unit-converter/index.html'), 'utf8');
  // "-0" is not below zero, so it passed the negative check,
  // and the formatter printed it back signed: "-0 Meters =
  // -0 Kilometers", a length below nothing. Zero formats as
  // zero on both sides of the equality.
  assert.match(unit, /const fmt=n=>\{n=n===0\?0:n;/);
  assert.match(page, /app\.js\?v=9/);
});

test('the snake cannot be coloured into the board', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // The colour picker offers the board's own navy: choosing it
  // (or anything near it) made the head vanish into the
  // background mid-game, with the score still counting a snake
  // nobody could see. A colour too close to the board keeps
  // the default green, and says so.
  assert.match(snake, /too close to the board/);
  assert.match(snake, /headColor\(\)/);
  assert.match(page, /app\.js\?v=13/);
});

test('the snake head cannot match the food or its body', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // The board contrast check stopped the head vanishing into
  // the background, but the picker also offers the food's blue
  // and the body's pale green: choosing either made the head
  // indistinguishable from what it was chasing or trailing.
  assert.match(snake, /#5aa9ff/);
  assert.match(snake, /too close to the board, food or body/);
  assert.match(page, /app\.js\?v=13/);
});

test('a credential in a profile link path stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // The query and fragment were stripped, but a token segment
  // in the path — plain, behind an encoded slash, or as a
  // matrix parameter — printed beside the name in a portfolio
  // meant to be sent to employers.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  assert.equal(safeURL('https://www.linkedin.com/in/tehj/token/abc123', 'linkedin.com', true), '');
  assert.equal(safeURL('https://github.com/t3hj/%2Ftoken%2Fabc123', 'github.com'), '');
  assert.equal(safeURL('https://github.com/t3hj;token=abc123', 'github.com'), '');
  assert.equal(safeURL('https://www.linkedin.com/in/tehj?trk=x', 'linkedin.com', true),
    'https://www.linkedin.com/in/tehj');
  assert.equal(safeURL('https://github.com/t3hj', 'github.com'), 'https://github.com/t3hj');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('an underscore does not hide a profile credential either', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // A colon or hyphen gluing the name to its value was
  // refused, but the same segment glued with an underscore,
  // dot or tilde printed beside the name, as did a pwd,
  // session key or security code segment.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  assert.equal(safeURL('https://github.com/t3hj/token_abc123', 'github.com'), '');
  assert.equal(safeURL('https://github.com/t3hj/token.abc123', 'github.com'), '');
  assert.equal(safeURL('https://www.linkedin.com/in/tehj/pwd/abc123', 'linkedin.com', true), '');
  assert.equal(safeURL('https://github.com/t3hj/session_key/abc123', 'github.com'), '');
  assert.equal(safeURL('https://github.com/t3hj/security_code/123456', 'github.com'), '');
  assert.equal(safeURL('https://github.com/t3hj/token-ring', 'github.com'),
    'https://github.com/t3hj/token-ring');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('a large conversion is grouped, not scientific', () => {
  const unit = fs.readFileSync(path.join(root, 'demos/unit-converter/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/unit-converter/index.html'), 'utf8');
  // At a quadrillion the formatter switched to scientific
  // notation with eleven decimal places ("1.00000000000e+15
  // Meters") beside a page that groups every smaller number,
  // and a tiny result kept its precision padding
  // ("0.000999900000000"). Both sides read as measurements.
  const fmtStart = unit.indexOf('const fmt=');
  const fmt = new Function(`${unit.slice(fmtStart, unit.indexOf(';say(', fmtStart))}; return fmt;`)();
  assert.equal(fmt(1e15), (1e15).toLocaleString(undefined, { maximumSignificantDigits: 12 }));
  assert.ok(!fmt(1e15).includes('e+'));
  assert.equal(fmt(0.0009999), '0.0009999');
  assert.equal(fmt(5e-7), '5e-7');
  assert.equal(fmt(1000000), (1000000).toLocaleString(undefined, { maximumSignificantDigits: 12 }));
  assert.match(page, /app\.js\?v=9/);
});

test('an age error is announced where it belongs', () => {
  const age = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/script.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/index.html'), 'utf8');
  // A failed calculation wrote its errors into unlabelled
  // spans beside the fields and left focus on Calculate: a
  // screen reader heard the results reset to dashes and
  // nothing about which field was wrong or why. Each error
  // is described by its field, marked invalid, and focus
  // lands on the first field that needs fixing.
  for (const field of ['day', 'month', 'year']) {
    assert.match(page, new RegExp(`id="${field}"[^>]*aria-describedby="${field}-error"`), field);
    assert.match(page, new RegExp(`id="${field}-error"`), field);
  }
  assert.match(age, /aria-invalid/);
  assert.match(age, /focusFirstError/);
  assert.match(page, /script\.js\?v=9/);
});

test('an age result is announced once, not counted aloud', () => {
  const age = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/script.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/age-calculator-app-main/index.html'), 'utf8');
  // The animated numbers sat inside a polite live region, so
  // a screen reader was read the count-up frames — or missed
  // the final age among them. The animation is visual only;
  // the finished age is announced once, in words.
  assert.doesNotMatch(page, /class="results"[^>]*aria-live/);
  assert.match(page, /id="age-status"[^>]*role="status"/);
  assert.match(age, /age-status/);
  assert.match(age, /Age: /);
  assert.match(page, /script\.js\?v=9/);
});

test('matching places with the same name can be told apart', () => {
  const weather = fs.readFileSync(path.join(root, 'demos/weather-app/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/weather-app/index.html'), 'utf8');
  // Two matching places with the same name, region and
  // country printed as identical options: choosing between
  // them was a coin flip, and the forecast that followed
  // could be for the other one. A duplicated label carries
  // its coordinates; a unique one stays plain.
  assert.match(weather, /labels\.filter\(other=>other===label\)\.length>1/);
  assert.match(weather, /latitude\.toFixed\(4\)/);
  assert.match(weather, /longitude\.toFixed\(4\)/);
  assert.match(page, /app\.js\?v=17/);
});

test('a multiline field keeps its words apart', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // The invisible-mark stripper removed newlines and tabs
  // outright, so a two-line summary or job description
  // printed with its lines joined into one word. Line breaks
  // are spacing, not marks: they become a space, while bidi
  // overrides still go.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const plainText = new Function(`${helpers}; return plainText;`)();
  assert.equal(plainText('Built the register.\nTaught 500 students.'), 'Built the register. Taught 500 students.');
  assert.equal(plainText('React\tTypeScript'), 'React TypeScript');
  assert.equal(plainText('a\u202eb'), 'ab');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('nearby same-named places still differ in the list', () => {
  const weather = fs.readFileSync(path.join(root, 'demos/weather-app/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/weather-app/index.html'), 'utf8');
  // Coordinates at two decimals told same-named places apart
  // only when they were kilometres apart: two Londons a few
  // hundred metres apart both printed "(51.50, -0.12)" and
  // the coin flip the coordinates were meant to end was back.
  // Four decimals separate places about ten metres apart.
  assert.match(weather, /latitude\.toFixed\(4\)/);
  assert.match(weather, /longitude\.toFixed\(4\)/);
  assert.doesNotMatch(weather, /toFixed\(2\)/);
  assert.match(page, /app\.js\?v=17/);
});

test('a recovery code in a profile link stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // Token and session segments were refused, but the same
  // credential named a recovery or backup code, a TOTP, MFA
  // or 2FA value, an authenticator or magic-link segment, or
  // a password-reset segment printed beside the name in a
  // portfolio meant to be sent to employers.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/recovery-code/abc123',
    'https://github.com/t3hj/backup-code/abc123',
    'https://www.linkedin.com/in/tehj/totp/123456',
    'https://github.com/t3hj/mfa/123456',
    'https://github.com/t3hj/2fa/123456',
    'https://github.com/t3hj/authenticator/123456',
    'https://github.com/t3hj/magic-link/abc123',
    'https://www.linkedin.com/in/tehj/password-reset/abc123',
  ]) {
    const host = url.includes('linkedin') ? 'linkedin.com' : 'github.com';
    assert.equal(safeURL(url, host, host === 'linkedin.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/recovery-road', 'github.com'),
    'https://github.com/t3hj/recovery-road');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('a repeated status is announced again', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // Copying the email twice, or pressing the same project
  // filter twice, set the polite live region to the text it
  // already held: a screen reader announced nothing the
  // second time, so the second copy (or filter) read as if
  // it had not happened. The status clears and lands again.
  assert.match(main, /const announce = \(status, text\)/);
  assert.match(main, /status\.textContent = ''/);
  assert.match(main, /requestAnimationFrame/);
  assert.match(main, /announce\(status, 'Email address copied\.'\)/);
  assert.match(main, /announce\(filterStatus,/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('a cleared status does not announce the old message again', () => {
  const main = fs.readFileSync(path.join(root, 'scripts/main.js'), 'utf8');
  // Pressing the same filter twice cleared the status to
  // announce it again next frame; pressing All inside that
  // frame cleared it for good, but the pending repeat saw
  // the empty status it expected and put "Showing N of M
  // projects" back beside the unfiltered grid. A newer
  // message, empty or not, wins over a pending repeat.
  assert.match(main, /announceRuns/);
  assert.match(main, /announceRuns\.get\(status\) === run/);
  assert.match(html, /scripts\/main\.js\?v=micro-9/);
});

test('snake steering straight does not eat the next turn', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // Pressing the direction the snake already travels set
  // the one-turn-per-tick lock, so a real turn pressed
  // straight after it, inside the same tick, was ignored
  // and the snake carried on into the wall. Steering
  // straight is not a turn and must not spend the lock.
  assert.match(snake, /next\.x===direction\.x&&next\.y===direction\.y/);
  assert.match(page, /app\.js\?v=13/);
});

test('a good snake colour retires the colour warning', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // Choosing a colour too close to the board warned that
  // the snake stays green; choosing a good colour after it
  // changed the head but left the warning standing, saying
  // the snake stays green beside a head that no longer was.
  assert.match(snake, /colourWarning/);
  assert.match(snake, /status\.textContent===colourWarning/);
  assert.match(page, /app\.js\?v=13/);
});

test('a bare recovery segment in a profile link stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // A recovery-code segment was refused, but the same
  // credential named recovery or backup alone, a magic,
  // sign-in, login or reset link, a verification, email or
  // SMS code, an authenticator or TOTP code spelled with
  // its code, an auth or master key, or a passphrase
  // printed beside the name in a portfolio meant to be
  // sent to employers.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/recovery/abc123',
    'https://github.com/t3hj/backup/abc123',
    'https://github.com/t3hj/magic/abc123',
    'https://www.linkedin.com/in/tehj/signin/abc123',
    'https://github.com/t3hj/login-link/abc123',
    'https://github.com/t3hj/reset-link/abc123',
    'https://www.linkedin.com/in/tehj/verification/123456',
    'https://github.com/t3hj/email-code/123456',
    'https://github.com/t3hj/sms-code/123456',
    'https://github.com/t3hj/authenticator-code/123456',
    'https://github.com/t3hj/totp-code/123456',
    'https://github.com/t3hj/auth-key/abc123',
    'https://github.com/t3hj/master-key/abc123',
    'https://github.com/t3hj/passphrase/abc123',
  ]) {
    const host = url.includes('linkedin') ? 'linkedin.com' : 'github.com';
    assert.equal(safeURL(url, host, host === 'linkedin.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/recovery-road', 'github.com'),
    'https://github.com/t3hj/recovery-road');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('an otp code segment in a profile link stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // A recovery-code segment was refused, but the same
  // credential named an otp, pin, reset, mfa, activation,
  // door, gate, alarm or entry code, a seed, recovery or
  // backup phrase or mnemonic, an activation, licence,
  // license, product, ssh or encryption key, or a sign-in
  // link printed beside the name in a portfolio meant to
  // be sent to employers.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/otp-code/482913',
    'https://github.com/t3hj/pin-code/482913',
    'https://github.com/t3hj/reset-code/482913',
    'https://github.com/t3hj/mfa-code/482913',
    'https://github.com/t3hj/activation-code/482913',
    'https://github.com/t3hj/door-code/482913',
    'https://github.com/t3hj/gate-code/482913',
    'https://github.com/t3hj/alarm-code/482913',
    'https://github.com/t3hj/entry-code/482913',
    'https://github.com/t3hj/seed-phrase/alpha-bravo',
    'https://github.com/t3hj/recovery-phrase/alpha-bravo',
    'https://github.com/t3hj/backup-phrase/alpha-bravo',
    'https://github.com/t3hj/mnemonic/alpha-bravo',
    'https://github.com/t3hj/activation-key/abc123',
    'https://github.com/t3hj/licence-key/abc123',
    'https://github.com/t3hj/license-key/abc123',
    'https://github.com/t3hj/product-key/abc123',
    'https://github.com/t3hj/ssh-key/abc123',
    'https://github.com/t3hj/encryption-key/abc123',
    'https://github.com/t3hj/sign-in-link/abc123',
  ]) {
    assert.equal(safeURL(url, 'github.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/doorway', 'github.com'),
    'https://github.com/t3hj/doorway');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('the snake colour warning does not eat the game over', () => {
  const snake = fs.readFileSync(path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  // Choosing a refused colour after game over replaced
  // "Game over" with the colour warning, and choosing a
  // good colour then restored the opening line: the result
  // of the game just played was gone from the status. The
  // warning borrows the status line and hands back what
  // was there.
  assert.match(snake, /statusBeforeWarning/);
  assert.match(snake, /statusBeforeWarning=status\.textContent/);
  assert.match(snake, /status\.textContent=statusBeforeWarning/);
  assert.match(page, /app\.js\?v=13/);
});

test('a security key segment in a profile link stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // An otp code segment was refused, but the same credential
  // named a security, backup, hardware or network key, a
  // passkey, a lock, safe, garage, keypad, combination or wifi
  // code, or a verification, one-time, entry, door, alarm or
  // gate pin printed beside the name in a portfolio meant to
  // be sent to employers.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/security-key/abc123',
    'https://github.com/t3hj/passkey/abc123',
    'https://github.com/t3hj/lock-code/482913',
    'https://github.com/t3hj/safe-code/482913',
    'https://github.com/t3hj/garage-code/482913',
    'https://github.com/t3hj/keypad-code/482913',
    'https://github.com/t3hj/combination-code/482913',
    'https://github.com/t3hj/wifi-code/abc123',
    'https://github.com/t3hj/backup-key/abc123',
    'https://github.com/t3hj/hardware-key/abc123',
    'https://github.com/t3hj/network-key/abc123',
    'https://github.com/t3hj/verification-pin/482913',
    'https://github.com/t3hj/one-time-pin/482913',
    'https://github.com/t3hj/entry-pin/482913',
    'https://github.com/t3hj/door-pin/482913',
    'https://github.com/t3hj/alarm-pin/482913',
    'https://github.com/t3hj/gate-pin/482913',
  ]) {
    assert.equal(safeURL(url, 'github.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/doorway', 'github.com'),
    'https://github.com/t3hj/doorway');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('the qr code says what it is, and says it again', () => {
  const qr = fs.readFileSync(path.join(root, 'demos/qr-code-generator/app.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/qr-code-generator/index.html'), 'utf8');
  // The canvas carried an aria-label with no role to hang it
  // on, so a screen reader met an unlabelled graphic where the
  // code was. And generating the same code twice set the
  // status to the text it already held, announcing nothing
  // the second time. The status clears and lands again.
  assert.match(page, /<canvas id="qr" hidden role="img" aria-label="Generated QR code">/);
  assert.match(qr, /function say\(text\)/);
  assert.match(qr, /status\.textContent===text/);
  assert.match(qr, /requestAnimationFrame/);
  assert.match(qr, /say\('QR code ready\./);
  assert.match(page, /app\.js\?v=2/);
});

test('a spendable code segment stays out of the generated portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // A security key segment was refused, but the same value
  // named an invite, referral, gift, promo, discount, coupon
  // or reward code, a gift card, a voucher, or a collection,
  // locker or pickup code printed beside the name in a
  // portfolio meant to be sent to employers — spendable
  // money, or the code that opens the locker. A signing key
  // is the credential beside the encryption key.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/invite-code/abc123',
    'https://github.com/t3hj/referral-code/abc123',
    'https://github.com/t3hj/gift-code/abc123',
    'https://github.com/t3hj/promo-code/abc123',
    'https://github.com/t3hj/discount-code/abc123',
    'https://github.com/t3hj/coupon-code/abc123',
    'https://github.com/t3hj/reward-code/abc123',
    'https://github.com/t3hj/gift-card/abc123',
    'https://github.com/t3hj/voucher/abc123',
    'https://github.com/t3hj/e-voucher/abc123',
    'https://github.com/t3hj/collection-code/482913',
    'https://github.com/t3hj/locker-code/482913',
    'https://github.com/t3hj/pickup-code/482913',
    'https://github.com/t3hj/signing-key/abc123',
  ]) {
    assert.equal(safeURL(url, 'github.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/doorway', 'github.com'),
    'https://github.com/t3hj/doorway');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('the password and unit demos say it again', () => {
  // Generating a second password, copying it twice, or
  // converting the same value twice set the status/result
  // live region to the text it already held, announcing
  // nothing the second time — the QR demo's bug, in the
  // demos beside it. The status clears and lands again.
  for (const [demo, version] of [['password-generator', 4],
    ['unit-converter', 9]]) {
    const app = fs.readFileSync(path.join(root, `demos/${demo}/app.js`), 'utf8');
    const page = fs.readFileSync(path.join(root, `demos/${demo}/index.html`), 'utf8');
    assert.match(app, /function say\(text\)/, demo);
    assert.match(app, /\.textContent===text/, demo);
    assert.match(app, /requestAnimationFrame/, demo);
    assert.match(page, new RegExp(`app\\.js\\?v=${version}`), demo);
  }
});

test('the currency, weather and rock paper scissors demos say it again', () => {
  // Converting, searching or playing again set the status
  // live region to the text it already held — the same
  // quote, the same error, the same drawn round —
  // announcing nothing the second time, the QR demo's bug
  // in the demos beside it. The status clears and lands
  // again.
  for (const [demo, version] of [['currency-converter', 11],
    ['weather-app', 17], ['RockPaperScissorsGUI', 11]]) {
    const app = fs.readFileSync(path.join(root, `demos/${demo}/app.js`), 'utf8');
    const page = fs.readFileSync(path.join(root, `demos/${demo}/index.html`), 'utf8');
    assert.match(app, /function say\(text\)/, demo);
    assert.match(app, /\.textContent===text/, demo);
    assert.match(app, /requestAnimationFrame/, demo);
    assert.match(page, new RegExp(`app\\.js\\?v=${version}`), demo);
  }
});

test('a plural or bare invite segment stays out of the generated portfolio', () => {
  // Every credential name was judged in the singular, so a
  // tokens, passwords, backup codes, invite codes or
  // vouchers segment printed beside the name in a
  // portfolio meant for employers, as did a spendable
  // code named without the word code — an invite,
  // referral, coupon or promo — the code that opens a
  // lock named an unlock, entry, door or key code, a safe
  // combination or a combination, the key named an
  // authenticator, PGP, GPG or subscription key, and a
  // booking, reservation or ticket code.
  const generator = fs.readFileSync(
    path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(
    path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const segment of [
    'tokens', 'passwords', 'secrets', 'passcodes', 'pins',
    'vouchers', 'gift-cards', 'invite-codes', 'promo-codes',
    'backup-codes', 'recovery-codes', 'api-keys',
    'private-keys', 'seed-phrases', 'magic-links',
    'sessions', 'credentials', 'passkeys', 'lock-codes',
    'signing-keys', 'collection-codes', 'locker-codes',
    'invite', 'referral', 'coupon', 'promo', 'unlock-code',
    'entry-key', 'door-key', 'key-code', 'safe-combination',
    'combination', 'authenticator-key', 'pgp-key', 'gpg-key',
    'subscription-key', 'booking-code', 'reservation-code',
    'ticket-code',
  ]) {
    assert.equal(safeURL(`https://github.com/t3hj/${segment}/abc123`,
      'github.com'), '', segment);
  }
  assert.equal(safeURL('https://github.com/t3hj/doorway', 'github.com'),
    'https://github.com/t3hj/doorway');
  assert.equal(safeURL('https://github.com/t3hj/games', 'github.com'),
    'https://github.com/t3hj/games');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('the age and snake demos say it again', () => {
  // Calculating the same age twice, or restarting snake
  // while it was already running, set the status live
  // region to the text it already held, announcing
  // nothing the second time — the QR demo's bug, in the
  // two demos beside it that never got the fix. The
  // status clears and lands again.
  const age = fs.readFileSync(
    path.join(root, 'demos/age-calculator-app-main/script.js'), 'utf8');
  const agePage = fs.readFileSync(
    path.join(root, 'demos/age-calculator-app-main/index.html'), 'utf8');
  assert.match(age, /function say\(text\)/);
  assert.match(age, /statusEl\.textContent === text/);
  assert.match(age, /requestAnimationFrame/);
  assert.match(agePage, /script\.js\?v=9/);
  const snake = fs.readFileSync(
    path.join(root, 'demos/SnakeGame/app.js'), 'utf8');
  const snakePage = fs.readFileSync(
    path.join(root, 'demos/SnakeGame/index.html'), 'utf8');
  assert.match(snake, /function say\(text\)/);
  assert.match(snake, /\.textContent===text/);
  assert.match(snake, /requestAnimationFrame/);
  assert.match(snakePage, /app\.js\?v=13/);
});

test('a lock pin or order reference segment stays out of the generated portfolio', () => {
  // The pin and key spellings of the lock value — an
  // unlock, lock, safe, garage, keypad, combination,
  // wifi, master, security or card pin, or a lock, safe,
  // garage, keypad, wifi, unlock or combination key —
  // printed beside the name in a portfolio meant for
  // employers, as did the reference itself named an
  // order, receipt, invoice, booking, reservation,
  // ticket, confirmation, transaction, tracking, parcel,
  // shipment, consignment, waybill or reference segment,
  // an invitation, a gift certificate, store credit, a
  // credit note or a bare discount.
  const generator = fs.readFileSync(
    path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(
    path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const segment of [
    'unlock-pin', 'lock-pin', 'safe-pin', 'garage-pin',
    'keypad-pin', 'combination-pin', 'wifi-pin',
    'master-pin', 'security-pin', 'card-pin',
    'lock-key', 'safe-key', 'garage-key', 'keypad-key',
    'wifi-key', 'unlock-key', 'combination-key',
    'order', 'receipt', 'invoice', 'booking',
    'reservation', 'ticket', 'confirmation',
    'transaction', 'tracking', 'parcel', 'shipment',
    'consignment', 'waybill', 'reference', 'invitation',
    'gift-certificate', 'store-credit', 'credit-note',
    'discount',
  ]) {
    assert.equal(safeURL(`https://github.com/t3hj/${segment}/abc123`,
      'github.com'), '', segment);
  }
  assert.equal(safeURL('https://github.com/t3hj/doorway', 'github.com'),
    'https://github.com/t3hj/doorway');
  assert.equal(safeURL('https://github.com/t3hj/games', 'github.com'),
    'https://github.com/t3hj/games');
  assert.match(page, /portfolio\.js\?v=21/);
});

test('the Sillage capture does not outclaim the dated copy', () => {
  // The 18 Dec capture shows 2,098 in its pixels beside copy
  // dated 1 Jan saying 2,097: captioned only with the capture
  // date, the screenshot silently disagreed with the paragraph
  // above it. Until it is retaken, the caption says so.
  assert.match(html, /Fragrance Explorer · captured 18 Dec 2026 · catalogue count in the capture predates the dated copy above/);
});

test('every indexable page names its own canonical address', () => {
  // Home had one; the guestbook and all nine demos were real
  // indexable pages without one, so a query string, mirror or
  // index.html spelling could index as a second copy.
  const base = 'https://t3hj.github.io/portfolio-website/';
  const pages = [['guestbook.html', `${base}guestbook.html`]];
  for (const dir of fs.readdirSync(path.join(root, 'demos'))) {
    const page = path.join(root, 'demos', dir, 'index.html');
    if (fs.existsSync(page)) pages.push([`demos/${dir}/index.html`, `${base}demos/${dir}/`]);
  }
  assert.equal(pages.length, 10);
  for (const [file, url] of pages) {
    const page = fs.readFileSync(path.join(root, file), 'utf8');
    const found = [...page.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
    assert.equal(found.length, 1, `${file}: one canonical`);
    assert.equal(found[0][1], url, `${file}: canonical is itself`);
  }
});

test('the README counts match the dated copy on the page', () => {
  // The README promoted 599 pages into guide pages and dropped
  // the brand count the catalogue claim rests on.
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /2,097 scents across 192 brands, 560 guides on 599 pages and 134 bottle photos \(1 Jan 2027\)/);
  assert.doesNotMatch(readme, /599 guide|558 guides|135 bottle/);
});

test('the screenshot notes do not call a stale capture current', () => {
  // The page caption admits the 18 Dec capture predates the dated
  // 2,097 copy, but the provenance notes still called it rendered
  // from the current build showing 2,098, with no retake owed.
  const notes = fs.readFileSync(path.join(root, 'assets/projects/README.md'), 'utf8');
  assert.doesNotMatch(notes, /rendered from the current build/);
  assert.match(notes, /2,098 scents[^.]*predates the dated copy/);
  assert.match(notes, /retake is owed/);
});

test('the stale CV is not offered for download', () => {
  // The Dec 2026 CV PDF predates the checked claims and needs
  // regenerating; the repo said only "check the CV download", so
  // nothing stopped it being sent as current. Flag only here:
  // regenerating it is a separate, owner-checked step.
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(readme, /Tehj_Patel_CV\.pdf[^\n]*needs regenerating/);
  assert.match(readme, /do not send it as current/);
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(index, /Tehj_Patel_CV\.pdf/);
});

test('a cookie in a profile link stays out of the portfolio', () => {
  const generator = fs.readFileSync(path.join(root, 'demos/portfolio-generator/portfolio.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'demos/portfolio-generator/index.html'), 'utf8');
  // Token and order segments were refused, but the same value
  // named a cookie, a CVV, a card number, an IBAN or a client
  // id printed beside the name in a portfolio meant to be sent
  // to employers. A plain segment containing the word loads.
  const helpers = generator.slice(0, generator.indexOf('/* A field is a line'));
  const safeURL = new Function(`${helpers}; return safeURL;`)();
  for (const url of [
    'https://github.com/t3hj/cookie/abc123',
    'https://github.com/t3hj/session-cookie/abc123',
    'https://github.com/t3hj/cvv/123',
    'https://www.linkedin.com/in/tehj/gift-card-pin/4829',
    'https://github.com/t3hj/card-number/411111',
    'https://github.com/t3hj/iban/GB29',
    'https://github.com/t3hj/client-id/abc123',
    'https://github.com/t3hj/code-verifier/abc123',
  ]) {
    const host = url.includes('linkedin') ? 'linkedin.com' : 'github.com';
    assert.equal(safeURL(url, host, host === 'linkedin.com'), '', url);
  }
  assert.equal(safeURL('https://github.com/t3hj/cookie-jar', 'github.com'),
    'https://github.com/t3hj/cookie-jar');
  assert.match(page, /portfolio\.js\?v=21/);
});
