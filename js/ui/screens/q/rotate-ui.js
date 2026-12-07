(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[1] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 
 html+='<div class="shape-sample"><small>見本</small>'+C.svg.shape(p.sample)+'</div><div class="grid2">'+p.options.map(function(c,i){var sel=cur.response===i,correct=reveal&&i===p.answer;return '<button class="choice shape-card '+(sel?(reveal&&!correct?'chosen':'selected'):'')+' '+(correct?'correct':'')+'" data-action="'+(reveal?'compare-shape':'pick')+'" data-value="'+i+'">'+labels[i]+' '+(correct?'✓':'')+C.svg.shape(c)+'</button>';}).join('')+'</div>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
