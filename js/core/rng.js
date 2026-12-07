(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  function xmur3(s) {
    s = String(s); var h = 1779033703 ^ s.length;
    for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () { var t = a += 0x6d2b79f5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function int(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }
  function pick(rng, values) { return values[int(rng, 0, values.length - 1)]; }
  function shuffle(rng, values) { var a = values.slice(); for (var i = a.length - 1; i > 0; i--) { var j = int(rng, 0, i), v = a[i]; a[i] = a[j]; a[j] = v; } return a; }
  C.rng = { xmur3: xmur3, mulberry32: mulberry32, seedFor: function (id, no, attempt) { return xmur3([id, no, attempt].join(':'))(); }, int: int, pick: pick, shuffle: shuffle };
})(typeof globalThis !== 'undefined' ? globalThis : this);
