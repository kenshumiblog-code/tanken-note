(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['profile-new'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function newProfile(){var iconHtml=Object.keys(icons).map(function(key){return '<button type="button" class="choice '+(state.selectedIcon===key?'selected':'')+'" data-action="icon" data-value="'+key+'" aria-label="'+esc(iconNames[key])+'" aria-pressed="'+(state.selectedIcon===key)+'">'+C.svg.icon(key)+(state.selectedIcon===key?' ✓':'')+'</button>';}).join('');return shell('<h1>あたらしく作る</h1><p>'+ruby('名前と合言葉を決めて、アイコンを1つ{選|えら}んでね。')+'</p><label class="field" for="name">名前</label><input id="name" type="text" maxlength="12" placeholder="ニックネームでいいよ"><label class="field" for="pass">合言葉</label><div class="row"><input id="pass" type="password" maxlength="32"><button class="btn small" data-action="toggle-pass">見る</button></div><small>4文字以上で決めてね。</small><p class="field">アイコンを選ぼう</p><div class="profile-icons">'+iconHtml+'</div><label class="row"><input id="remember" type="checkbox"> このスマホで覚える</label><small>ほかの人も使うスマホでは、OFFのままにしてください。</small><p class="status" role="status">'+esc(state.notice)+'</p>'+btn('作ってはじめる','create','primary block')+btn('もどる','profiles','block'));}
    return ({newProfile:newProfile})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
