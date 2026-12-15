(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['rest'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function rest(){return shell('<h1>ひと休み</h1><p>画面から目をはなして、遠くを見てみよう。</p><img class="rest-image" src="assets/img/chara_full.webp" width="300" height="592" alt="ミオ">'+btn('つづける','resume','primary block')+btn('設定','view','block')+btn('きょうはおわる','today-end','block'));}
    return ({rest:rest})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
