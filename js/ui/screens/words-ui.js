/* 文と動きで見る解説。1回に文を1つ。進めるのは本人で、自動では進まない。
   動きを止める設定でも、最後の形の絵と文で同じことが分かる */
(function(root){
 'use strict';var C=root.Chiiku;
 function place(p,pos){return (Math.floor(pos/p.params.cols)+1)+'段目の左から'+(pos%p.params.cols+1)+'番目';}
 function changeLine(p,c){
  var pos=place(p,c.pos),before=c.before?p.params.objects[c.before.object]:'',after=c.after?p.params.objects[c.after.object]:'';
  return c.kind==='removed'?pos+'の'+before+'が、なくなった。':c.kind==='added'?pos+'に、'+after+'がふえた。':c.kind==='replaced'?pos+'の'+before+'が、'+after+'に変わった。':c.kind==='flipped'?pos+'の'+before+'の向きが、逆になった。':before+'が、'+place(p,c.from)+'から'+pos+'に動いた。';
 }
 /* どの問題も {clue, line, visual} の並びにする。word(id) は押せる言葉 */
 var BUILD={
  1:function(p,cur,word,env){
   var L=env.labels,angle=p.params.turns===3?-90:p.params.turns*90,how=(angle<0?'左':'右')+'に'+Math.abs(angle)+'°';
   var wrong=p.distractors.filter(function(d){return d.value===cur.response;})[0]||p.distractors.filter(function(d){return /^mirror/.test(d.kind);})[0]||p.distractors[0];
   return [
    {clue:'見本を、回してみる',line:'見本を、'+how+word('kaiten')+'させるよ。形は変わらず、向きだけが変わる。',visual:'<div class="words-turn"><span class="turn-shape" data-angle="'+angle+'" style="transform:rotate('+angle+'deg)">'+C.svg.shape(p.sample)+'</span></div>'},
    {clue:L[wrong.value]+'とくらべてみる',line:'4つの向きのどれとも、'+word('icchi')+'しない。'+(/^mirror/.test(wrong.kind)?'これは、裏返した形だからだよ。':'マスのつながり方が、ちがうからだよ。'),visual:'<div class="words-compare"><div class="compare-one">'+C.svg.shape(p.options[wrong.value])+'<small>'+L[wrong.value]+'</small></div><div class="compare-four">'+[0,1,2,3].map(function(t){return '<span class="words-pop">'+C.svg.shape(C.poly.rotations(p.sample)[t])+'</span>';}).join('')+'</div></div>'}
   ];
  },
  8:function(p,cur,word){
   function cell(item){return '<span class="desk-cell words-cell">'+(item?C.svg.object(item.object,item.direction):'○')+'</span>';}
   return p.params.changes.map(function(c){var from=c.kind==='moved'?c.from:c.pos;
    return {clue:c.kind==='moved'?'動いた物をさがす':place(p,c.pos),line:'前と後を'+word('hikaku')+'すると、'+changeLine(p,c)+'これが'+word('henka')+'だよ。',visual:'<div class="words-pair"><div><small>前</small>'+cell(p.params.before[from])+'</div><span>→</span><div><small>後</small><span class="words-pop">'+cell(p.params.after[c.pos])+'</span></div></div>'};});
  },
  13:function(p,cur,word,env){var kids=env.state.progress.settings.age==='kids';
   return C.explainWords.seatSteps(p).map(function(s){return {clue:s.label+' '+s.clue,line:(kids?'':'この条件を使うと、')+word('kouho')+'を、'+s.from+'通りから'+s.to+'通りに'+word('shiboru')+(kids?'よ。':'ことができるよ。'),
    visual:'<div class="cands'+(s.cells.length>24?' cands-many':s.cells.length<=6?' cands-few':'')+'" role="img" aria-label="並び方が'+s.from+'通りから'+s.to+'通りにへったようす">'+s.cells.map(function(c){return '<i class="cand cand-'+c+'"><b></b></i>';}).join('')+'</div><p class="muted words-note">●1つが、並び方1通り。</p>'+(s.to<=6?'<ul class="cand-list">'+s.orders.map(function(o){return '<li>'+o.map(function(i){return env.esc(p.params.names[i]);}).join('・')+'</li>';}).join('')+'</ul>':'')};});
  },
  16:function(p,cur,word){var tr=p.params.trace,last=tr.length-1;
   return tr.slice(1).map(function(t,k){var i=k+1,prev=tr[i-1],name={ramp:'坂',lever:'レバー',door:'扉'}[t.kind],side=t.lane>prev.lane?'右':'左',a=C.svg.tracePoint(p,i-1),b=C.svg.tracePoint(p,i);
    var line=t.lane!==prev.lane?'球は'+name+'に当たって、'+side+'にうつった。':t.hit&&t.kind==='door'?'扉があいているから、球はまっすぐ'+word('tsuuka')+'した。':'球は何にも当たらずに、この段を'+word('tsuuka')+'した。';
    if(t.changed)line+='★の扉も'+(t.door?'あいた':'しまった')+'よ。';
    line+=i<last?'つぎはどこへ行くか、'+word('yosoku')+'してみよう。':'ここが出口。'+word('yosoku')+'と同じだったかな。';
    /* 上の大きい図の動きとまざらないように、名前を変える */
    var svg=C.svg.machine(p,i).replace('class="machine"','class="machine-mini"').replace(/class="(trail|door-open|door-closed)"/g,'class="mini-$1"').replace('class="ball"','class="mini-ball" data-dx="'+(a.x-b.x)+'" data-dy="'+(a.y-b.y)+'"');
    return {clue:i+'段目（'+name+'）',line:line,visual:svg};});
  },
  28:function(p,cur,word){var n=p.params.narrative;
   function who(name,state){return '<div class="who"><strong>'+name+'</strong><span class="words-pop">'+state+'</span></div>';}
   return [
    {clue:n[3],line:'ポンの'+word('shiten')+'で考えると、落ちたところを見ていた。「目で追いかけます」が、その'+word('konkyo')+'だよ。',visual:'<div class="whos">'+who('ポン','✓ 見ていた')+who('ミオ','？')+'</div>'},
    {clue:n[4],line:'ミオの'+word('shiten')+'で考えると、落ちたところを見ていない。「前を向いたまま」が、その'+word('konkyo')+'だよ。',visual:'<div class="whos">'+who('ポン','✓ 見ていた')+who('ミオ','－ 見ていない')+'</div>'}
   ];
  }
 };
 var END={
  1:function(p,word,env){return '見本を'+word('kaiten')+'させた形が、'+env.labels[p.answer]+'と'+word('icchi')+'した。これが答えだよ。';},
  8:function(p,word){return word('henka')+'は、ぜんぶで'+p.params.changes.length+'つ。1つの場所ずつ'+word('hikaku')+'すると、見つけやすいよ。';},
  13:function(p,word){return word('kouho')+'が1通りになった。これが答えだよ。';},
  16:function(p,word){return '1段ずつ'+word('yosoku')+'していくと、出口が{分|わ}かるよ。';},
  28:function(p,word){return '2人の'+word('shiten')+'をくらべると、ポンだけが知っていることが{分|わ}かるよ。';}
 };
 /* summary: 最後に見せるまとめの図や文 */
 C.wordsUI=function(env,cur,summary){
  var ruby=env.ruby,btn=env.btn,W=C.explainWords,p=cur.problem,last=W.count(p),at=Math.max(0,Math.min(last,cur.wordStep||0)),pair=W.PAIRS[p.no];
  function word(id){return '<button type="button" class="word'+(cur.word===id?' is-open':'')+'" data-action="word" data-value="'+id+'" aria-expanded="'+(cur.word===id)+'">'+ruby(W.WORDS[id].word)+'</button>';}
  var html='<section class="words" id="words"><h3>文と動きで見てみよう <small>'+(at+1)+' / '+(last+1)+'</small></h3>';
  if(at<last){var s=BUILD[p.no](p,cur,word,env)[at];
   html+='<p class="words-clue">'+ruby(s.clue)+'</p><p class="words-line">'+s.line+'</p><div data-motion="words-step">'+s.visual+'</div>';
  }else html+='<p class="words-line">'+END[p.no](p,word,env)+'</p>'+summary+'<p class="words-talk"><strong>自分の言葉で</strong><br>「'+W.WORDS[pair[0]].word+'」と「'+W.WORDS[pair[1]].word+'」を使って、どうやって答えを見つけたか、自分の言葉で言ってみよう。</p>';
  if(pair.indexOf(cur.word)>=0){var w=W.WORDS[cur.word];
   html+='<div class="word-card" role="status"><strong>'+ruby(w.word)+'</strong><div class="word-demo" aria-hidden="true">'+w.demo+'</div><p>'+ruby(w.mean)+'</p><p class="muted">たとえば：'+ruby(w.example)+'</p></div>';}
  return html+'<div class="row words-nav">'+(at>0?btn('まえの文','words-step','small','data-value="'+(at-1)+'"'):'<span></span>')+(at<last?btn(at===last-1?'まとめを見る':'つぎの文','words-step','small primary','data-value="'+(at+1)+'"'):btn('はじめから','words-step','small','data-value="0"'))+'</div></section>';
 };
 C.wordsUI.changeLine=changeLine;
})(typeof globalThis!=='undefined'?globalThis:this);
