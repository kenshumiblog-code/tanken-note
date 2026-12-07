(function(root){
  'use strict';
  var C=root.Chiiku=root.Chiiku||{}, R=C.rng;
  var objects=['コップ','本','えんぴつ','りんご','時計','はさみ','かぎ','ボール'];
  var directional=[0,2,5,6];
  function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
  function generateCandidate(args){
    var level=args.level||5,tier=level<=4?'easy':level>=8?'hard':'normal',rng=R.mulberry32(args.seed),cols=tier==='easy'?3:4,rows=tier==='hard'?3:2,total=cols*rows,number=tier==='easy'?4:tier==='hard'?9:6,count=tier==='easy'?1:tier==='hard'?3:2;
    var slots=R.shuffle(rng,Array.from({length:total},function(_,i){return i;})),before=Array(total).fill(null),after,changes=[], used=new Set();
    var types=R.shuffle(rng,objects.map(function(_,i){return i;}));
    var objectPool=number>types.length?types.slice(0,7).concat(types.slice(0,2)):types;
    for(var i=0;i<number;i++)before[slots[i]]={object:objectPool[i],direction:directional.indexOf(objectPool[i])>=0?R.int(rng,0,1):0};
    after=before.map(function(x){return x&&Object.assign({},x);});
    var kinds=tier==='easy'?['removed','added','replaced']:tier==='normal'?['removed','added','replaced','flipped']:['removed','added','replaced','flipped','moved'];
    kinds=R.shuffle(rng,kinds);
    for(var t=0;t<kinds.length&&changes.length<count;t++){
      var kind=kinds[t],occupied=[],empty=[];
      after.forEach(function(x,index){if(!used.has(index))(x?occupied:empty).push(index);});
      var inUse=new Set(before.concat(after).filter(Boolean).map(function(x){return x.object;})),unused=objects.map(function(_,i){return i;}).filter(function(x){return !inUse.has(x);});
      if(kind==='removed') occupied=occupied.filter(function(index){return !before.some(function(x,j){return x&&j!==index&&x.object===after[index].object&&Math.abs(j%cols-index%cols)+Math.abs(Math.floor(j/cols)-Math.floor(index/cols))===1;});});
      if(kind==='flipped')occupied=occupied.filter(function(index){return directional.indexOf(after[index].object)>=0;});
      if(kind==='moved')occupied=occupied.filter(function(index){return before.filter(function(x){return x&&x.object===after[index].object;}).length===1;});
      if((kind==='added'&&(!empty.length||!unused.length)) || (kind==='replaced'&&(!occupied.length||!unused.length)) || ((kind==='removed'||kind==='flipped'||kind==='moved')&&!occupied.length) || (kind==='moved'&&!empty.length))continue;
      var pos=R.pick(rng,kind==='added'?empty:occupied),old=after[pos]&&Object.assign({},after[pos]),fresh;
      if(kind==='removed')after[pos]=null;
      if(kind==='added'||kind==='replaced'){fresh={object:R.pick(rng,unused),direction:0};after[pos]=fresh;}
      if(kind==='flipped')after[pos]={object:old.object,direction:1-old.direction};
      if(kind==='moved'){var dest=R.pick(rng,empty);after[dest]=old;after[pos]=null;used.add(pos);pos=dest;}
      used.add(pos);changes.push({kind:kind,pos:pos,from:kind==='moved'?Array.from(used).find(function(j){return j!==pos&&before[j]&&same(before[j],old)&&after[j]===null;}):undefined,before:old,after:after[pos]});
    }
    if(changes.length!==count)throw new Error('spot: 変化を作れません');
    var answer=changes.map(function(c){return c.pos;}).sort(function(a,b){return a-b;}),distractors=changes.map(function(c){return {value:answer.filter(function(x){return x!==c.pos;}),kind:'missed_'+c.kind};});
    var unchanged=after.map(function(x,i){return {x:x,i:i};}).filter(function(x){return x.x&&!used.has(x.i);}).map(function(x){return x.i;});
    var adjacent=unchanged.filter(function(index){return answer.some(function(pos){return Math.abs(index%cols-pos%cols)+Math.abs(Math.floor(index/cols)-Math.floor(pos/cols))===1;});});
    if(!adjacent.length)throw new Error('spot: adjacent');
    distractors.push({value:answer.concat([R.pick(rng,adjacent)]).sort(function(a,b){return a-b;}),kind:'extra'});
    var p={type:'spot_change',no:8,seed:args.seed,level:level,tier:tier,prompt:'{変|か}わったところが'+count+'つある。後の絵でタップしよう',params:{cols:cols,rows:rows,before:before,after:after,objects:objects,changes:changes},answer:answer,distractors:distractors,explainVars:{count:count}};
    var v=validate(p);if(!v.ok)throw new Error('spot: '+v.reasons.join(','));return p;
  }
  function generate(args){
    for(var retry=0;retry<=60;retry++){
      var seed=retry===0?args.seed:R.xmur3(String(args.seed)+':'+retry)();
      try {var problem=generateCandidate({level:args.level,seed:seed});problem.seed=args.seed;problem.retries=retry;return problem;}
      catch(error){if(error.message!=='spot: adjacent'&&error.message!=='spot: 変化を作れません')throw error;}
    }
    throw new Error('spot: 60回の作り直しで作れません');
  }
  function check(p,response){if(response==null)return {correct:false,kind:'dontknow'};var arr=Array.from(new Set(response)).sort(function(a,b){return a-b;});if(same(arr,p.answer))return {correct:true,kind:'answer'};var order=['removed','flipped','replaced','added','moved'];for(var i=0;i<order.length;i++){var c=p.params.changes.find(function(x){return x.kind===order[i]&&arr.indexOf(x.pos)<0;});if(c)return {correct:false,kind:'missed_'+c.kind,detail:c.pos};}return {correct:false,kind:'extra',detail:arr.find(function(x){return p.answer.indexOf(x)<0;})};}
  function validate(p){var reasons=[],before=p.params.before,after=p.params.after,ignored=p.params.changes.filter(function(c){return c.kind==='moved';}).map(function(c){return c.from;});var diff=before.map(function(x,i){return !same(x,after[i])&&ignored.indexOf(i)<0?i:-1;}).filter(function(i){return i>=0;});if(!same(diff,p.answer))reasons.push('diff');if(new Set(p.answer).size!==p.answer.length)reasons.push('duplicate');return {ok:!reasons.length,reasons:reasons};}
  C.spot={generate:generate,check:check,validate:validate};
})(typeof globalThis!=='undefined'?globalThis:this);
