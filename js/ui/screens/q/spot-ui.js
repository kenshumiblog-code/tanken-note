(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[8] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 function itemHTML(item){return item?C.svg.object(item.object,item.direction):'○';}
 function desk(p,after,selected,reveal){var cells=after?p.params.after:p.params.before;return '<div class="desk '+(after?'desk-after':'desk-before')+'" style="grid-template-columns:repeat('+p.params.cols+',1fr)">'+cells.map(function(item,i){var selectedHere=selected.indexOf(i)>=0,correct=reveal&&p.answer.indexOf(i)>=0;var content=after?'<span class="cell-before" aria-hidden="true">'+itemHTML(p.params.before[i])+'</span><span class="cell-after">'+itemHTML(item)+'</span><span class="cell-mark">'+(selectedHere?(reveal&&!correct?'えらんだ':'✓'):'')+(correct?'<span class="tick">✓</span>':'')+'</span>':itemHTML(item);return '<button type="button" class="desk-cell '+(selectedHere?(reveal&&!correct?'chosen':'selected'):'')+' '+(correct?'correct':'')+'" '+(after&&!reveal?'data-action="spot" data-value="'+i+'"':'disabled')+' aria-label="'+(Math.floor(i/p.params.cols)+1)+'段目、左から'+(i%p.params.cols+1)+'番目 '+(item?p.params.objects[item.object]:'空き')+'">'+content+'</button>';}).join('')+'</div>';}
 html+='<div class="desk-head"><span class="desk-label">前</span></div>'+desk(p,false,[],false)+'<div class="desk-head"><span class="desk-label">後</span>'+(C.motion.enabled()?btn(reveal?'変わったところをもういちど見る':'前から後に変わるのを見る',reveal?'motion-replay':'spot-flip','small',reveal?'data-value="q8-changes"':''):'')+'</div>'+desk(p,true,cur.response,reveal)+'<p class="muted desk-count">選んだ数：'+(reveal?p.answer.length:cur.response.length)+' / '+p.answer.length+'</p>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
