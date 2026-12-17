# রূপান্তর: HSC ICT Chapter 3, number conversion and complements

A 39-slide Bangla deck: the 12 conversions, 1's and 2's complement, adding and subtracting with complements, and conversions in any base. 28 problem types, each worked step by step. Few words, large figures, and the list always on the left, in two tabs. Plain HTML, CSS and JS: no build step, works offline.

Open `index.html` in Chrome or Edge.

## Order (same solution style together)

| Style | Conversions |
|---|---|
| × স্থানীয় মান | 1 Binary → Decimal · 2 Octal → Decimal · 3 Hexa → Decimal |
| ÷ ভাগ ও গুণ | 4 Decimal → Binary · 5 Decimal → Octal · 6 Decimal → Hexa |
| ▦ বিটের দল | 7 Binary → Octal · 8 Binary → Hexa · 9 Octal → Binary · 10 Hexa → Binary |
| ⇄ বাইনারির সেতু | 11 Octal → Hexa · 12 Hexa → Octal |

Second tab, পরিপূরক · বেস:

| Style | Problem types |
|---|---|
| ¬ পরিপূরক | 13 1's complement · 14 2's complement · 15 Negative number in a register · 16 Complement → decimal |
| ± যোগ ও বিয়োগ | 17 (+)+(+) · 18 Bigger − smaller · 19 Smaller − bigger · 20 (−)+(−) · 21 Subtracting a negative · 22 Numbers in other bases · 23 16-bit · 24 1's complement method |
| n যেকোনো বেস | 25 Base n → decimal · 26 Decimal → base n · 27 Base p → base q · 28 Find the unknown base |

Each style opens with one rule slide, and each tab ends with 12 practice questions (new numbers every time).

## Controls

| Key | Action |
|---|---|
| → / Space / tap | Next step, then the next example, then the next slide |
| ← | Back one step |
| ১ ২ ৩ (top right) | Choose an example |
| Number box | Type any number; the full solution is made for it |
| Left list | Jump to a conversion or rule |
| M · F | Contents · full screen |
| W or ✎ | Whiteboard (pen, mouse, touch, graphics tablet) |

For the graphics tablet, turn on Windows Ink in the tablet driver.

## Changing the examples

The 12 conversions: edit the `ex` lists at the top of `js/conv.js`. Types 13–28: the `ex` lists near the bottom of `js/more.js`. Limits: binary 16 digits, octal and hexa 6 digits, decimal up to 9999 (4095 for binary) with 6 digits after the point. A fraction that never ends stops after 5 digits and shows `…`.

Sums are typed like `25 − 12`, `−25 − (−12)` or `(3F)16 − (25)8`, with numbers up to 9999. The deck uses 8 bits and moves to 16 when a number or the answer does not fit. Any-base slides take bases 2 to 20.
