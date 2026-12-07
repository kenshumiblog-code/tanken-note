(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['today-end'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function todayEnd(){var next=nextItem(),last=state.current?state.current.problem:{type:'rotate_match'};return shell('<h1>今日はここまで</h1><p>つぎは、'+ruby(next?env.stageLabel(next.id):'好きなステージ')+'から。</p><div class="card"><h2>外でためす</h2><p>'+ruby(C.explain.outside(last,state.progress.settings.age))+'</p></div>'+btn('おうちの人','parent','small'));}
    return ({todayEnd:todayEnd})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
