(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['question'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function question(no){var cur=currentQuestion(no),p=cur.problem,html=qHeader(p)+'<h1 class="question-title">'+ruby(p.prompt)+'</h1>';
 if(cur.hintsShown){var hints=C.explain.hints(p,state.progress.settings.age);html+='<div class="hint-box"><strong>ヒント '+cur.hintsShown+'/3</strong><p>'+ruby(hints[cur.hintsShown-1])+'</p>'+(cur.hintsShown<3?btn('つぎのヒント','hint','small'):'')+'</div>';}
 html+=questionBody(cur,false)+'<p class="status" role="status" aria-live="polite">'+ruby(cur.notice||'')+'</p>';
 html+='<div class="decide-dock">';
 if(no===16&&cur.predicted){var reached=cur.step>=p.params.trace.length-1;html+='<p>'+(!cur.step?'どう動くか見てみよう。':reached?'出口についたよ。':'1段ずつ、球の道をたどっているよ。')+'</p>';if(!reached){if(C.explain.motionOK(document)&&!(demo&&query.get('motion')==='off'))html+=btn('動かす','machine-run','primary block');html+=btn('1段ずつ見る','machine-step','block');}else html+=btn('答え合わせへ','machine-result','primary block');}
 else {html+=btn(no===16?'これで予想する':'これにする','submit','primary block',isReady(cur)?'':'disabled');if(!isReady(cur))html+='<p class="muted">'+ruby('{選|えら}んでから{押|お}してね。')+'</p>';if(no===16)html+=btn('予想せずに見る','machine-skip','block');}
 html+='</div>';return shell(html,btn('ヒント','hint','small')+btn('わからない','dontknow','small')+btn('やすむ','rest','small'));}
    return ({question:question})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
