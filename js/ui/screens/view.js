(function (root) {
  'use strict';
  /*
   * 互換のためだけに残しているファイル。もとの「見え方と音」（#/view）は、タイトルの統合した設定画面
   * （#/title/settings、js/ui/screens/title.js の settingsHtml）にまとめた。
   * #/view は js/app.js の render が #/title/settings へ置き換えるので、ここが呼ばれることはふつう無い。
   * 呼ばれたときも同じ設定画面を描く（state.viewReturn はそのまま＝「とじる」で元の画面へ戻る）。
   */
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['view'] = function (env) { return C.screens['title'](env, 'settings'); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
