/* Exact number-system maths (BigInt), shared by all widgets. */
(function () {
  const DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';   // any base up to 36
  const BN = '০১২৩৪৫৬৭৮৯';
  const bn = (n) => String(n).replace(/[0-9]/g, (d) => BN[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const clean = (s) => String(s).trim().toUpperCase().replace(/\s+/g, '');
  function valid(s, base) {
    if (!s || s === '.' || !/^[0-9A-Z]*\.?[0-9A-Z]*$/.test(s)) return false;
    for (const ch of s.replace('.', '')) if (DIG.indexOf(ch) >= base) return false;
    return true;
  }
  function split(s) {
    let [i = '', f = ''] = s.split('.');
    i = i.replace(/^0+(?=.)/, '') || '0';
    return { i, f };
  }
  function parseInt_(s, base) { let v = 0n; const B = BigInt(base); for (const ch of s) v = v * B + BigInt(DIG.indexOf(ch)); return v; }
  const intTo = (n, base) => n.toString(base).toUpperCase();

  /* rational -> decimal string (exact if it terminates within max digits) */
  function ratToDec(num, den, max = 40) {
    const ip = num / den; let r = num % den; let s = ip.toString();
    if (r === 0n) return s;
    s += '.'; let k = 0;
    while (r !== 0n && k < max) { r *= 10n; s += (r / den).toString(); r %= den; k++; }
    return s + (r !== 0n ? '…' : '');
  }

  /* parse a number in any base into an exact rational num/den */
  function toRat(s, base) {
    const { i, f } = split(s);
    const B = BigInt(base);
    const den = B ** BigInt(f.length);
    const num = parseInt_(i, base) * den + parseInt_(f || '0', base);
    return { num, den };
  }

  /* Decimal integer -> base: repeated division */
  function divSteps(n, base) {
    const B = BigInt(base); const out = [];
    if (n === 0n) return [{ n: 0n, q: 0n, r: 0 }];
    while (n > 0n) { out.push({ n, q: n / B, r: Number(n % B) }); n = n / B; }
    return out;
  }

  /* fraction (num/den < 1) -> base: repeated multiplication */
  function fracSteps(num, den, base, max = 8) {
    const B = BigInt(base); const out = []; let k = 0;
    while (num !== 0n && k < max) {
      const p = num * B; const d = p / den; const rem = p % den;
      out.push({ x: ratToDec(num, den), p: ratToDec(p, den), d: Number(d), rest: ratToDec(rem, den) });
      num = rem; k++;
    }
    return { steps: out, done: num === 0n };
  }

  /* Any base -> decimal: positional expansion terms */
  function expand(s, base) {
    const { i, f } = split(s); const B = BigInt(base); const terms = []; const L = i.length;
    for (let k = 0; k < L; k++) terms.push({ ch: i[k], d: DIG.indexOf(i[k]), p: L - 1 - k });
    for (let k = 0; k < f.length; k++) terms.push({ ch: f[k], d: DIG.indexOf(f[k]), p: -(k + 1) });
    const den = B ** BigInt(f.length); let num = 0n;
    for (const t of terms) { t.num = BigInt(t.d) * B ** BigInt(t.p + f.length); num += t.num; t.val = ratToDec(t.num, den); }
    return { terms, total: ratToDec(num, den), num, den, i, f };
  }

  /* any -> any (string result, fraction limited to maxFrac digits) */
  function convert(s, from, to, maxFrac = 8) {
    const { num, den } = toRat(s, from);
    const ip = num / den; const fr = num % den;
    let out = intTo(ip, to);
    if (fr !== 0n) {
      const fs = fracSteps(fr, den, to, maxFrac);
      out += '.' + fs.steps.map((x) => DIG[x.d]).join('') + (fs.done ? '' : '…');
    }
    return out;
  }

  /* grouping for binary <-> octal/hex */
  function groupBin(s, g) {
    const { i, f } = split(s);
    const ip = i.padStart(Math.ceil(i.length / g) * g, '0');
    const fp = f ? f.padEnd(Math.ceil(f.length / g) * g, '0') : '';
    const gi = ip.match(new RegExp(`.{${g}}`, 'g')) || [];
    const gf = fp ? fp.match(new RegExp(`.{${g}}`, 'g')) : [];
    const padL = ip.length - i.length, padR = fp.length - f.length;
    const map = (grp) => DIG[parseInt(grp, 2)];
    return { gi, gf, padL, padR, di: gi.map(map), df: gf.map(map) };
  }
  const bits = (n, w) => (BigInt.asUintN(w, BigInt(n))).toString(2).padStart(w, '0');
  const flip = (b) => b.replace(/[01]/g, (c) => (c === '0' ? '1' : '0'));
  function addBin(a, b) { // equal-length bit strings (may contain '.'), returns {sum, carries[], carryOut}
    const A = a.replace('.', ''), B = b.replace('.', ''); const n = A.length; let c = 0; const res = Array(n); const carries = Array(n + 1).fill(0);
    for (let k = n - 1; k >= 0; k--) { const s = +A[k] + +B[k] + c; res[k] = s % 2; c = s >> 1; carries[k] = c; }
    return { res: res.join(''), carries, carryOut: c };
  }

  const toRoman = (n) => {
    const T = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    const parts = [];
    for (const [v, r] of T) while (n >= v) { parts.push([v, r]); n -= v; }
    return parts;
  };

  const baseName = { 2: 'বাইনারি', 8: 'অক্টাল', 10: 'ডেসিমাল', 16: 'হেক্সাডেসিমাল' };

  window.NL = { DIG, bn, esc, clean, valid, split, parseInt: parseInt_, intTo, ratToDec, toRat, divSteps, fracSteps, expand, convert, groupBin, bits, flip, addBin, toRoman, baseName };
})();
