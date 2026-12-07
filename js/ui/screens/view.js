(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['view'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function view(){var s=state.progress.settings,html='<h1>見え方</h1><div class="card"><h2>目にやさしい（低刺激）</h2><div class="row">';[['on','ON'],['off','OFF']].forEach(function(x){html+=btn(x[1],'setting',s.calm===x[0]?'primary':'','data-key="calm" data-value="'+x[0]+'"');});html+='</div><h2>ふりがな</h2><div class="row">';if(s.course==='adult'){[['on','つける'],['off','つけない']].forEach(function(x){html+=btn(x[1],'setting',s.ruby===x[0]?'primary':'','data-key="ruby" data-value="'+x[0]+'"');});}else html+='<p>このコースでは、いつもつけます。</p>';html+='</div><h2>文字の大きさ</h2><div class="row">';[['m','ふつう'],['l','大きい'],['xl','もっと大きい']].forEach(function(x){html+=btn(x[1],'setting',s.text===x[0]?'primary':'','data-key="text" data-value="'+x[0]+'"');});return shell(html+'</div></div><div class="card"><h2>コース</h2><p>いまは、'+C.courses.find(s.course).name+'。</p>'+btn('コースをかえる','courses','block')+'</div>'+btn('もどる','view-back','primary block'));}
    return ({view:view})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
