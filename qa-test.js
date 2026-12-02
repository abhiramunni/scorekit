/* ScoreKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 2 Dec 2026):
   - Simulator model: base 600. Defaults (missed 1, util 42, old 3, enq 2, mix yes, on-time off)
     = 600 + 60 + 10 + 35 + 0 + 10 = 715 (matches seeded score 715, Good band).
   - Best case (missed 0, util 5, old 10, enq 0, mix yes, on-time on)
     = 600 + 120 + 70 + 55 + 15 + 10 + 15 = 885.
   - Worst case (missed 3, util 100, old 0, enq 4, mix no, off)
     = 600 + 0 - 50 + 0 - 20 + 0 = 530.
   - Util boundaries: 10% -> +70; 11-30% -> +45; 31-50% -> +10; 51-75% -> -20; >75% -> -50.
   - Plan from 715 to target 750: +7/mo months 1-6, +4/mo after. m5 = 750, m6 = 757, m12 = 781.
     Months to target = 5.
   - Dial: score 715 -> frac (715-300)/600 = 0.6917; dashoffset 345.6*(1-0.6917) = 106.6;
     needle rotate -90 + 180*0.6917 = 34.5 deg.
   - Counts: 4 bands, 5 factors (weights sum 100), 10 checklist items, 8 quiz questions,
     4 bureaus, 6 guides, 13 plan months (Dec 2026 - Dec 2027).
   - Quiz answers: F, T, F, T, T, F, T, T.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/getContext|canvas/i.test(msg)) return; // jsdom canvas limitation, app guards ctx===null
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    window.prompt = () => null;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
    try { window.localStorage.setItem('scorekit-v1', JSON.stringify({ seen: true, coached: true })); } catch (e) {}
  }
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function click(el) { if (el && el.click) el.click(); }

// 1. No JS errors
t('zero jsdom/console errors', errors.length === 0, errors.join(' | '));

// 2. Static structure
t('intro present', !!document.getElementById('intro'));
t('hero photo present', !!document.querySelector('.hero img'));
t('flat-lay photo present', !!document.querySelector('.band img'));
t('hero photo is data URI (assembled file)', (document.querySelector('.hero img').getAttribute('src') || '').indexOf('data:image/webp;base64') === 0);
t('4 bands rendered', document.querySelectorAll('#bandTable .band-row').length === 4, 'got ' + document.querySelectorAll('#bandTable .band-row').length);
t('5 factors rendered', document.querySelectorAll('#factorList .factor').length === 5);
t('factor weights sum to 100', Array.from(document.querySelectorAll('#factorList .factor .w')).map(e => parseInt(e.textContent.replace(/[^0-9]/g, ''), 10)).reduce((a, b) => a + b, 0) === 100);
t('13 plan months rendered', document.querySelectorAll('#planStrip .plan-m').length === 13, 'got ' + document.querySelectorAll('#planStrip .plan-m').length);
t('10 checklist items', document.querySelectorAll('#checkList .check-item').length === 10);
t('8 quiz questions', document.querySelectorAll('#quizList .quiz-q').length === 8);
t('4 bureaus', document.querySelectorAll('#bureauGrid .bureau').length === 4);
t('6 guides', document.querySelectorAll('#guideList .guide').length === 6);
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(document.body.textContent));
t('no "undefined" in visible page text', (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach(e => e.remove()); return c.textContent.indexOf('undefined') === -1; })());

// 3. Dial math at seeded 715
t('dial number 715', txt('dialNum') === '715', txt('dialNum'));
t('dial band Good', txt('dialBand') === 'Good · 650–749', txt('dialBand'));
t('chip score 715', txt('chipScore') === '715');
(function () {
  const off = parseFloat(document.getElementById('dialArc').getAttribute('stroke-dashoffset'));
  t('dial arc offset ~106.6', Math.abs(off - 106.6) < 0.6, 'got ' + off);
  const rot = document.getElementById('dialNeedle').getAttribute('transform');
  t('dial needle ~34.5deg', /rotate\(34\.5/.test(rot), rot);
})();

// 4. Simulator: defaults = 715
t('sim defaults 715', txt('simScore') === '715', txt('simScore'));
t('sim delta says same as saved', (txt('simDelta') || '').indexOf('Same as your saved score') === 0, txt('simDelta'));
t('sim rows include starting point 600', document.getElementById('simRows').textContent.indexOf('Starting point') !== -1);

// simulator: best case -> 885
(function () {
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };
  set('simMissed', 0); set('simUtil', 5); set('simOld', 10); set('simEnq', 0);
  const mix = document.getElementById('simMix'); mix.value = 'yes'; mix.dispatchEvent(new window.Event('change', { bubbles: true }));
  const ot = document.getElementById('simOnTime'); ot.checked = true; ot.dispatchEvent(new window.Event('change', { bubbles: true }));
  t('sim best case 885', txt('simScore') === '885', txt('simScore'));
  t('sim best band Excellent', (txt('simBand') || '').indexOf('Excellent') !== -1, txt('simBand'));
})();

// simulator: worst case -> 530
(function () {
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };
  set('simMissed', 3); set('simUtil', 100); set('simOld', 0); set('simEnq', 4);
  const mix = document.getElementById('simMix'); mix.value = 'no'; mix.dispatchEvent(new window.Event('change', { bubbles: true }));
  const ot = document.getElementById('simOnTime'); ot.checked = false; ot.dispatchEvent(new window.Event('change', { bubbles: true }));
  t('sim worst case 530', txt('simScore') === '530', txt('simScore'));
  t('sim worst band Poor', (txt('simBand') || '').indexOf('Poor') !== -1, txt('simBand'));
})();

// simulator: utilisation boundary 30 -> +45 vs 31 -> +10 (missed 0, old 10, enq 0, mix yes, off)
(function () {
  const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new window.Event('input', { bubbles: true })); };
  set('simMissed', 0); set('simOld', 10); set('simEnq', 0);
  const mix = document.getElementById('simMix'); mix.value = 'yes'; mix.dispatchEvent(new window.Event('change', { bubbles: true }));
  set('simUtil', 30);
  t('sim util 30% -> 845', txt('simScore') === '845', txt('simScore')); // 600+120+45+55+15+10
  set('simUtil', 31);
  t('sim util 31% -> 810', txt('simScore') === '810', txt('simScore')); // 600+120+10+55+15+10
  set('simUtil', 10);
  t('sim util 10% -> 870', txt('simScore') === '870', txt('simScore')); // 600+120+70+55+15+10
})();

// 5. Plan numbers at seeded 715/750
(function () {
  // restore defaults for plan (plan reads saved score, unaffected by sim)
  t('plan months to target 5', txt('planMonths') === '5 months', txt('planMonths'));
  t('plan end Dec 2027 781', txt('planEnd') === 'Dec 2027 · 781', txt('planEnd'));
  const months = Array.from(document.querySelectorAll('#planStrip .plan-m b')).map(e => parseInt(e.textContent, 10));
  t('plan month 5 (May 2027) = 750', months[5] === 750, 'got ' + months[5]);
  t('plan month 6 (Jun 2027) = 757', months[6] === 757, 'got ' + months[6]);
  t('plan month 12 (Dec 2027) = 781', months[12] === 781, 'got ' + months[12]);
  t('plan months at/above target are green', document.querySelectorAll('#planStrip .plan-m.hit').length === 8, 'got ' + document.querySelectorAll('#planStrip .plan-m.hit').length);
})();

// 6. Checklist ticking
(function () {
  const boxes = document.querySelectorAll('#checkList input[type=checkbox]');
  [0, 1, 2].forEach(i => { boxes[i].checked = true; boxes[i].dispatchEvent(new window.Event('change', { bubbles: true })); });
  t('checklist 3 of 10 after ticking 3', txt('checkCount') === '3', txt('checkCount'));
})();

// 7. Quiz: answer all correctly -> 8/8, best 8
(function () {
  const answers = ['false', 'true', 'false', 'true', 'true', 'false', 'true', 'true'];
  answers.forEach((a, i) => {
    const btn = document.querySelector('#quizList .quiz-q:nth-child(' + (i + 1) + ') button[data-a="' + a + '"]');
    click(btn);
  });
  t('quiz score 8 after all correct', txt('quizScore') === '8', txt('quizScore'));
  t('quiz best 8', (txt('quizBest') || '').indexOf('8 / 8') !== -1, txt('quizBest'));
  t('quiz explanations shown', document.querySelectorAll('#quizList .quiz-why.show').length === 8);
  click(document.getElementById('quizRetake'));
  t('quiz retake resets answers', document.querySelectorAll('#quizList .quiz-why.show').length === 0);
  t('quiz best persists after retake', (txt('quizBest') || '').indexOf('8 / 8') !== -1, txt('quizBest'));
})();

// 8. Save flow: enter 800 -> dial + band update
(function () {
  document.getElementById('setScore').value = '800';
  document.getElementById('setTarget').value = '850';
  click(document.getElementById('btnSave'));
  t('save: dial 800', txt('dialNum') === '800', txt('dialNum'));
  t('save: band Excellent', txt('dialBand') === 'Excellent · 750–900', txt('dialBand'));
  t('save: chip 800', txt('chipScore') === '800');
  t('save: plan months to 850', txt('planMonths') === '12+ months' || /month/.test(txt('planMonths') || ''), txt('planMonths'));
})();

// 9. Remove samples -> placeholder state
(function () {
  click(document.getElementById('btnRemoveSamples'));
  t('remove samples: dial shows dash', txt('dialNum') === '–', txt('dialNum'));
  t('remove samples: plan placeholder', (txt('planMonths') || '') === '—', txt('planMonths'));
})();

// 10. Copy + erase (no-throw smoke test)
(function () {
  let threw = false;
  try { click(document.getElementById('btnCopy')); } catch (e) { threw = true; }
  t('copy summary does not throw', !threw);
  try { click(document.getElementById('btnErase')); } catch (e) { threw = true; }
  t('erase does not throw', !threw);
  t('erase restores seeded 715', txt('dialNum') === '715', txt('dialNum'));
})();

console.log('\nScoreKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
