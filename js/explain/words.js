/* 文と動きで見る解説で使う言葉と、席の問題の計算
   - 言葉は1問に2つ。意味・使い方・小さな動きを words-ui.js が出す
   - {漢字|よみ} は読みの指定。習っていない漢字はコースに合わせてかなになる
   - demo: data-pop=出てくる / data-fall=消える / data-slide=横から来る / data-turn=回る（motion.js の words-word） */
(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{},LABELS=['①','②','③','④','⑤','⑥'];
 var DOT='<i class="cand"><b data-pop></b></i>',FALL='<i class="cand"><b data-fall></b></i>';
 var WORDS={
  kouho:{word:'{候補|こう.ほ}',mean:'えらばれるかもしれない物や人のこと。',example:'おやつの{候補|こう.ほ}は、りんごとクッキー。',demo:DOT+DOT+DOT+DOT+DOT},
  shiboru:{word:'しぼる',mean:'たくさんある中から、少なくしていくこと。',example:'読みたい本を、3さつから1さつにしぼる。',demo:FALL+FALL+DOT+FALL+FALL},
  kaiten:{word:'{回転|かい.てん}',mean:'ぐるりと{回|まわ}ること。形はそのままで、向きだけが変わる。',example:'こまが、いきおいよく{回転|かい.てん}する。',demo:'<i class="demo-arrow" data-turn>▲</i>'},
  icchi:{word:'{一致|いっ.ち}',mean:'2つのものが、ぴったり同じになること。',example:'2人の答えが{一致|いっ.ち}した。',demo:'<i class="cand"></i><i class="cand demo-over"><b data-slide></b></i>'},
  hikaku:{word:'{比較|ひ.かく}',mean:'2つのものをくらべて、ちがいや同じところを見ること。',example:'2本のえんぴつを{比較|ひ.かく}する。',demo:'<span class="demo-pill" data-pop>前</span><span class="demo-pill" data-pop>後</span>'},
  henka:{word:'{変化|へん.か}',mean:'前とちがうようすになること。',example:'{氷|こおり}が、とけて{水|みず}に{変化|へん.か}した。',demo:'<i class="cand"><b data-fall></b></i><span>→</span><i class="cand demo-square"><b data-pop></b></i>'},
  yosoku:{word:'{予測|よ.そく}',mean:'{分|わ}かっていることをもとに、つぎにどうなるかを考えること。',example:'{雲|くも}を見て、{雨|あめ}がふると{予測|よ.そく}する。',demo:DOT+DOT+DOT+'<span class="demo-pill" data-pop>？</span>'},
  tsuuka:{word:'{通過|つう.か}',mean:'止まらずに、そこを通りすぎること。',example:'{電車|でん.しゃ}が{駅|えき}を{通過|つう.か}する。',demo:'<span>｜</span><i class="cand demo-plain"><b data-slide></b></i>'},
  shiten:{word:'{視点|し.てん}',mean:'だれの目で見ているか、ということ。',example:'{犬|いぬ}の{視点|し.てん}で、へやを見てみる。',demo:'<span class="demo-pill" data-pop>ポンから見ると</span><span class="demo-pill" data-pop>ミオから見ると</span>'},
  konkyo:{word:'{根拠|こん.きょ}',mean:'そう考えたわけになる、たしかなことがら。',example:'{足|あし}あとを{根拠|こん.きょ}に、ねこがいたと考えた。',demo:'<span class="demo-pill" data-pop>{足|あし}あと</span><span>→</span><span class="demo-pill" data-pop>ねこがいた</span>'}
 };
 var PAIRS={1:['kaiten','icchi'],8:['hikaku','henka'],13:['kouho','shiboru'],16:['yosoku','tsuuka'],28:['shiten','konkyo']};
 /* 席: 条件を1つ使うごとに、どの並び方が残るか */
 function seatSteps(p){
  var all=C.seat.permutations(p.answer.slice().sort()),alive=all.map(function(){return true;});
  return p.params.clues.map(function(clue,i){
   var before=alive.slice();alive=all.map(function(order,k){return before[k]&&C.seat.matches(order,clue);});
   return {label:LABELS[i],clue:clue.text,cells:all.map(function(_,k){return alive[k]?'keep':before[k]?'drop':'gone';}),from:before.filter(Boolean).length,to:alive.filter(Boolean).length,orders:all.filter(function(_,k){return alive[k];})};
  });
 }
 /* まとめの前に何文あるか */
 function count(p){return p.no===1?2:p.no===8?p.params.changes.length:p.no===13?p.params.clues.length:p.no===16?p.params.trace.length-1:2;}
 C.explainWords={WORDS:WORDS,PAIRS:PAIRS,seatSteps:seatSteps,count:count};
})(typeof globalThis!=='undefined'?globalThis:this);
