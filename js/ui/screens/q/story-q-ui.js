(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[28] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 
 html+='<div class="stack">'+p.options.map(function(opt,i){return '<button class="choice '+(cur.response===i?(reveal&&p.answer!==i?'chosen':'selected'):'')+' '+(reveal&&p.answer===i?'correct':'')+'" data-action="pick" data-value="'+i+'" '+(reveal?'disabled':'')+'>'+labels[i]+' '+esc(opt.text)+(cur.response===i?' ✓':'')+'</button>';}).join('')+'</div>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
