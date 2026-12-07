(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[16] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 
 html+=C.svg.machine(p,cur.step)+'<p class="muted">入口から、坂・レバー・扉の順に通るよ。★はつながっています。</p><div class="row">'+p.options.map(function(value){return '<button class="choice '+(cur.response===value?(reveal&&p.answer!==value?'chosen':'selected'):'')+' '+(reveal&&p.answer===value?'correct':'')+'" data-action="pick" data-value="'+value+'" '+(cur.predicted||reveal?'disabled':'')+'>'+(p.tier==='hard'?String(value+1):(['左 ○','まん中 △','右 □'][value]||String(value+1)))+((reveal&&p.answer===value)||cur.response===value?' ✓':'')+'</button>';}).join('')+'</div>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
