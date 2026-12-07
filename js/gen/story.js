(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{},R=C.rng;
 var panels=[
  {image:'assets/img/s3e01_1.jpg',video:null,alt:'ミオが紙ぶくろをかかえて坂を下り、塀の上にポンがいます。',action:'ミオが紙ぶくろをかかえて坂を下り、塀の上にポンがいます。',text:['夕方、ミオはおつかいの帰り道です。紙ぶくろをかかえて、坂を下りていきます。','{塀|へい}の上では、ポンが町をながめています。ポンは、いつも少し高いところにいます。']},
  {image:'assets/img/s3e01_2.jpg',video:null,alt:'紙ぶくろから赤い木の実が1つ落ち、ポンが目で追います。ミオは気づきません。',action:'木の実が1つ落ち、ポンが目で追います。ミオは気づきません。',text:['紙ぶくろの{底|そこ}から、赤い木の実が1つ、ころりと落ちました。','木の実は坂を転がって、草のかげで止まりました。ポンは、それを目で{追|お}いかけます。']},
  {image:'assets/img/s3e01_3.jpg',video:null,alt:'ミオが角を曲がって去り、残った木の実をポンが見ています。',action:'ミオが角を曲がって去り、ポンは残った木の実を見ています。',text:['ミオは前を向いたまま、角を曲がっていきました。','{塀|へい}の上で、ポンは草のかげをじっと見ています。']}
 ];
 function generate(args){var level=args.level||5,tier=level<=4?'easy':level>=8?'hard':'normal',rng=R.mulberry32(args.seed),fixed=args.fixed==='S3-E01';var object=fixed?'赤い木の実':R.pick(rng,['赤い木の実','青いボタン','黄色いリボン']),bag=fixed?'紙ぶくろ':R.pick(rng,['紙ぶくろ','かご','手さげ']),place=fixed?'草のかげ':R.pick(rng,['草のかげ','石のうしろ','ベンチの下']),errand=fixed?'おつかい':R.pick(rng,['おつかい','図書館','公園']),ponPlace=fixed?'塀の上':R.pick(rng,['塀の上','木の枝','屋根']);
  var narrative = [
   '夕方、ミオは'+errand+'の帰り道です。'+bag+'をかかえて、坂を下りていきます。',
   ponPlace+'では、ポンが町をながめています。',
   bag+'の底から、'+object+'が1つ、ころりと落ちました。',
   object+'は坂を転がって、'+place+'で止まりました。ポンは、それを目で追いかけます。',
   'ミオは前を向いたまま、角を曲がっていきました。',
   ponPlace+'で、ポンは'+place+'をじっと見ています。'
  ];
  var facts=[{text:object+'が1つ落ちたこと',knowers:['pon'],kind:'answer',support:[3,4,5]},{text:bag+'をかかえていたこと',knowers:['mio','pon'],kind:'both_know'},{text:errand+'で何をしたか',knowers:['mio'],kind:'mio_only'},{text:object+'をだれが拾うか',knowers:[],kind:'not_seen'},{text:'夕方だということ',knowers:['mio','pon'],kind:'both_know'}];
  var selected=facts.slice(0,tier==='easy'?3:tier==='normal'?4:5);selected=fixed?selected:R.shuffle(rng,selected);var answer=selected.findIndex(function(f){return f.kind==='answer';});var p={type:'know_whom',no:28,seed:args.seed,level:level,tier:tier,prompt:'ポンが知っていて、ミオが知らないことは、どれ？',params:{object:object,bag:bag,place:place,errand:errand,ponPlace:ponPlace,facts:facts,narrative:narrative,panels:panels,feelings:['こまる','かなしい','びっくりする','気にしない','人による','わからない']},options:selected,answer:answer,distractors:selected.map(function(f,i){return {value:i,kind:f.kind};}).filter(function(d){return d.kind!=='answer';}),explainVars:{object:object,ponPlace:ponPlace,errand:errand}};var v=validate(p);if(!v.ok)throw new Error('story: '+v.reasons);return p;}
 function validate(p){var reasons=[];if(p.options.filter(function(f){return f.knowers.length===1&&f.knowers[0]==='pon';}).length!==1)reasons.push('knowers');if(new Set(p.options.map(function(f){return f.text;})).size!==p.options.length)reasons.push('duplicates');if(JSON.stringify(p.options[p.answer].support)!=='[3,4,5]'||!p.params.narrative[2].includes(p.params.object)||!p.params.narrative[3].includes('ポン')||!p.params.narrative[4].includes('前を向いた'))reasons.push('support');return {ok:!reasons.length,reasons:reasons};}
 function check(p,response){if(response==null)return {correct:false,kind:'dontknow'};var d=p.distractors.find(function(x){return x.value===response;});return {correct:response===p.answer,kind:response===p.answer?'answer':d?d.kind:'invalid'};}
 C.story={panels:panels,generate:generate,check:check,validate:validate};
})(typeof globalThis!=='undefined'?globalThis:this);
