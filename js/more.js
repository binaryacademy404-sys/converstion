/* Part 2 of the conversion deck: complements, signed addition / subtraction, and any-base problems.
   conv.js calls MORE(helpers) and gets back the extra groups and practice questions.
   To change the examples, edit the `ex` lists at the bottom. */
window.MORE = function (H) {
  const { DIG, bn, valid, divSteps, expand, bits, flip, convert, P, cut0, dg, toDec, fromDec, ladder, pvRow, checkDec } = H;

  const st = (at, k) => (at > k ? 'hid' : at === k && k > 0 ? 'nw' : '');
  const sg = (n) => (n < 0 ? `−${-n}` : `+${n}`);
  const mn = (n) => (n < 0 ? `−${-n}` : `${n}`);
  const par = (n) => (n < 0 ? `(−${-n})` : `${n}`);
  const ans = (h, c = 'nw') => `<div class="ans ${c}">∴ ${h}</div>`;

  /* ---------- a register: label | bit boxes | note ---------- */
  const reg = (b, mark) => `<span class="cs ${b.length > 8 ? 's' : ''}">${[...b].map((c, i) => `<i class="${c === '1' ? 'one' : ''} ${mark ? mark(i) : ''}">${c}</i>`).join('')}</span>`;
  const plus1 = (n) => `<span class="cs ${n > 8 ? 's' : ''}">${'<i class="bl"></i>'.repeat(n - 1)}<i class="pl">1</i></span>`;
  const R = (at, lab, body, note = '', cls = '') => ({ at, lab, body, note, cls });
  const SEP = {};   // a line between the two numbers
  const table = (rows, k) => `<div class="rgt">${rows.map((r) => { if (r === SEP) return '<span class="hr"></span>'; const c = st(r.at, k); return `<span class="rl ${c}">${r.lab}</span><span class="rc ${r.cls} ${c}">${r.body}</span><span class="rn ${c}">${r.note}</span>`; }).join('')}</div>`;
  const first = (i) => (i === 0 ? 'sg' : '');

  /* 1's complement of a bit string */
  function ones(b) {
    return {
      total: 2,
      html: (k) => table([R(0, '', reg(b)), R(1, '', `<span class="cs ar ${b.length > 8 ? 's' : ''}">${'<i>↓</i>'.repeat(b.length)}</span>`), R(1, '', reg(flip(b)))], k) + (k >= 2 ? ans(`1's = <b>${flip(b)}</b>`) : ''),
      cap: (k) => ['প্রতিটি বিট উল্টাব', '0 → 1, 1 → 0', 'এটাই 1-এর পরিপূরক'][k],
    };
  }

  /* 2's complement of a bit string: flip, + 1, then the shortcut */
  const inc = (b) => bits(BigInt('0b' + b) + 1n, b.length);
  function twos(b) {
    const o = flip(b), t = inc(o), tail = b.lastIndexOf('1');
    const same = (k) => (i) => (k >= 4 ? (i >= tail ? 'keep' : 'flp') : '');
    return {
      total: 4,
      html: (k) => table([R(0, '', reg(b, same(k))), R(1, "1's", reg(o)), R(2, '+', plus1(b.length), '', 'ul'), R(3, "2's", reg(t, same(k)))], k) + (k >= 3 ? ans(`2's = <b>${t}</b>`, k === 3 ? 'nw' : '') : ''),
      cap: (k) => ['আগে 1-এর পরিপূরক, তারপর 1 যোগ', '0 ↔ 1 উল্টাও', 'ডানের বিটে 1 যোগ', '1 + 1 = 10, হাতে 1', 'শর্টকাট: ডান থেকে প্রথম 1 পর্যন্ত একই, বাকিটা উল্টো'][k],
    };
  }

  /* −N in an 8 / 16 bit register */
  const size = (n) => (n <= 128 ? 8 : 16);   // −128 is the last one that fits 8 bits
  function negative(n) {
    const w = size(n), p = bits(n, w), o = flip(p), t = inc(o), b = n.toString(2);
    return {
      total: 5,
      html: (k) => `<div class="hd">${n} = ${P(b, 2)}</div>` + table([R(1, n === 128 ? '128' : `+${n}`, reg(p, (i) => (i < w - b.length ? 'pad' : ''))), R(2, "1's", reg(o)), R(3, '+', plus1(w), '', 'ul'), R(4, "2's", reg(t))], k) + (k >= 5 ? ans(`−${n} = <b>${t}</b>`) : ''),
      cap: (k) => ['আগে ধনাত্মক মানটি বাইনারিতে', `বামে 0 বসিয়ে ${bn(w)} বিট${w === 16 ? ' (−128-এর বাইরে, তাই ১৬)' : ''}`, '0 ↔ 1 উল্টাও', '1 যোগ', 'চিহ্ন বিট 1 = ঋণাত্মক', `${bn(w)} বিটে উত্তর`][k],
    };
  }

  /* which number is this register? */
  const powers = (b) => [...b].map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean).join(' + ') || '0';
  function value(b) {
    const neg = b[0] === '1', o = flip(b), t = neg ? inc(o) : b, v = parseInt(t, 2), sum = powers(t);
    const line = (at, k) => `<div class="hd ${st(at, k)}">= ${sum}${sum.includes('+') ? ` = ${v}` : ''}</div>`;
    if (!neg) return {
      total: 3,
      html: (k) => table([R(0, '', reg(b, k >= 1 ? first : null))], k) + line(2, k) + (k >= 3 ? ans(`${b} = <b>+${v}</b>`) : ''),
      cap: (k) => ['বামের প্রথম বিটটি চিহ্ন বিট', 'চিহ্ন বিট 0, তাই ধনাত্মক', 'সরাসরি ডেসিমাল', 'এটাই মান'][k],
    };
    return {
      total: 5,
      html: (k) => table([R(0, '', reg(b, k >= 1 ? first : null)), R(2, "1's", reg(o)), R(3, "2's", reg(t))], k) + line(4, k) + (k >= 5 ? ans(`${b} = <b>−${v}</b>`) : ''),
      cap: (k) => ['বামের প্রথম বিটটি চিহ্ন বিট', 'চিহ্ন বিট 1, তাই ঋণাত্মক', 'আবার উল্টাও', '1 যোগ', 'এটাই সংখ্যার মান', 'সামনে − বসাও'][k],
    };
  }

  /* ---------- A ± B with 2's (or 1's) complement ---------- */
  const OP = '\\([0-9A-F]+\\)(?:16|10|8|2)|\\([+-]?\\d+\\)|[+-]?\\d+';
  const RX = new RegExp(`^(${OP})([+-])(${OP})$`);
  function operand(t) {
    const m = /^\(([0-9A-F]+)\)(16|10|8|2)$/.exec(t);
    if (m) return valid(m[1], +m[2]) ? { v: parseInt(m[1], +m[2]), s: m[1], b: +m[2] } : null;
    return { v: parseInt(t.replace(/[()]/g, ''), 10) };
  }
  function parse(s) {
    const m = RX.exec(s.replace(/−/g, '-').replace(/\s/g, '').toUpperCase()); if (!m) return null;
    const a = operand(m[1]), b = operand(m[3]);
    return a && b && Math.abs(a.v) <= 9999 && Math.abs(b.v) <= 9999 ? { a, b, op: m[2] } : null;
  }
  function signed(expr, by1) {
    const { a: A, b: B, op } = parse(expr), a = A.v, b = op === '-' ? -B.v : B.v, v = a + b;
    // a result of exactly −128 still fits 8 bits in 2's complement; an operand of ±128 needs +128 written first, which does not
    const mag = Math.max(Math.abs(a), Math.abs(b)), w = mag <= 127 && v <= 127 && v >= (by1 ? -127 : -128) ? 8 : 16;
    const show = (x, lone) => (x.b ? P(x.s, x.b) : lone ? mn(x.v) : par(x.v));
    const src = `${show(A, true)} ${op === '-' ? '−' : '+'} ${show(B)}`, sum = `${par(a)} + ${par(b)}`;
    const caps = [w === 16 ? (mag === 128 && Math.abs(v) <= 128 ? '+128 লিখতে ৮ বিট যথেষ্ট নয়, তাই ১৬ বিট' : `৮ বিটের সীমা (−${by1 ? 127 : 128} … +127) ছাড়ায়, তাই ১৬ বিট`) : op === '-' ? 'বিয়োগকে যোগ বানাও' : `দুটি সংখ্যাকেই ${bn(w)} বিটে লিখব`];
    let at = 0; const step = (c) => { caps.push(c); return ++at; };

    // left: each number in the register, negatives as a complement
    const enc = (n, rows) => {
      const m = bits(Math.abs(n), w);
      rows.push(R(step(`${Math.abs(n)}-এর ${bn(w)} বিট`), `+${Math.abs(n)}`, reg(m)));
      if (n >= 0) return m;
      const o = flip(m);
      rows.push(R(step('ঋণাত্মক, তাই 0 ↔ 1 উল্টাও'), "1's", reg(o), by1 ? sg(n) : ''));
      if (by1) return o;
      rows.push(R(step('1 যোগ'), "2's", reg(inc(o)), sg(n)));
      return inc(o);
    };
    const La = [], Lb = [], ra = enc(a, La), rb = enc(b, Lb);

    // right: the addition, then reading the answer
    const total = BigInt('0b' + ra) + BigInt('0b' + rb), carry = total >> BigInt(w) ? 1 : 0;
    let res = bits(total, w);
    const s0 = step(by1 ? 'যোগ' : carry ? 'যোগ, বাড়তি ক্যারি বাদ' : 'যোগ, বাড়তি ক্যারি নেই');
    const Rr = [R(s0, sg(a), reg(ra)), R(s0, sg(b), reg(rb), '', 'ul'), R(s0, carry ? `<em class="cy ${by1 ? 'use' : ''}">1</em>` : '', reg(res, by1 && carry ? null : first))];
    if (by1 && carry) {
      const s = step('ক্যারি 1 আবার যোগ (End-around carry)');
      res = inc(res);
      Rr.push(R(s, '+', plus1(w), '', 'ul'), R(s, '', reg(res, first)));
    }
    if (res[0] === '1' && v !== 0) {
      const o = flip(res);
      Rr.push(R(step('চিহ্ন বিট 1, তাই ঋণাত্মক: আবার উল্টাও'), "1's", reg(o), by1 ? `= ${-v}` : ''));
      if (!by1) Rr.push(R(step('1 যোগ করলে সংখ্যার মান'), "2's", reg(inc(o)), `= ${-v}`));
      step('সামনে − বসাও');
    } else step(v === 0 ? 'ফল শূন্য' : 'চিহ্ন বিট 0, তাই ধনাত্মক');

    const based = [A, B].filter((x) => x.b).map((x) => `${P(x.s, x.b)} = ${x.b === 2 ? '' : `${P(x.v.toString(2), 2)} = `}${x.v}`);
    const head = (based.length ? `<div class="hd sm">${based.join('<span class="gap"></span>')}</div>` : '') + `<div class="hd">${src}${src.replace(/ /g, '') === sum.replace(/ /g, '') ? '' : ` <em>=</em> ${sum}`}</div>`;
    return {
      total: at, v, res, w,
      html: (k) => `${head}<div class="ws"><div class="wc">${table([...La, SEP, ...Lb], k)}</div><div class="wc">${table(Rr, k)}</div></div>` + (k >= at ? ans(`${src} = <b>${v === 0 ? '0' : sg(v)}</b>`) : ''),
      cap: (k) => caps[k],
    };
  }

  /* ---------- base p -> base q, through decimal ---------- */
  function viaDec(s, p, q) {
    const E = expand(s, p), T = E.terms, n = BigInt(E.total), D = divSteps(n, q), res = n.toString(q).toUpperCase(), all = 4 + D.length + 1;
    const ln = (at, k, h) => `<div class="ln ${st(at, k)}"><em>=</em>${h}</div>`;
    return {
      total: all,
      html: (k) => `<div class="ws"><div class="wc">${pvRow(T, p, k)}${ln(2, k, T.map((t) => `${t.d}×${p}<sup>${t.p}</sup>`).join(' + '))}${ln(3, k, T.map((t) => t.val).join(' + '))}${ln(4, k, P(E.total, 10))}</div>
        <div class="wc ${k >= 4 ? '' : 'hid'}">${ladder(n, D, q, Math.max(0, k - 4), k >= all, k > 4 && k < all)}</div></div>` + (k >= all ? ans(`${P(s, p)} = <b>${P(res, q)}</b>`) : ''),
      cap: (k) => (k >= all ? 'ভাগশেষ পড়ব নিচ থেকে উপরে ↑' : k > 4 ? `<span class="n">${D[k - 5].n} ÷ ${q} = ${D[k - 5].q}</span>, ভাগশেষ <b>${dg(D[k - 5].r)}</b>`
        : [`বেস ${p} → ডেসিমাল → বেস ${q}`, 'ঘাত: ডান থেকে বামে 0, 1, 2 …', `প্রতিটি অঙ্ক × ${p}<sup>n</sup>`, 'গুণফল', `ডেসিমাল মান, এবার ${q} দিয়ে ভাগ`][k]),
    };
  }

  /* ---------- (121)x = 36: find x ---------- */
  const findBase = (s, V) => { const lo = Math.max(...[...s].map((c) => DIG.indexOf(c))) + 1; for (let b = Math.max(2, lo); b <= 36; b++) if (parseInt(s, b) === V) return b; return 0; };
  function unknown(s, V) {
    const c = [...s].map((x) => DIG.indexOf(x)), n = c.length, x = findBase(s, V);
    const sup = (p) => (p > 1 ? `x<sup>${p}</sup>` : 'x');
    const poly = (cs) => cs.map((v, i) => ({ v, p: cs.length - 1 - i })).filter((t) => t.v !== 0)
      .map((t, i) => `${t.v < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${t.p === 0 ? Math.abs(t.v) : `${Math.abs(t.v) === 1 ? '' : Math.abs(t.v)}${sup(t.p)}`}`).join('');
    const L = [`(${s})<sub>x</sub> = ${P(V, 10)}`, `${c.map((v, i) => `${v}×x<sup>${n - 1 - i}</sup>`).join(' + ')} = ${V}`, `${poly(c)} = ${V}`];
    const caps = ['বেস জানা নেই, তাই x', 'স্থানীয় মান: x<sup>0</sup>, x<sup>1</sup>, x<sup>2</sup>', 'সাজিয়ে লিখি: x<sup>0</sup> = 1'];
    if (n === 2) {
      const k = V - c[1];
      if (c[1]) { L.push(`${poly([c[0], 0])} = ${V} − ${c[1]} = ${k}`); caps.push(`${c[1]} ডান পাশে`); }
      if (c[0] > 1) { L.push(`x = ${k} ÷ ${c[0]} = ${x}`); caps.push(`${c[0]} দিয়ে ভাগ`); }
    } else {
      const m = c[1] + c[0] * x;
      L.push(`${poly([c[0], c[1], c[2] - V])} = 0`, `(x − ${x})(${c[0] === 1 ? '' : c[0]}x + ${m}) = 0`);
      caps.push('সব এক পাশে', 'উৎপাদক (middle term)');
    }
    const total = L.length;
    return {
      total,
      html: (k) => `<div class="un">${L.map((l, i) => `<div class="ln ${st(i, k)}">${l}</div>`).join('')}</div>` + (k >= total ? ans(`x = <b>${x}</b>`) : ''),
      cap: (k) => (k >= total ? `${n === 3 ? 'বেস ঋণাত্মক হয় না। ' : ''}যাচাই: ${P(s, x)} = ${V}` : caps[k]),
    };
  }

  /* ---------- groups ---------- */
  const BASES = Array.from({ length: 19 }, (_, i) => i + 2);
  const binary = { w: 300, sub: '' }, expr = { w: 300, sub: '' };
  const okBits = ([s]) => /^[01]{1,16}$/.test(s) && s.includes('1'), bitHint = 'শুধু 0 ও 1 · সর্বোচ্চ ১৬ বিট';
  const add = (title, rule, ex, by1) => ({ title, en: by1 ? "1's Complement Subtraction" : "2's Complement Arithmetic", rule, ex: ex.map((x) => [x]), fields: [expr], check: ([s]) => !!parse(s), solve: ([s]) => signed(s, by1), hint: 'যেমন: 25 − 12, −25 − (−12), (3F)16 − (25)8 · ৯৯৯৯ পর্যন্ত' });

  const groups = [
    { id: 'm5', sym: '¬', name: 'পরিপূরক', items: [
      { id: 'c1', title: '1-এর পরিপূরক', en: "1's Complement", rule: '0 ↔ 1', fields: [binary], ex: [['100110'], ['01011110'], ['11110000']], check: okBits, solve: ([s]) => ones(s), hint: bitHint },
      { id: 'c2', title: '2-এর পরিপূরক', en: "2's Complement", rule: '1-এর পরিপূরক + 1', fields: [binary], ex: [['00010110'], ['00101000'], ['11011100']], check: okBits, solve: ([s]) => twos(s), hint: bitHint },
      { id: 'neg', title: 'ঋণাত্মক সংখ্যা', h2: '−N <em>→</em> 2-এর পরিপূরক', en: 'Negative Number', rule: '৮ বিট রেজিস্টার', fields: [{ w: 200, sub: 10 }], ex: [['−22'], ['−5'], ['−99'], ['−200']], check: ([s]) => /^[-−]?\d{1,5}$/.test(s) && +s.replace(/[-−]/, '') >= 1 && +s.replace(/[-−]/, '') <= 32767, solve: ([s]) => negative(+s.replace(/[-−]/, '')), hint: '−1 থেকে −32767' },
      { id: 'val', title: 'পরিপূরক → ডেসিমাল', h2: '2-এর পরিপূরক <em>→</em> ডেসিমাল', en: "2's Complement to Decimal", rule: 'আগে চিহ্ন বিট', fields: [{ w: 300, sub: 2 }], ex: [['11101010'], ['11110011'], ['00011001'], ['10000000']], check: ([s]) => /^([01]{8}|[01]{16})$/.test(s), solve: ([s]) => value(s), hint: '৮ বা ১৬ বিট লেখো' }] },
    { id: 'm6', sym: '±', name: 'যোগ ও বিয়োগ', items: [
      { id: 'pp', ...add('(+) + (+)', 'পরিপূরক লাগে না', ['25 + 12', '45 + 30']) },
      { id: 'pos', ...add('বড় − ছোট', 'উত্তর ধনাত্মক', ['25 − 12', '45 − 27', '−12 + 25']) },
      { id: 'min', ...add('ছোট − বড়', 'উত্তর ঋণাত্মক', ['12 − 25', '73 − 91', '−25 + 12']) },
      { id: 'nn', ...add('(−) + (−)', 'দুটিরই পরিপূরক', ['−25 − 12', '−40 + (−35)']) },
      { id: 'mm', ...add('বিয়োগে ঋণাত্মক', '−(−B) = +B', ['25 − (−12)', '−25 − (−12)', '−12 − (−25)']) },
      { id: 'mix', ...add('ভিন্ন বেসের সংখ্যা', 'আগে বাইনারি', ['(3F)16 − (25)8', '(101101)2 − (1B)16', '(17)8 − (2A)16']) },
      { id: 'w16', ...add('১৬ বিট লাগলে', '৮ বিট: −128 … +127', ['100 + 50', '200 − 75', '−150 − 90']) },
      { id: 'by1', ...add('1-এর পরিপূরকে', 'ক্যারি ফেলে না দিয়ে যোগ', ['25 − 12', '12 − 25', '−25 − 12'], true) }] },
    { id: 'm7', sym: 'n', name: 'যেকোনো বেস', items: [
      { id: 'n2d', title: 'বেস n → ডেসিমাল', en: 'Any Base to Decimal', rule: 'অঙ্ক × Base<sup>n</sup>, তারপর যোগ', fields: [{ w: 200 }, { sel: BASES }], ex: [['243', 5], ['1202', 3], ['1A7', 12], ['34.12', 5]],
        check: ([s, b]) => valid(s, +b) && s.replace('.', '').length <= 8, solve: ([s, b]) => toDec(s, +b), hint: 'প্রতিটি অঙ্ক বেসের চেয়ে ছোট হতে হবে · সর্বোচ্চ ৮ অঙ্ক' },
      { id: 'd2n', title: 'ডেসিমাল → বেস n', en: 'Decimal to Any Base', rule: 'পূর্ণাংশ ÷ Base · ভগ্নাংশ × Base', fields: [{ w: 190, sub: 10 }, { pre: '→', sel: BASES }], ex: [['73', 5], ['287', 12], ['19.24', 5]],
        check: ([s, b]) => checkDec(s, +b), solve: ([s, b]) => fromDec(s, +b), hint: 'পূর্ণাংশ ৯৯৯৯ পর্যন্ত (বেস ২ হলে ৪০৯৫), দশমিকের পরে ৬ অঙ্ক' },
      { id: 'p2q', title: 'বেস p → বেস q', en: 'Any Base to Any Base', rule: 'মাঝখানে ডেসিমাল', fields: [{ w: 170 }, { sel: BASES }, { pre: '→', sel: BASES }], ex: [['234', 5, 7], ['1011', 2, 5], ['2B', 12, 6], ['1F', 16, 5]],
        check: ([s, p, q]) => valid(s, +p) && !s.includes('.') && s.length <= 8 && p !== q && parseInt(s, +p) <= 9999, solve: ([s, p, q]) => viaDec(cut0(s), +p, +q), hint: 'দুটি আলাদা বেস, পূর্ণসংখ্যা · ডেসিমালে ৯৯৯৯ পর্যন্ত' },
      { id: 'x', title: 'অজানা বেস', en: 'Find the Base', rule: 'বেস = x ধরো', fields: [{ w: 110, sub: 'x' }, { pre: '=', w: 110, sub: 10 }], ex: [['25', '21'], ['121', '36'], ['46', '38'], ['213', '58']],
        check: ([s, v]) => /^[1-9A-Z][0-9A-Z]{1,2}$/.test(s) && /^\d{1,5}$/.test(v) && findBase(s, +v) > 0, solve: ([s, v]) => unknown(s, +v), hint: 'এই দুটি মানের জন্য কোনো বেস মেলে না (২ বা ৩ অঙ্ক লেখো)' }] },
  ];

  /* ---------- 12 more practice questions: { q, pre, a, post } ---------- */
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (L) => L[rnd(0, L.length - 1)];
  const two = () => { const b = rnd(10, 50); return [b + rnd(5, 60), b]; };
  const questions = [
    ['g5', () => { const b = bits(rnd(20, 230), 8); return { q: `${b} <small>1's</small>`, a: flip(b) }; }],
    ['g5', () => { const b = bits(rnd(20, 230), 8); return { q: `${b} <small>2's</small>`, a: inc(flip(b)) }; }],
    ['g5', () => { const n = rnd(3, 120); return { q: `−${n} <small>৮ বিট</small>`, a: bits(-n, 8) }; }],
    ['g5', () => { const n = rnd(3, 120); return { q: `${bits(-n, 8)} <small>2's</small>`, a: `−${n}` }; }],
    ['g6', () => { const [a, b] = two(); return { q: `${a} − ${b} <small>৮ বিট</small>`, a: bits(a - b, 8) }; }],
    ['g6', () => { const [a, b] = two(); return { q: `${b} − ${a} <small>৮ বিট</small>`, a: bits(b - a, 8) }; }],
    ['g6', () => { const a = rnd(10, 60), b = rnd(10, 60); return { q: `−${a} − ${b} <small>৮ বিট</small>`, a: bits(-a - b, 8) }; }],
    ['g6', () => { const [a, b] = two(); return { q: `${P(a.toString(16).toUpperCase(), 16)} − ${P(b.toString(8), 8)} <small>৮ বিট</small>`, a: bits(a - b, 8) }; }],
    ['g7', () => { const b = pick([3, 5, 7, 9, 12]), s = rnd(20, 200).toString(b).toUpperCase(); return { q: P(s, b), a: convert(s, b, 10), sub: 10 }; }],
    ['g7', () => { const b = pick([3, 5, 7, 9, 12]), n = rnd(30, 200); return { q: P(n, 10), a: n.toString(b).toUpperCase(), sub: b }; }],
    ['g7', () => { const p = pick([2, 3, 5, 16]), q = pick([4, 6, 7, 9]), n = rnd(20, 120); return { q: P(n.toString(p).toUpperCase(), p), a: n.toString(q), sub: q }; }],
    ['g7', () => { const b = rnd(5, 9), s = `${rnd(1, 4)}${rnd(1, 4)}`; return { q: `(${s})<sub>x</sub> = ${P(parseInt(s, b), 10)}`, a: b, x: true }; }],
  ];
  return { groups, questions, test: { signed, parse } };
};
