// Sanity checks for the chapter pages: run with `node tools/check_pages.js` from the site root.
// Fails (exit 1) on invalid flashcard/quiz JSON, out-of-range quiz answers, missing local
// files referenced by src/href, duplicate ids or broken in-page anchors.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'chapters');
let problems = 0;
const totals = { pages: 0, flashcards: 0, questions: 0 };

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dir, f), 'utf8');
  const report = (msg) => { console.error(`${f}: ${msg}`); problems++; };
  totals.pages++;

  for (const m of html.matchAll(/<script type="application\/json" class="(\w+)"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[2]); } catch (e) { report(`invalid ${m[1]} JSON: ${e.message}`); continue; }
    if (m[1] === 'flashcards') totals.flashcards += data.length;
    if (m[1] === 'quiz') {
      totals.questions += data.length;
      data.forEach((q, i) => { if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) report(`quiz item ${i + 1} has an invalid answer index`); });
    }
  }

  for (const m of html.matchAll(/(?:src|href)="([^"#:?]+)[^"]*"/g)) {
    if (!fs.existsSync(path.join(dir, m[1]))) report(`missing file ${m[1]}`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dups = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  if (dups.length) report(`duplicate ids: ${dups.join(', ')}`);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    if (m[1] !== 'top' && !ids.includes(m[1])) report(`anchor #${m[1]} has no target`);
  }
}

console.log(`${totals.pages} pages, ${totals.flashcards} flashcards, ${totals.questions} quiz questions, ${problems} problem(s)`);
process.exit(problems ? 1 : 0);
