(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[13] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 if(reveal&&cur.result==='wrong')html+='<p class="muted">えらんだ並び：'+cur.response.map(function(i){return i===null?'空き':esc(p.params.names[i]);}).join('、')+'</p>';
 function seatControls(p,cur,reveal){var response=reveal?p.answer:cur.response,html='<div class="row" style="justify-content:space-between"><small>← 左</small><small>右 →</small></div><div class="seat-row">';response.forEach(function(person,i){html+='<button class="choice seat '+(reveal?'correct':'')+'" data-action="seat" data-value="'+i+'" '+(reveal?'disabled':'')+'>'+'<span class="seat-who">'+(person===null?'いす':esc(p.params.names[person]))+'</span><br><small>'+(i+1)+'</small></button>';});html+='</div>';if(!reveal){html+='<div class="row" style="justify-content:center;flex-wrap:wrap;margin:12px 0">';p.params.names.forEach(function(name,i){if(response.indexOf(i)<0||cur.selectedChip===i)html+='<button class="chip '+(cur.selectedChip===i?'selected':'')+'" data-action="chip" data-value="'+i+'">'+C.svg.icon(['hat','star','leaf','moon','mountain'][i])+esc(name)+'</button>';});html+='</div>'+btn('ぜんぶもどす','seat-reset','small');}html+='<p class="muted">条件は'+p.params.clues.length+'つ。並び方は1通りだけ</p>'+p.params.clues.map(function(c,i){return '<button class="choice clue '+(cur.marked.indexOf(i)>=0||cur.violation===i?'marked':'')+(cur.violation===i?' violation':'')+'" data-action="clue" data-value="'+i+'">'+labels[i]+' '+ruby(c.text)+(cur.violation===i?'　ここを見よう':cur.marked.indexOf(i)>=0?' ✓ たしかめた':'')+'</button>';}).join('');return html;}
 html+=seatControls(p,cur,reveal);
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
