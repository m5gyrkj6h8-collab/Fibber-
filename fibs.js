/* Fibber's voice and first screen. Loaded in the head, before the other scripts.
   1. Adds everyday claims and puts them first in the daily three.
   2. Adds the "What did you hear?" box and group chat replies.
   3. Makes the app a checker first. The quiz is optional and lives in Fib files. */
(function () {
const BIG = globalThis.FIBBER_MORE;
const MORE = [...(BIG?.CLAIMS || []),
  { id: 'hyper', topic: 'Food', say: 'Sugar makes kids hyper', verdict: 'false', why: 'A review that pooled 23 controlled studies found sugar did not change how children behave.', catch: 'A small effect in some children cannot be ruled out. Too much sugar is still bad for teeth.', src: 'JAMA review, 1995', url: 'https://pubmed.ncbi.nlm.nih.gov/7474248/', key: 'hyper(?:active)?\\b|sugar (?:rush|high)|sugar.{0,25}(?:kids?|child)', art: ['bag', 'Party Mix', '#ff9ccc', '#e8290b'] },
  { id: 'eggs', topic: 'Food', say: 'Eggs are bad for your heart, so limit them to three a week', verdict: 'false', why: 'That is old advice. The British Heart Foundation says there is no recommended limit on eggs as part of a balanced diet.', catch: 'If you have very high cholesterol or a heart condition, ask your GP or a dietitian.', src: 'British Heart Foundation', url: 'https://www.bhf.org.uk/what-we-do/news-from-the-bhf/news-archive/2015/may/eggs-and-cholesterol', key: '\\beggs?\\b', art: ['box', 'Six Eggs', '#ffd23f', '#e8290b'] },
  { id: 'brekkie', topic: 'Food', say: 'Skipping breakfast makes you put on weight', verdict: 'false', why: 'A BMJ review of trials found no good evidence that skipping breakfast leads to weight gain.', catch: 'Breakfast can still be a good way to get fibre. If you have diabetes, ask your care team before changing meals.', src: 'BMJ', url: 'https://beta-www.bmj.com/company/?p=9621', key: 'breakfast', art: ['box', 'Morning Os', '#ffae00', '#7a2b00'] },
  { id: 'honey', topic: 'Food', say: 'Honey does not count as sugar because it is natural', verdict: 'false', why: 'The NHS counts sugar in honey, maple syrup and agave as free sugars, the same group as table sugar.', catch: 'Adults should have no more than 30 g of free sugars a day. Never give honey to a baby under one.', src: 'NHS', url: 'https://www.nhs.uk/live-well/eat-well/food-types/how-does-sugar-in-our-diet-affect-our-health/', key: 'honey|agave|maple syrup|natural sugars?|refined sugar', art: ['tub', 'Pure Honey', '#ffb300', '#7a2b00'] },
  { id: 'juice', topic: 'Food', say: 'Three glasses of juice is three of your 5 A Day', verdict: 'false', why: 'Juice and smoothies count as one portion at most, however much you drink.', catch: 'The NHS suggests no more than 150 ml a day in total, with a meal.', src: 'NHS', url: 'https://www.nhs.uk/healthier-families/food-facts/sugar/', key: 'juice|smoothie', art: ['can', 'Fruit Juice', '#ff7a1a', '#ffd23f'] },
  { id: 'frozen', topic: 'Food', say: 'Frozen and tinned veg count towards your 5 A Day', verdict: 'true', why: 'Nearly every fresh, frozen, tinned or dried fruit and vegetable counts.', catch: 'Pick tins in water or natural juice.', src: 'NHS', url: 'https://www.nhs.uk/change4life/food-facts/five-a-day', key: 'frozen|tinned|canned|(?:5|five) a day', art: ['bag', 'Frozen Peas', '#17733b', '#d8f24b'] },
  { id: 'spud', topic: 'Food', say: 'Potatoes do not count towards your 5 A Day', verdict: 'true', why: 'The NHS leaves them out. Sweet potatoes do count.', catch: 'Not counting is not the same as bad for you.', src: 'NHS', url: 'https://www.nhs.uk/change4life/food-facts/five-a-day', key: 'potato(?:es)?|\\bchips\\b', art: ['bag', 'Spuds', '#a34a12', '#ffd98a'] },
];
const FIRST = ['hyper', 'vitd', 'detox', 'frozen', 'eggs', 'acv', 'seed', 'honey', 'collagen', 'fibre', 'brekkie', 'vitc', 'juice', 'spud', 'prob', 'protein', 'alkaline', 'rawmilk', 'natural', 'feed', 'approved', 'ninety', 'liq', 'turmeric', ...(globalThis.FIBBER_MORE?.DAYS || [])];
/* Same shuffle as app.js, first round only, so everyday claims land on the first days. */
function arrange(all) {
  const rank = f => { const i = FIRST.indexOf(f.id); return i < 0 ? FIRST.length : i; }, want = [...all].sort((a, b) => rank(a) - rank(b));
  const o = all.map((_, i) => i), out = []; let r = 17;
  for (let i = o.length - 1; i > 0; i--) { r = (r * 1103515245 + 12345) % 2147483648; const j = Math.floor(r / 2147483648 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  o.forEach((pos, n) => { out[pos] = want[n]; }); return out;
}
/* Returns up to three checked claims that match what was typed. It never invents a verdict. */
const SKIP = /^(?:about|always|better|cancer|cause|causes|cure|cures|every|everyone|food|foods|from|good|have|health|healthy|help|helps|make|makes|people|safe|should|some|that|them|they|this|with|your)$/;
const find = (t, facts) => {
  const s = t.replace(/[\u2018\u2019]/g, "'").trim(), hits = facts.map(f => [f, (s.match(new RegExp(f.key, 'gi')) || []).join('').length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  if (hits.length) return hits.slice(0, 3);
  /* One or two words with no exact match: look for them in the claims themselves. */
  const w = s.toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 3 && !SKIP.test(x)); if (!w.length || s.split(/\s+/).length > 2) return [];
  return facts.filter(f => w.every(x => new RegExp(`\\b${x.replace(/s$/, '')}`, 'i').test(f.say))).slice(0, 3);
};
const LINE = { true: 'This one is real.', unproven: 'Nobody has proved this one.', false: 'This one is a fib.' };
const chat = (f, link) => `About \u201c${f.say}\u201d\n\n${LINE[f.verdict]} ${f.why}\n\nSource: ${f.src}, ${f.url}${link ? `\nChecked on Fibber: ${link}` : ''}`;
if (typeof module !== 'undefined') module.exports = { MORE, arrange, find, chat, FIRST };
if (typeof document === 'undefined') return;

let F; Object.defineProperty(globalThis, 'FACTS', { configurable: true, get: () => F, set: v => { F = arrange([...v, ...MORE]); } });
document.addEventListener('DOMContentLoaded', () => {
  const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const h1 = (v, t) => { document.querySelector(`#v-${v} h1`).textContent = t; }, home = window.claude ? '' : location.origin + location.pathname; document.querySelector('.logo').innerHTML = `<svg width="44" height="44" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="44" fill="#d8f24b"/><path transform="translate(16 48) scale(1.02 1.08)" fill="#3b0820" fill-rule="evenodd" d="M0 0H58V27H31V38H53V63H31V96H0zM66 0H97V96H66zM105 0H142a25 25 0 0 1 17 43A29 29 0 0 1 140 96H105zM134 23V36H139a6.5 6.5 0 0 0 0-13zM134 57V73H140a8 8 0 0 0 0-16z"/><path d="M14 124L184 62L22 146L188 88" fill="none" stroke="#e8290b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>Fibber`;
  document.head.insertAdjacentHTML('beforeend', `<style>body nav{grid-template-columns:repeat(4,1fr)}#v-play .stage{height:236px}#v-play .stage svg{height:228px}#ask{margin:0 0 20px;padding:16px;background:#fff;border-radius:26px}#ask label{display:block;font:400 25px/1.1 "Lilita One","Arial Black",sans-serif;margin-bottom:10px}#ask .row{display:grid;grid-template-columns:1fr auto;gap:8px}#ask .row .b{width:auto;padding:10px 18px}#toPack{margin-top:10px}#ans:not(:empty){margin-top:12px}.vtag{display:inline-block;padding:5px 13px;border-radius:99px;font-weight:800;margin:8px 0;background:var(--ink);color:#fff}.true .vtag{background:var(--lime);color:var(--ink)}.false .vtag{background:var(--red)}#ans .vd,#daily .vd{display:none}.logo{display:flex;align-items:center;gap:10px}#ans .false h3,#daily.false h3{text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:3px}#streak,body:not(.quiz) #round,body:not(.quiz) #dayEnd,body:not(.quiz) #quizBack,body.quiz #ask,body.quiz #home{display:none!important}#home h2{margin:22px 0 10px}#home .chips{margin:0}#ideas summary{font-weight:700;padding:13px 0 5px;cursor:pointer}#ideas h3{margin:14px 0 8px}</style>`);

  /* The box */
  $('v-play').insertAdjacentHTML('afterbegin', `<form id="ask"><label for="heard">What did you hear?</label><div class="row"><input id="heard" autocomplete="off" enterkeyhint="search" placeholder="Eggs are bad for you"><button class="b red">Check</button></div><div id="ans" aria-live="polite"></div></form>`);
  const why = f => `<p>${esc(f.why)}</p><p style="margin-top:8px"><strong>Worth knowing:</strong> ${esc(f.catch)}</p><p class="small" style="margin:8px 0 12px">Source: <a href="${f.url}">${esc(f.src)}</a></p>`;
  const WORD = { true: 'True', unproven: 'Unproven', false: 'Fib' };
  $('ask').onsubmit = e => {
    e.preventDefault(); const t = $('heard').value.trim(); if (!t) { $('heard').focus(); return; } $('heard').blur();
    show(find(t, FACTS));
  };
  const show = hits => {
    $('ans').innerHTML = hits.length ? `<p class="small">${hits.length > 1 ? 'The closest claims we have checked' : 'The closest claim we have checked'}:</p>` + hits.map(f => `<div class="cl ${f.verdict}" style="border-top:2px solid var(--pink);padding-top:14px"><h3>\u201c${esc(f.say)}\u201d</h3><span class="vtag">${WORD[f.verdict]}</span>${why(f)}<button type="button" class="b" data-send="${f.id}">Send to the group chat</button><p class="small" role="status"></p></div>`).join('')
      : '<h3>We have not checked that one</h3><p style="margin-top:6px">So we will not guess. Try one main word, such as eggs or collagen, or search the <a href="https://www.nhs.uk/search/">NHS website</a>.</p>';
  };
  const toPack = () => { $('mPack').click(); location.hash = 'check'; };

  /* Home: shortcuts and one checked claim a day, with the answer shown */
  const PICKS = BIG?.PICKS || [['', [['Detox tea', 'detox'], ['Eggs', 'eggs']]]], chips = l => `<div class="chips">${l.map(([t, id]) => `<button type="button" data-pick="${id}">${t}</button>`).join('')}</div>`;
  const n = Math.max(0, Math.floor((new Date().setHours(12) - new Date(2026, 11, 30, 12)) / 864e5 + .1)), f0 = FACTS.find(f => f.id === FIRST[n % FIRST.length]);
  $('ask').insertAdjacentHTML('afterend', `<div id="home"><h2>Or pick one</h2>${chips(PICKS[0][1])}<details id="ideas"><summary>More to check</summary>${PICKS.slice(1).map(([t, l]) => `<h3>${t}</h3>${chips(l)}`).join('')}</details><button type="button" class="b" id="toPack" style="margin-top:20px">Scan a pack</button><h2>Claim of the day</h2><div class="sheet ${f0.verdict}" id="daily" style="margin-top:0"><h3>\u201c${esc(f0.say)}\u201d</h3><span class="vtag">${WORD[f0.verdict]}</span>${why(f0)}<button type="button" class="b" data-send="${f0.id}">Send to the group chat</button><p class="small" role="status"></p></div></div><p id="quizBack" style="margin-bottom:12px"><a href="#facts">Back</a></p>`);
  $('home').onclick = e => { const q = e.target.dataset.pick, id = e.target.dataset.send; if (e.target.id === 'toPack') toPack(); if (q) { $('heard').value = e.target.textContent; show(FACTS.filter(f => f.id === q)); scrollTo(0, 0); } if (id) send(f0, e.target.nextElementSibling); };

  /* Group chat replies */
  async function send(f, note) {
    const text = chat(f, home);
    try { if (navigator.share && !window.claude) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); note.textContent = 'Copied. Paste it in the chat.'; } }
    catch (e) { if (e?.name !== 'AbortError') note.textContent = 'Sharing is blocked here. Take a screenshot instead.'; }
  }
  $('ans').addEventListener('click', e => { const id = e.target.dataset.send; if (id) send(FACTS.find(f => f.id === id), e.target.nextElementSibling); });
  $('msg').insertAdjacentHTML('beforebegin', '<button class="b line" id="toChat" style="margin-top:10px">Send to the group chat</button>');
  const shown = () => FACTS.find(f => `\u201c${f.say}\u201d` === $('q').textContent);
  $('toChat').onclick = () => { const f = shown(); if (f) send(f, $('msg')); };

  /* Quiz lines */
  document.querySelector('#guess [data-v=false]').textContent = 'Fib';
  const PLAIN = { true: 'This one is true.', unproven: 'This one is unproven.', false: 'This one is a fib.' };
  const guess = $('guess').onclick;
  $('guess').onclick = e => { const v = e.target.dataset.v, f = shown(); if (!v || !f || $('guess').hidden) return; guess(e); $('said').textContent = PLAIN[f.verdict]; };
  const end = document.querySelector('#dayEnd .sheet > p:last-child');
  const day = () => { const r = (globalThis.S?.daily?.res || []).filter(Boolean).length; $('dayH').textContent = `${r} out of 3`; end.textContent = 'Three different claims tomorrow.'; };

  /* Pages */
  h1('facts', 'What we have checked'); h1('check', 'Check a pack or post'); h1('you', 'You');
  for (const [k, t] of [['play', 'Home'], ['check', 'Scan'], ['facts', 'Claims']]) document.querySelector(`nav a[href="#${k}"]`).textContent = t;
  const box = i => $(i).closest('.sheet'); box('hit').hidden = true; $('v-facts').append(document.querySelector('#v-facts .big').closest('.sheet')); $('mPack').after($('mPost'));
  $('v-facts').insertAdjacentHTML('beforeend', '<div class="sheet"><h3>Test yourself</h3><p style="margin:6px 0 12px">Guess three claims before you see the answers.</p><button class="b line" id="toQuiz">Start the quiz</button></div>');
  $('toQuiz').onclick = () => { document.body.classList.add('quiz'); location.hash = 'play'; };
  addEventListener('hashchange', () => { if (!/^#play$/.test(location.hash)) document.body.classList.remove('quiz'); });
  document.querySelector('nav a[href="#play"]').addEventListener('click', () => document.body.classList.remove('quiz'));
  const you = document.querySelector('nav a[href="#you"]'), st = document.querySelector('nav a[href="#stack"]'); st.hidden = true;
  $('inst').insertAdjacentHTML('beforebegin', '<div class="sheet"><h2>Your supplements</h2><p style="margin-top:6px">See if the vitamins and supplements you take add up to too much.</p><a class="b" href="#stack" style="display:grid;place-items:center;text-decoration:none;margin-top:12px">Check my supplements</a></div>');
  $('v-stack').insertAdjacentHTML('afterbegin', '<p style="margin-bottom:12px"><a href="#you">Back to You</a></p>'); $('v-you').querySelector('h1').after(box('inst').previousElementSibling, box('lg')); box('cash').insertAdjacentHTML('afterbegin', '<h2>Money you kept</h2>');
  const mark = () => { if (location.hash === '#stack') you.setAttribute('aria-current', 'page'); }; addEventListener('hashchange', mark); mark(); $('v-check').insertAdjacentHTML('beforeend', '<style>#shelf{display:flex;flex-direction:column}#lg li:nth-child(n+6){display:none}.log b{flex:none}.fc summary>:last-child{flex:0 0 74px;text-align:right}#byHand{margin-top:18px}#byHand summary{font-weight:700;padding:11px 0;cursor:pointer}</style>');

  /* Words that the other scripts write */
  const SWAP = { False: 'Fib', 'From the fact shelf': 'What we have checked', 'Not on the fact shelf yet': 'We have not checked this yet' };
  const words = () => document.querySelectorAll('.vd,.stamp,.log b,h2').forEach(n => { if (!n.children.length && SWAP[n.textContent]) n.textContent = SWAP[n.textContent]; }); const order = () => document.querySelectorAll('#shelf details').forEach(d => { const f = FACTS.find(x => x.say === d.querySelector('summary span').textContent), i = f ? FIRST.indexOf(f.id) : -1; d.style.order = i < 0 ? 99 : i; });
  document.querySelector('#pack > p').textContent = 'Scan it to see which health claims the numbers support.'; $('live').insertAdjacentHTML('afterend', '<details id="byHand"><summary>Type in the pack details instead</summary></details>'); while ($('byHand').nextElementSibling) $('byHand').append($('byHand').nextElementSibling); $('byHand').open = $('live').hidden; $('find').addEventListener('click', () => { $('byHand').open = true; }); document.querySelectorAll('#v-facts label').forEach(l => { l.textContent = 'Search claims'; });
  document.querySelectorAll('#v-facts p').forEach(p => { if (p.textContent.startsWith('True:')) p.innerHTML = p.innerHTML.replace('False:', 'Fib:'); });
  const tick = () => { words(); order(); if (!$('dayEnd').hidden && $('dayH').dataset.t !== $('dayH').textContent) { day(); $('dayH').dataset.t = $('dayH').textContent; } };
  tick(); new MutationObserver(tick).observe(document.querySelector('main'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
});
})();
