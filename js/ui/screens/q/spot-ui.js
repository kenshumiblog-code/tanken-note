(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[8] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 function desk(p,after,selected,reveal){var cells=after?p.params.after:p.params.before;return '<div class="desk '+(!after?'desk-before':'')+'" style="grid-template-columns:repeat('+p.params.cols+',1fr)">'+cells.map(function(item,i){var selectedHere=selected.indexOf(i)>=0,correct=reveal&&p.answer.indexOf(i)>=0;return '<button type="button" class="desk-cell '+(selectedHere?(reveal&&!correct?'chosen':'selected'):'')+' '+(correct?'correct':'')+'" '+(after&&!reveal?'data-action="spot" data-value="'+i+'"':'disabled')+' aria-label="'+(Math.floor(i/p.params.cols)+1)+'段目、左から'+(i%p.params.cols+1)+'番目 '+(item?p.params.objects[item.object]:'空き')+'">'+(item?C.svg.object(item.object,item.direction):'○')+(selectedHere?(reveal&&!correct?'えらんだ':'✓'):'')+(correct?'✓':'')+'</button>';}).join('')+'</div>';}
 html+='<p>前</p>'+desk(p,false,[],false)+'<p>後</p>'+desk(p,true,cur.response,reveal)+'<p class="muted">選んだ数：'+(reveal?p.answer.length:cur.response.length)+' / '+p.answer.length+'</p>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
