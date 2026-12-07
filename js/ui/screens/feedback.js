(function (root) {
  'use strict';
  var C = root.Chiiku; C.screens = C.screens || {};
  C.screens['feedback'] = function (env, name, value) {
    var C=env.C, state=env.state, adapter=env.adapter, esc=env.esc, ruby=env.ruby, btn=env.btn, shell=env.shell, icons=env.icons, iconNames=env.iconNames, top=env.top, nextItem=env.nextItem, save=env.save, currentQuestion=env.currentQuestion, qHeader=env.qHeader, questionBody=env.questionBody, isReady=env.isReady, labels=env.labels, demo=env.demo, query=env.query;
 function explainView(cur){var p=cur.problem,band=state.progress.settings.age,ex=C.explain.build(p,band,cur.response),html='<div id="explain" class="hint-box"><h2>'+ruby(ex.title)+'</h2><p>'+ruby(ex.body)+'</p>';
 if(p.no===1){html+='<div class="row spin-explanation"><div>見本 <span class="spin-example" style="--spin-angle:'+(p.params.turns===3?-90:p.params.turns*90)+'deg">'+C.svg.shape(p.sample)+'</span></div><span> → '+(p.params.turns===3?'左':'右')+'に'+(p.params.turns===2?180:90)+'° → </span><div>'+labels[p.answer]+' '+C.svg.shape(p.options[p.answer])+'</div></div>'+btn('もういちど回して見る','replay','small');}

 if(p.no===13){var all=C.seat.permutations(p.answer);p.params.clues.forEach(function(_,i){var left=all.filter(function(order){return p.params.clues.slice(0,i+1).every(function(c){return C.seat.matches(order,c);});}).length;html+='<p>'+labels[i]+'までで → '+left+'通り</p>';});html+='<p>左から '+esc(p.explainVars.order)+' の順になるんだ。</p>';}
 if(p.no===8)p.params.changes.forEach(function(c){
  var row=Math.floor(c.pos/p.params.cols)+1,col=c.pos%p.params.cols+1,pos=row+'段目の左から'+col+'番目',before=c.before?p.params.objects[c.before.object]:'',after=c.after?p.params.objects[c.after.object]:'';
  var line=c.kind==='removed'?pos+'の'+before+'が、なくなった。':c.kind==='added'?pos+'に、'+after+'がふえた。':c.kind==='replaced'?pos+'の'+before+'が、'+after+'に変わった。':c.kind==='flipped'?pos+'の'+before+'の向きが、逆になった。':before+'が、'+(Math.floor(c.from/p.params.cols)+1)+'段目の左から'+(c.from%p.params.cols+1)+'番目から'+pos+'に動いた。';
  html+='<p>'+ruby(line)+'</p>';
 });
 if(p.no===16)p.params.trace.slice(1).forEach(function(step){html+='<p>'+({ramp:'坂',lever:'レバー',door:'扉'}[step.kind])+' → '+(['左','まん中','右','4番目'][step.lane])+(step.changed?'。★の扉が'+(step.door?'あいた':'しまった'):'')+'。</p>';});
 if(p.no===28)html+='<div class="story-mini">'+C.story.panels.map(function(panel){return '<img src="'+panel.image+'" alt="'+esc(panel.alt)+'">';}).join('')+'</div>';
 html+='<h3>ほかのはどうして？</h3>'+ex.others.map(function(other){return '<p>'+ruby(other.text)+'</p>';}).join('')+'</div><div class="card"><h3>外でためす</h3><p>'+ruby(ex.outside)+'</p></div>';return html;}
 function result(){var cur=state.current,p=cur.problem,result=cur.result,heading=result==='correct'?'そうだね。':result==='dontknow'?'いっしょに見てみよう。':result==='skipped'?'動きをたどってみよう。':p.no===16?'予想とちがったね。':'答えを見てみよう。';var sub=result==='correct'?({1:'形を回して、ひとつずつ見くらべたね。',13:'条件を1つずつ確かめたね。',8:'前と後を、同じ場所どうしでくらべたね。',16:'しかけを1段ずつたどったね。',28:'だれが何を見ていたか、場面をたどったね。'}[p.no]):result==='dontknow'?'わからないときは、答えと見方を知るのも1つの方法だよ。':'どこで考えがわかれたか、下でいっしょに見よう。';var html=qHeader(p)+'<h1>'+heading+'</h1><p>'+sub+'</p>'+questionBody(cur,true)+explainView(cur);if(p.no===1){var shape=C.poly.rotations(p.sample)[cur.turns||0];html+='<div class="card"><h2>自分で回して確かめる</h2><p>見本を回して、上のカードを押すか、見本をカードへ動かしてみよう。</p><div class="shape-sample" data-rotate-stage>'+C.svg.shape(shape)+'</div><div class="row">'+btn('左に90°','rotate-left','small')+btn('右に90°','rotate-right','small')+'</div><p role="status">'+ruby(cur.rotateNotice||'')+'</p></div>';}if(p.no!==28)html+=btn('にた問題をもう1問','again','block');return shell(html,btn('やすむ','rest','small')+btn('つぎのステージへ','next','primary'));}
    return ({explainView:explainView,result:result})[name](value);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
