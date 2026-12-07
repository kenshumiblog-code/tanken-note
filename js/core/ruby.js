(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function toHTML(s) { return esc(s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'<ruby>$1<rp>（</rp><rt>$2</rt><rp>）</rp></ruby>'); }
  function toPlain(s) { return String(s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'$1'); }
  C.ruby={esc:esc,toHTML:toHTML,toPlain:toPlain};
})(typeof globalThis !== 'undefined' ? globalThis : this);
