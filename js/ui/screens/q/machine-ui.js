(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[16] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 
 html+=C.svg.machine(p,cur.step,{reveal:reveal})+(reveal&&C.motion.enabled()?btn('球の道をもういちど見る','motion-replay','small','data-value="q16-path"'):'')+(!reveal&&cur.predicted&&p.params.trace[cur.step].changed?'<p>レバーが動いたので、★の扉が'+(p.params.trace[cur.step].door?'あいた':'しまった')+'。</p>':'')+'<div class="row">'+p.options.map(function(value){return '<button class="choice '+(cur.response===value?(reveal&&p.answer!==value?'chosen':'selected'):'')+' '+(reveal&&p.answer===value?'correct':'')+'" data-action="pick" data-value="'+value+'" '+(cur.predicted||reveal?'disabled':'')+'>'+(p.tier==='hard'?String(value+1):(['左 ○','まん中 △','右 □'][value]||String(value+1)))+((reveal&&p.answer===value)?' <span class="tick">✓</span>':cur.response===value?' ✓':'')+(reveal&&cur.result==='wrong'&&cur.response===value?'<small class="prediction">予想</small>':'')+'</button>';}).join('')+'</div>'+(!reveal&&!cur.predicted?btn('予想せずに見る','machine-skip','small'):'')+'<p class="muted">入口から、坂・レバー・扉の順に通るよ。★はつながっています。</p>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
