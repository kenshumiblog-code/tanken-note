(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['progress'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function progress(){var html='<h1>'+esc(state.session.name)+'のきろく</h1><p>このスマホに、のこっているきろくだよ。</p><div class="card">';C.registry.items.forEach(function(it){var data=state.progress.items[it.no];html+='<div class="mission-row"><div>'+it.title+'<br><small>遊んだ回数 '+data.attempts.length+'回</small></div><span class="mission-state">'+(data.done?(it.no===28?'読んだ':'おわった'):'まだ')+'</span></div>';});return shell(html+'</div>'+btn('ホームにもどる','home','primary block'));}
    return ({progress:progress})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
