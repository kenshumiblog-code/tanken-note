(function(root){
 'use strict';var C=root.Chiiku;C.questionUI=C.questionUI||{};
 C.questionUI[1] = function(env,cur,reveal){
 var C=env.C,esc=env.esc,ruby=env.ruby,btn=env.btn,labels=env.labels,p=cur.problem,html='';
 
 html+='<div class="shape-sample"><small>見本</small>'+C.svg.shape(C.poly.rotations(p.sample)[reveal?0:(cur.previewTurns||0)])+(!reveal&&(p.tier!=='hard'||cur.hintsShown>=1)?'<div class="shape-controls">'+btn('左に回す','preview-left','small')+btn('右に回す','preview-right','small')+'</div>':'')+'</div><div class="grid2">'+p.options.map(function(c,i){var sel=cur.response===i,correct=reveal&&i===p.answer;return '<button class="choice shape-card '+(sel?(reveal&&!correct?'chosen':'selected'):'')+' '+(correct?'correct':'')+'" data-action="'+(reveal?'compare-shape':'pick')+'" data-value="'+i+'">'+labels[i]+' '+(correct?'<span class="tick">✓</span>':'')+C.svg.shape(c)+'</button>';}).join('')+'</div>';
 return html;
 };
})(typeof globalThis!=='undefined'?globalThis:this);
