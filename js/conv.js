/* Conversion deck: 12 conversions in 4 solution styles, each worked the way the textbook writes it,
   plus the complement and any-base problems from more.js.
   Loaded before deck.js: it builds the left list and the 12 solver slides, then the deck engine takes over.
   To change the examples, edit the `ex` lists in GROUPS. */
(function () {
  const { DIG, bn, clean, valid, split, divSteps, fracSteps, expand, convert, bits, flip } = window.NL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const BN = { 2: 'বাইনারি', 8: 'অক্টাল', 10: 'ডেসিমাল', 16: 'হেক্সা' };
  const EN = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };
  const KEY = { 2: 'b', 8: 'o', 10: 'd', 16: 'h' };

  const GROUPS = [
    { id: 'm1', sym: '×', name: 'স্থানীয় মান', items: [
      { from: 2, to: 10, rule: 'অঙ্ক × 2<sup>n</sup>, তারপর যোগ', ex: ['1011010', '11011.101', '1100011.011'] },
      { from: 8, to: 10, rule: 'অঙ্ক × 8<sup>n</sup>, তারপর যোগ', ex: ['203', '123.54', '13.52'] },
      { from: 16, to: 10, rule: 'অঙ্ক × 16<sup>n</sup>, তারপর যোগ', ex: ['ABCD', 'B5D.48', '2BCD.53'] }] },
    { id: 'm2', sym: '÷', name: 'ভাগ ও গুণ', items: [
      { from: 10, to: 2, rule: 'পূর্ণাংশ ÷ 2 · ভগ্নাংশ × 2', ex: ['99', '0.375', '25.625'] },
      { from: 10, to: 8, rule: 'পূর্ণাংশ ÷ 8 · ভগ্নাংশ × 8', ex: ['469', '0.046875', '215.75'] },
      { from: 10, to: 16, rule: 'পূর্ণাংশ ÷ 16 · ভগ্নাংশ × 16', ex: ['850', '1497.125', '436.32'] }] },
    { id: 'm3', sym: '▦', name: 'বিটের দল', items: [
      { from: 2, to: 8, rule: '৩টি বিট = ১টি অঙ্ক', ex: ['11111111', '1111011.1101', '11110110.0011101'] },
      { from: 2, to: 16, rule: '৪টি বিট = ১টি অঙ্ক', ex: ['101010011100', '10110101100.1101001', '0.1111011'] },
      { from: 8, to: 2, rule: '১টি অঙ্ক = ৩টি বিট', ex: ['127', '203.75', '254.633'] },
      { from: 16, to: 2, rule: '১টি অঙ্ক = ৪টি বিট', ex: ['BFC', 'F6.3A', 'AB8D.0F'] }] },
    { id: 'm4', sym: '⇄', name: 'বাইনারির সেতু', items: [
      { from: 8, to: 16, rule: '৩ বিট করে ভাঙো, ৪ বিট করে সাজাও', ex: ['365', '377.45', '253.632'] },
      { from: 16, to: 8, rule: '৪ বিট করে ভাঙো, ৩ বিট করে সাজাও', ex: ['53E', 'F6.3A', '25A.25B'] }] },
  ];
  /* ---------- small pieces ---------- */
  const P = (s, b) => `<span class="n">(${s})<sub>${b}</sub></span>`;
  const cut0 = (s) => s.replace(/^0+(?=.)/, '');
  const cutR = (s) => s.replace(/0+$/, '');
  const join = (i, f) => (f ? `${i || '0'}.${f}` : i || '0');
  const dg = (d) => (d > 9 ? `${d} (${DIG[d]})` : `${d}`);
  const gOf = (b) => (b === 8 ? 3 : 4);
  const bitsOf = (c, g) => DIG.indexOf(c).toString(2).padStart(g, '0');
  const answer = (s, a, r, b, nw) => `<div class="ans ${nw}">∴ ${P(s, a)} = <b>${P(r, b)}</b></div>`;

  const cutE = (v) => (v.endsWith('…') ? v.slice(0, v.indexOf('.') + 6) + '…' : v);   // endless decimals: 5 places
  const pvRow = (T, b, k) => {
    let h = `<div class="pv ${k >= 1 ? 'w' : ''}">`;
    T.forEach((t) => { if (t.p === -1) h += '<span class="pt">.</span>'; h += `<span class="pc"><b>${t.ch}${t.d > 9 ? `<small>${t.d}</small>` : ''}</b><i class="${k === 1 ? 'nw' : ''}">${b}<sup>${t.p < 0 ? '−' + -t.p : t.p}</sup></i></span>`; });
    return h + '</div>';
  };
  const ladder = (n, D, b, shown, done, fresh) => `<div class="ld ${done ? 'done' : ''}"><div class="ld-r" style="--i:0"><span class="ld-b">${b}</span><span class="ld-n"><span class="ld-v">${n}</span></span></div>${
    D.map((x, i) => `<div class="ld-r ${i === D.length - 1 ? 'last' : ''} ${i < shown ? '' : 'hid'} ${fresh && i === shown - 1 ? 'nw' : ''}" style="--i:${i + 1}"><span class="ld-b">${i === D.length - 1 ? '' : b}</span><span class="ld-n"><span class="ld-v">${x.q}</span><span class="ld-dash"></span><span class="ld-rm">${dg(x.r)}</span></span></div>`).join('')
  }<span class="ld-arrow"></span></div>`;

  /* Every solver returns { total, html(k), cap(k) }: k = how many steps are shown */

  /* ---------- 1. any base -> decimal: place values, then the expansion lines ---------- */
  function toDec(s, b) {
    const E = expand(s, b), T = E.terms, hasF = E.f.length > 0;
    const val = (t) => (t.p >= 0 || t.d === 0 ? t.val : `<span class="fr"><i>${t.d}</i><i>${b ** -t.p}</i></span>`);
    const lines = [T.map((t) => `${t.d}×${b}<sup>${t.p < 0 ? '−' + -t.p : t.p}</sup>`), T.map(val)];
    if (hasF) lines.push([String(T.filter((t) => t.p >= 0).reduce((a, t) => a + BigInt(t.val), 0n)), ...T.filter((t) => t.p < 0).map((t) => cutE(t.val))]);
    const total = lines.length + 2;
    const html = (k) => {
      let h = pvRow(T, b, k);
      lines.forEach((l, i) => { if (k >= i + 2) h += `<div class="ln ${k === i + 2 ? 'nw' : ''}"><em>=</em>${l.join(' + ')}</div>`; });
      if (k >= total) h += answer(s, b, cutE(E.total), 10, 'nw');
      return h;
    };
    const cap = (k) => (k >= total ? 'সব যোগ করলেই উত্তর' : [
      hasF ? 'বিন্দুর দুই পাশ আলাদা করে দেখো' : 'ডান দিক থেকে শুরু',
      hasF ? 'ঘাত: বামে 0, 1, 2 … · ডানে −1, −2 …' : 'ঘাত: ডান থেকে বামে 0, 1, 2 …',
      'প্রতিটি অঙ্ক × তার স্থানীয় মান', 'গুণফল', 'ভগ্নাংশ → দশমিক'][k]);
    return { total, html, cap };
  }

  /* ---------- 2. decimal -> any base: division ladder (read up) + multiplication table (read down) ---------- */
  function fromDec(s, b) {
    const [i0, f0 = ''] = s.split('.');
    const ip = BigInt(i0 || '0'), fd = cutR(f0);
    const hasF = fd.length > 0, hasI = ip > 0n || !hasF;
    const D = hasI ? divSteps(ip, b) : [], F = hasF ? fracSteps(BigInt(fd), 10n ** BigInt(fd.length), b, 5) : { steps: [], done: true };
    const ri = hasI ? D.map((x) => DIG[x.r]).reverse().join('') : '0', rf = F.steps.map((x) => DIG[x.d]).join('') + (F.done ? '' : '…');
    const plan = [...D.map((_, i) => ['d', i]), ...(hasI ? [['di']] : []), ...F.steps.map((_, i) => ['m', i]), ...(hasF ? [['mi']] : []), ...(hasI && hasF ? [['fin']] : [])];
    const src = join(String(ip), fd), nf = (x) => x.replace(/^0\./, '.');
    const html = (k) => {
      const done = plan.slice(0, k), n = (t) => done.filter((x) => x[0] === t).length, last = k ? done[k - 1][0] : '', nw = (t) => (last === t ? 'nw' : '');
      let h = '<div class="ws">';
      if (hasI) {
        const c = n('d');
        h += `<div class="wc">${hasF ? `<div class="wt">পূর্ণাংশ ${P(ip, 10)}</div>` : ''}${ladder(ip, D, b, c, n('di') > 0, last === 'd')}${hasF ? `<div class="sub ${n('di') ? nw('di') : 'hid'}">= ${P(ri, b)}</div>` : ''}</div>`;
      }
      if (hasF) {
        const c = n('m');
        h += `<div class="wc">${hasI ? `<div class="wt">ভগ্নাংশ ${P('.' + fd, 10)}</div>` : ''}<div class="bt-w ${n('mi') ? 'done' : ''}"><table class="bt"><tr><th>গুণ</th><th>পূর্ণাংশ</th><th>ভগ্নাংশ</th></tr>${
          F.steps.map((x, i) => `<tr class="${i < c ? '' : 'hid'} ${last === 'm' && i === c - 1 ? 'nw' : ''}"><td>${nf(x.x)} × ${b} = ${x.p}</td><td class="rm">${dg(x.d)}</td><td>${nf(x.rest)}</td></tr>`).join('')
        }</table><span class="bt-arrow"></span></div>${hasI ? `<div class="sub ${n('mi') ? nw('mi') : 'hid'}">= ${P('.' + rf, b)}</div>` : ''}</div>`;
      }
      h += '</div>';
      if (k >= plan.length) h += answer(src, 10, hasF ? `${ri}.${rf}` : ri, b, 'nw');
      return h;
    };
    const cap = (k) => {
      if (!k) return hasI ? `${b} দিয়ে ভাগ, ভাগফল 0 হওয়া পর্যন্ত` : `${b} দিয়ে গুণ, ভগ্নাংশ 0 হওয়া পর্যন্ত`;
      const [t, i] = plan[k - 1];
      if (t === 'd') return `<span class="n">${D[i].n} ÷ ${b} = ${D[i].q}</span>, ভাগশেষ <b>${dg(D[i].r)}</b>`;
      if (t === 'di') return 'ভাগশেষ পড়ব নিচ থেকে উপরে ↑';
      if (t === 'm') return `<span class="n">${F.steps[i].x} × ${b}</span> → পূর্ণাংশ <b>${dg(F.steps[i].d)}</b>${!F.done && i === F.steps.length - 1 ? ' · শেষ হয় না, তাই থামলাম' : ''}`;
      if (t === 'mi') return 'পূর্ণাংশ পড়ব উপর থেকে নিচে ↓';
      return 'দুই অংশ পাশাপাশি বসালেই উত্তর';
    };
    return { total: plan.length, html, cap };
  }

  /* ---------- 3 & 4. bits: groups of 3 (octal) and 4 (hex) ---------- */
  function regroup(ib, fb, g) {
    const ip = ib.padStart(Math.ceil(ib.length / g) * g, '0'), fp = fb ? fb.padEnd(Math.ceil(fb.length / g) * g, '0') : '';
    const cutG = (x) => (x ? x.match(new RegExp(`.{${g}}`, 'g')) : []);
    return { I: cutG(ip), F: cutG(fp), l: ip.length - ib.length, r: fp.length - fb.length };
  }
  const val = (bits) => DIG[parseInt(bits, 2)];
  const small = (d) => (DIG.indexOf(d) > 9 ? `<small>${DIG.indexOf(d)}</small>` : '');
  const cells = (bits, mark) => `<span class="cs">${[...bits].map((c, i) => `<i class="${c === '1' ? 'one' : ''} ${mark ? mark(i) : ''}">${c}</i>`).join('')}</span>`;
  const weights = (g) => `<span class="wg">${(g === 3 ? [4, 2, 1] : [8, 4, 2, 1]).map((x) => `<i>${x}</i>`).join('')}</span>`;
  const row = (I, F, cls = '') => `<div class="gr ${cls}"><span class="sd l">${I.join('')}</span>${F.length ? `<span class="pt">.</span><span class="sd r">${F.join('')}</span>` : ''}</div>`;

  // a row of bit groups with the digit under each group; o: pads filled? digits shown?
  function groupRow(R, g, o) {
    const one = (bits, i, side) => {
      const list = side === 'l' ? R.I : R.F, pad = (j) => ((side === 'l' ? i === 0 && j < R.l : i === list.length - 1 && j >= g - R.r) ? (o.pad ? 'pad' : 'slot') : '');
      return `<span class="gp" style="--d:${side === 'l' ? R.I.length - 1 - i : i}">${o.dig ? weights(g) : ''}${cells(bits, pad)}<span class="dn ${o.dig ? '' : 'hid'}">↓</span><b class="od ${o.dig ? '' : 'hid'}">${val(bits)}${small(val(bits))}</b></span>`;
    };
    return row(R.I.map((x, i) => one(x, i, 'l')), R.F.map((x, i) => one(x, i, 'r')), `${o.cls || ''} dirs`);
  }
  const resultOf = (R) => join(cut0(R.I.map(val).join('')), cutR(R.F.map(val).join('')));

  function fromBin(s, to) {
    const g = gOf(to), { i, f } = split(s), R = regroup(i, f, g), pads = R.l + R.r > 0;
    const steps = ['raw', 'grp', ...(pads ? ['pad'] : []), 'dig', 'ans'], total = steps.length - 1;
    const html = (k) => {
      const t = steps[k];
      if (t === 'raw') return row([`<span class="gp">${cells(i)}</span>`], f ? [`<span class="gp">${cells(f)}</span>`] : [], 'raw');
      const dig = t === 'dig' || t === 'ans';
      return groupRow(R, g, { pad: t !== 'grp', dig, cls: t === 'grp' ? 'nw' : t === 'dig' ? 'pop' : '' }) + (t === 'ans' ? answer(s, 2, resultOf(R), to, 'nw') : '');
    };
    const cap = (k) => ({
      raw: f ? `বিন্দু থেকে দুই দিকে ${bn(g)}টি করে দল` : `ডান দিক থেকে ${bn(g)}টি করে দল`,
      grp: f ? 'পূর্ণাংশ ← বামে · ভগ্নাংশ ডানে →' : 'ডান থেকে বামে ←',
      pad: 'খালি ঘরে 0', dig: `${g === 3 ? '4 + 2 + 1' : '8 + 4 + 2 + 1'}: যেখানে 1, সেগুলো যোগ`, ans: 'অঙ্কগুলো পাশাপাশি লিখলেই উত্তর' }[steps[k]]);
    return { total, html, cap };
  }

  // digits on top, their bits underneath
  function digitRow(i, f, g, o) {
    const one = (c, j, side) => {
      const L = side === 'l' ? i : f;
      const mark = (m) => {
        if (!o.trim) return '';
        const all = [...L].map((x) => bitsOf(x, g)).join(''), at = j * g + m;
        return (side === 'l' ? at < all.length - cut0(all).length : at >= cutR(all).length) ? 'cut' : '';
      };
      return `<span class="gp" style="--d:${side === 'l' ? j : i.length + j}"><b class="od top">${c}${small(c)}</b><span class="dn ${o.bits ? '' : 'hid'}">↓</span>${o.bits ? cells(bitsOf(c, g), mark) : `<span class="cs hid">${'<i>0</i>'.repeat(g)}</span>`}${o.bits && o.w ? weights(g) : ''}</span>`;
    };
    return row([...i].map((c, j) => one(c, j, 'l')), [...f].map((c, j) => one(c, j, 'r')), o.cls || '');
  }
  function toBin(s, from) {
    const g = gOf(from), { i, f } = split(s);
    const ib = [...i].map((c) => bitsOf(c, g)).join(''), fb = [...f].map((c) => bitsOf(c, g)).join('');
    const res = join(cut0(ib), cutR(fb)), trim = res.length !== join(ib, fb).length;
    const steps = ['raw', 'bits', ...(trim ? ['trim'] : []), 'ans'], total = steps.length - 1;
    const html = (k) => digitRow(i, f, g, { bits: k >= 1, w: true, trim: trim && k >= 2, cls: k === 1 ? 'pop' : '' }) + (k >= total ? answer(s, from, res, 2, 'nw') : '');
    const cap = (k) => ({ raw: `প্রতিটি অঙ্ক আলাদা করে ${bn(g)} বিটে লিখব`, bits: `${g === 3 ? '4 + 2 + 1' : '8 + 4 + 2 + 1'} দিয়ে অঙ্কটি বানাও`, trim: 'শুরুর ও ভগ্নাংশের শেষের বাড়তি 0 বাদ', ans: 'বিটগুলো পাশাপাশি লিখলেই উত্তর' }[steps[k]]);
    return { total, html, cap };
  }
  function bridge(s, from, to) {
    const g1 = gOf(from), g2 = gOf(to), { i, f } = split(s);
    const R = regroup([...i].map((c) => bitsOf(c, g1)).join(''), [...f].map((c) => bitsOf(c, g1)).join(''), g2);
    const html = (k) => digitRow(i, f, g1, { bits: k >= 1, cls: k === 1 ? 'pop' : '' })
      + (k >= 2 ? groupRow(R, g2, { pad: true, dig: k >= 3, cls: 'second ' + (k === 2 ? 'nw' : k === 3 ? 'pop' : '') }) : '')
      + (k >= 4 ? answer(s, from, resultOf(R), to, 'nw') : '');
    const cap = (k) => [`${BN[from]} → বাইনারি → ${BN[to]}`, `১টি অঙ্ক = ${bn(g1)} বিট`, `${f ? 'বিন্দু থেকে' : 'ডান থেকে'} ${bn(g2)}টি করে নতুন দল, খালি ঘরে 0`, `${bn(g2)} বিট = ১টি অঙ্ক`, 'শুরুর ও ভগ্নাংশের শেষের 0 বাদ দিলেই উত্তর'][k];
    return { total: 4, html, cap };
  }
  const solve = (c, s) => (c.to === 10 ? toDec(s, c.from) : c.from === 10 ? fromDec(s, c.to) : c.from === 2 ? fromBin(s, c.to) : c.to === 2 ? toBin(s, c.from) : bridge(s, c.from, c.to));

  /* what may be typed in the box */
  const LIM = { 2: 16, 8: 6, 16: 6 };
  function check(s, from, to) {
    if (from === 10) return /^\d{1,4}(\.\d{1,6})?$|^\.\d{1,6}$/.test(s) && !(to === 2 && parseInt(s || 0, 10) > 4095);
    return valid(s, from) && s.replace('.', '').length <= LIM[from];
  }
  const hint = (c) => (c.from === 10 ? `পূর্ণাংশ ${c.to === 2 ? '৪০৯৫' : '৯৯৯৯'} পর্যন্ত, দশমিকের পরে ৬ অঙ্ক` : `শুধু ${DIG[0]}–${DIG[Math.min(c.from - 1, 9)]}${c.from === 16 ? ', A–F' : ''} · সর্বোচ্চ ${bn(LIM[c.from])} অঙ্ক`);

  /* ---------- every problem type: { id, title, h2, en, rule, fields, ex, check(values), solve(values), hint } ---------- */
  const PART1 = GROUPS.length;
  GROUPS.forEach((g) => g.items.forEach((c) => Object.assign(c, {
    id: `${KEY[c.from]}2${KEY[c.to]}`, title: `${BN[c.from]} → ${BN[c.to]}`, h2: `${BN[c.from]} <em>→</em> ${BN[c.to]}`, en: `${EN[c.from]} to ${EN[c.to]}`,
    fields: [{ w: 250, sub: c.from }], ex: c.ex.map((x) => [x]), hint: hint(c),
    check: ([s]) => check(s, c.from, c.to), solve: ([s]) => solve(c, norm(s)),
  })));
  const norm = (s) => (s.startsWith('.') ? '0' + s : s.replace(/\.$/, ''));
  const MORE = window.MORE({ DIG, bn, valid, divSteps, expand, bits, flip, convert, P, cut0, dg, ladder, pvRow, toDec: (s, b) => toDec(norm(s), b), fromDec: (s, b) => fromDec(norm(s), b), checkDec: (s, b) => check(s, 10, b) });
  GROUPS.push(...MORE.groups);
  const ITEMS = [];
  GROUPS.forEach((g, gi) => g.items.forEach((c) => { c.g = g; c.gi = gi; c.no = ITEMS.length + 1; ITEMS.push(c); }));
  window.CONV = { GROUPS, ITEMS, test: MORE.test };

  /* ---------- build their slides ---------- */
  ITEMS.forEach((c) => {
    const sec = document.createElement('section');
    sec.className = 'slide'; sec.id = c.id; sec.dataset.title = c.title; sec.dataset.sec = `${bn('0' + (c.gi + 1))} · ${c.g.name}`;
    sec.innerHTML = `<div class="body">
      <div class="kh-top"><div><div class="eyebrow">${c.en}</div><h2>${c.h2 || c.title}</h2></div>
        <div class="kh-in">${c.fields.map((f) => `${f.pre ? `<em>${f.pre}</em>` : ''}${f.sel ? `<select class="n" aria-label="বেস">${f.sel.map((b) => `<option>${b}</option>`).join('')}</select>` : `<input class="n" style="width:${f.w}px" aria-label="সংখ্যা" autocomplete="off" spellcheck="false"><sub>${f.sub || ''}</sub>`}`).join('')}<span class="sp"></span>${c.ex.map((x, i) => `<button data-ex="${i}" title="${x.join(' · ')}">${bn(i + 1)}</button>`).join('')}</div></div>
      <div class="kh" data-w="conv"><div class="kh-p"></div></div>
      <div class="kh-bar"><span class="kh-no"></span><span class="kh-cap"></span><div class="stepbar"><button class="kb rs" title="এই উদাহরণ আবার">↺</button><button class="kb nx"></button></div></div>
    </div>`;
    const after = $$(`[data-g="${c.g.id}"]`).pop();
    sec.dataset.g = c.g.id; after.after(sec);
    $('.eyebrow', sec).insertAdjacentHTML('beforeend', ` · <span class="bn">${c.rule}</span>`);

    const box = $('.kh', sec), paper = $('.kh-p', sec), inp = $$('.kh-in input,.kh-in select', sec), bar = $('.stepbar', sec), nx = $('.nx', sec);
    let ex = 0, k = 0, S = null;                           // ex: example number, -1 = a number typed by the teacher
    const last = () => ex < 0 || ex === c.ex.length - 1;
    function size() {                                      // the finished solution decides the size, so nothing jumps between steps
      if (!S) { paper.style.zoom = 1; return; }
      paper.style.zoom = 1; paper.innerHTML = S.html(S.total);
      const cs = getComputedStyle(box), w = box.clientWidth - 2 * parseFloat(cs.paddingLeft), h = box.clientHeight - 2 * parseFloat(cs.paddingTop);
      paper.style.zoom = Math.floor(Math.min(w / paper.offsetWidth, h / paper.offsetHeight, 1.5) * 100) / 100;
    }
    function draw() {
      paper.innerHTML = S ? S.html(k) : `<div class="bad">${c.hint}</div>`;
      $('.kh-no', sec).innerHTML = S ? `${bn(k)}<small>/${bn(S.total)}</small>` : '!';
      $('.kh-cap', sec).innerHTML = S ? S.cap(k) : 'সংখ্যাটি ঠিক করে লেখো';
      nx.disabled = !S || (k >= S.total && last());
      nx.textContent = S && k >= S.total && !last() ? 'পরের উদাহরণ ▸' : 'পরের ধাপ ▸';
      $$('[data-ex]', sec).forEach((b) => b.classList.toggle('on', +b.dataset.ex === ex));
    }
    function load(n, at = 0) { ex = n; inp.forEach((e, i) => (e.value = c.ex[n][i])); S = c.solve(c.ex[n]); size(); k = at === 'end' ? S.total : at; draw(); }
    nx.onclick = () => { if (!S) return; if (k < S.total) { k++; draw(); } else if (!last()) load(ex + 1); };
    $('.rs', sec).onclick = () => { if (S) { k = 0; draw(); } };
    bar.at = () => (S && (k > 0 || ex > 0) ? 1 : 0);
    bar.back = () => { if (k > 0) { k--; draw(); } else if (ex > 0) load(ex - 1, 'end'); };
    $$('[data-ex]', sec).forEach((b) => (b.onclick = () => { b.blur(); load(+b.dataset.ex); }));
    inp.forEach((e) => {
      e.oninput = () => { const v = inp.map((x) => clean(x.value)); ex = -1; k = 0; S = c.check(v) ? c.solve(v) : null; size(); draw(); if (e.tagName === 'SELECT') e.blur(); };
      e.onkeydown = (ev) => { if (ev.key === 'Enter') e.blur(); };
    });
    sec.addEventListener('slide:enter', (e) => { if (!(e.detail && e.detail.back)) load(0); });
    load(0);
    document.fonts.ready.then(() => { size(); draw(); });
  });

  /* ---------- the list on the left (stays on every slide except the cover) ---------- */
  const rail = document.createElement('nav');
  rail.className = 'rail no-adv'; rail.setAttribute('aria-label', 'টপিক তালিকা');
  const list = (gs) => `<div class="rs-l">${gs.map((g) => `<button class="rg g${GROUPS.indexOf(g) + 1}" data-goto="${g.id}"><i>${g.sym}</i>${g.name}</button>${g.items.map((c) => `<button class="ri" data-goto="${c.id}"><i>${bn(c.no)}</i>${c.title}</button>`).join('')}`).join('')}</div>`;
  rail.innerHTML = `<div class="rt"><button data-tab="0">রূপান্তর</button><button data-tab="1">পরিপূরক · বেস</button></div>` + list(GROUPS.slice(0, PART1)) + list(GROUPS.slice(PART1));
  const tab = (n) => { $$('[data-tab]', rail).forEach((b) => b.classList.toggle('on', +b.dataset.tab === n)); $$('.rs-l', rail).forEach((l, i) => l.classList.toggle('show', i === n)); };
  $('#deck').append(rail);
  $$('.slide').forEach((s) => s.addEventListener('slide:enter', () => {
    rail.classList.toggle('off', s.classList.contains('title'));
    tab(+(s.dataset.part || (s.dataset.g && GROUPS.findIndex((g) => g.id === s.dataset.g) >= PART1 ? 1 : 0)));
    $$('button[data-goto]', rail).forEach((b) => { b.classList.toggle('on', b.dataset.goto === s.id); b.classList.toggle('in', b.classList.contains('rg') && b.dataset.goto === s.dataset.g); });
  }));
  rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.blur(); if (b.dataset.tab) tab(+b.dataset.tab); });

  /* ---------- all 12 in one table ---------- */
  const cell = { '2>8': '৩ বিটের দল', '2>16': '৪ বিটের দল', '8>2': 'অঙ্ক = ৩ বিট', '16>2': 'অঙ্ক = ৪ বিট', '8>16': '৩ বিট → ৪ বিট', '16>8': '৪ বিট → ৩ বিট' };
  const what = (a, b) => (b === 10 ? `<span class="n">× ${a}<sup>n</sup></span>` : a === 10 ? `<span class="n">÷ ${b}</span>` : cell[`${a}>${b}`]);
  const B4 = [2, 8, 10, 16];
  $('.mp').innerHTML = `<span class="mp-c">থেকে ↓ &nbsp; এ →</span>${B4.map((b) => `<span class="mp-h">${BN[b]}<small>${b}</small></span>`).join('')}${
    B4.map((a) => `<span class="mp-h l">${BN[a]}<small>${a}</small></span>${B4.map((b) => {
      const c = ITEMS.find((x) => x.from === a && x.to === b);
      return c ? `<button class="g${c.gi + 1}" data-goto="${c.id}"><i>${bn(c.no)}</i>${what(a, b)}</button>` : '<span class="mp-x"></span>';
    }).join('')}`).join('')}`;

  /* ---------- look-up tables on the bit-group slide ---------- */
  $$('[data-bits]').forEach((e) => {
    const g = +e.dataset.bits;
    e.innerHTML = Array.from({ length: 2 ** g }, (_, v) => `<span><b>${DIG[v]}</b>${v.toString(2).padStart(g, '0')}</span>`).join('');
  });

  /* ---------- practice: one question of every kind ---------- */
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const part1 = ITEMS.slice(0, 12).map((c) => [`g${c.gi + 1}`, () => {
    const v = c.from === 2 ? (c.to === 10 ? rnd(17, 63) : rnd(65, 255)) : c.from === 10 ? (c.to === 2 ? rnd(17, 63) : rnd(65, 500)) : rnd(65, 255), q = v.toString(c.from).toUpperCase();
    return { q: P(q, c.from), a: convert(q, c.from, c.to), sub: c.to };
  }]);
  function practice(sec, list) {
    const pq = $('.pq', sec), pbar = $('.stepbar', sec); let shown = new Set();
    const upd = () => { $$('button', pq).forEach((b) => b.classList.toggle('open', shown.has(+b.dataset.k))); $('.nx', pbar).disabled = shown.size >= list.length; };
    const make = () => {
      shown = new Set();
      pq.innerHTML = list.map(([g, f], i) => { const { q, a, sub, x } = f(), t = `<b>?</b><b>${a}</b>`; return `<button class="${g} n" data-k="${i}"><i>${bn(i + 1)}</i><span>${q}</span><span class="a">${x ? 'x ' : ''}= ${sub ? P(t, sub) : t}</span></button>`; }).join('');
      upd();
    };
    pq.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; shown.has(k) ? shown.delete(k) : shown.add(k); b.blur(); upd(); };
    $('.nx', pbar).onclick = () => { const k = list.findIndex((_, i) => !shown.has(i)); if (k >= 0) shown.add(k); upd(); };
    $('.rs', pbar).onclick = make;
    pbar.at = () => shown.size;
    pbar.back = () => { shown.delete(Math.max(...shown)); upd(); };
    make();
  }
  practice($('#practice'), part1);
  practice($('#practice2'), MORE.questions);
})();
