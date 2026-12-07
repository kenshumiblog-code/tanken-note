(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['home'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function home(){var next=nextItem(),html=top()+'<img class="hero" src="assets/img/home_banner.jpg" alt=""><div class="greeting"><div><h1>おかえり、'+esc(state.session.name)+'。</h1><p>今週のミッションは5問です。</p></div><img src="assets/img/mio_pon_together.png" alt=""></div><div class="card"><div class="row" style="justify-content:space-between"><h2>今週のミッション</h2><small>5問・1日1〜2問</small></div>';
 C.registry.items.forEach(function(it,i){var done=state.progress.items[it.no].done,label=done?'✓ おわった':next&&next.no===it.no?'いま':'まだ';html+='<button class="mission-row" data-action="open-q" data-value="'+it.no+'"><span>'+(i+1)+'. '+it.title+'</span><span class="mission-state '+(done?'done':'')+'">'+label+'</span></button>';});html+='</div>';html+=next?btn((C.registry.items.indexOf(next)+1)+'問目をはじめる','open-q','primary block','data-value="'+next.no+'"'):'<p>今週のミッションは、ぜんぶおわったよ。</p><p class="muted">上のリストから、好きな問題をもう一度遊べるよ。</p>';html+='<div class="card"><span class="label">おはなし</span><h2>こもれび町のミオとポン</h2><p>第1話「赤い木の実」</p><p>ポンだけが見ていたことがある。</p>'+btn('よむ','story','block')+'</div>'+btn('きろくを見る','progress','block');return shell(html,btn('やすむ','rest','small')+'<span class="muted">きょうの目安 '+state.progress.settings.dailyLimitMin+'分</span>'+btn('おうちの人','parent','small'));}
    return ({home:home})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
