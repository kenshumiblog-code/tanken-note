(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{},R=C.rng,cache={};
 function simulate(m,options){
   options=options||{};var door=m.door.open,leverDir=m.lever&&m.lever.dir,balls=[],count=m.balls||1;
   for(var b=0;b<count;b++){
     var lane=m.entry,trace=[{kind:'entry',lane:lane,door:door}];
     m.rows.forEach(function(row){
       var hit=false,changed=false;
       if(row.kind==='ramp'){
         var ramp=row.parts.find(function(x){return x.lane===lane;});
         if(ramp&&!options.ignore_ramp){lane+=ramp.dir;hit=true;}
       }else if(row.kind==='lever'){
         if(lane===m.lever.lane){hit=true;lane+=leverDir;if(!options.ignore_link){door=!door;changed=true;}if(m.balls>1)leverDir=-leverDir;}
       }else if(row.kind==='door'){
         if(lane===m.door.lane){hit=true;if(!door)lane+=m.door.dir;}
       }
       trace.push({kind:row.kind,lane:lane,door:door,hit:hit,changed:changed});
     });
     balls.push({exit:lane,trace:trace});
   }
   return {exit:balls[balls.length-1].exit,trace:balls[balls.length-1].trace,balls:balls};
 }
 function dirs(lane,n){return [-1,1].filter(function(d){return lane+d>=0&&lane+d<n;});}
 function catalogue(tier){
   if(cache[tier])return cache[tier];var out=[],n=tier==='hard'?4:3;
   for(var entry=0;entry<n;entry++)for(var ramp=0;ramp<n;ramp++)for(var rd of dirs(ramp,n))for(var lever=0;lever<n;lever++)for(var ld of dirs(lever,n))for(var door=0;door<n;door++)for(var dd of dirs(door,n))for(var open of [false,true]){
     var secondRamps = tier === 'hard' ? Array.from({length:n},function(_,lane){return dirs(lane,n).map(function(dir){return {lane:lane,dir:dir};});}).flat() : [null];
     for (var secondRamp of secondRamps) {
     var m={lanes:n,entry:entry,lever:tier==='easy'?null:{lane:lever,dir:ld},door:{lane:door,dir:dd,open:open},balls:tier==='hard'?2:1,rows:[{kind:'ramp',parts:[{lane:ramp,dir:rd}]}]};
     if(tier!=='easy')m.rows.push({kind:'lever'});
     if(tier==='hard')m.rows.push({kind:'ramp',parts:[secondRamp]});
     m.rows.push({kind:'door'});
     var run=simulate(m),tr=run.trace,atDoor=tr[tr.length-2].lane===door;
     if(!atDoor || run.balls.some(function(ball){return ball.trace.some(function(step){return step.lane<0||step.lane>=n;});}))continue;
     if(tier==='normal'){
       if(!tr[2].hit||simulate(m,{ignore_link:true}).exit===run.exit)continue;
       var alternatives=[simulate(m,{ignore_link:true}).exit,simulate(m,{ignore_ramp:true}).exit,entry];
       if(Array.from({length:n},function(_,i){return i;}).some(function(i){return i!==run.exit&&alternatives.indexOf(i)<0;}))continue;
     }
     if(tier==='hard'&&run.balls[0].exit===run.exit)continue;
     out.push(m);
     // A second ramp can be present in another lane. The ball may encounter it
     // under a different prediction, so each layout must satisfy quality checks.
     if (tier === 'normal' || tier === 'easy') {
       for (var extra = 0; extra < n; extra++) {
         if (extra === ramp) continue;
         for (var extraDir of dirs(extra,n)) {
           var candidate = JSON.parse(JSON.stringify(m));
           candidate.rows[0].parts.push({lane:extra,dir:extraDir});
           var candidateRun = simulate(candidate);
           var candidateAlternatives = [simulate(candidate,{ignore_link:true}).exit,simulate(candidate,{ignore_ramp:true}).exit,entry];
           if (tier === 'easy' ? candidateRun.trace[candidateRun.trace.length-2].lane === door : candidateRun.exit === run.exit && candidateAlternatives[0] !== candidateRun.exit && !Array.from({length:n},function(_,i){return i;}).some(function(i){return i!==candidateRun.exit && candidateAlternatives.indexOf(i)<0;})) out.push(candidate);
         }
       }
     }
     }
   }
   out.forEach(function(machine){machine.rows.forEach(function(row){if(row.parts)row.parts.sort(function(a,b){return a.lane-b.lane;});});});
   var unique = Array.from(new Map(out.map(function(machine){return [JSON.stringify(machine),machine];})).values());
   cache[tier]=R.shuffle(R.mulberry32(92714),unique);return cache[tier];
 }
 function generate(args){var level=args.level||6,tier=level<=4?'easy':level>=8?'hard':'normal',rng=R.mulberry32(args.seed),options=catalogue(tier);if(!options.length)throw new Error('machine: 条件を満たすしかけがない');var m=options[((Number(args.seed)>>>0)+options.length-1)%options.length],run=simulate(m),wrong={ignore_link:simulate(m,{ignore_link:true}).exit,ignore_ramp:simulate(m,{ignore_ramp:true}).exit,straight:m.entry,first_ball:run.balls[0].exit};var distractors=[];for(var i=0;i<m.lanes;i++)if(i!==run.exit){var kind=Object.keys(wrong).find(function(k){return wrong[k]===i&&(tier==='hard'||k!=='first_ball');})||'other';distractors.push({value:i,kind:kind});}var p={type:'predict_path',no:16,seed:args.seed,level:level,tier:tier,prompt:(tier==='hard'?'2つ目の':'')+'{球|たま}はどの出口から出る？{予想|よそう}を1つ{選|えら}ぼう',params:{machine:m,trace:run.trace},answer:run.exit,options:Array.from({length:m.lanes},function(_,i){return i;}),distractors:distractors,explainVars:{exit:run.exit+1}};var v=validate(p);if(!v.ok)throw new Error('machine: '+v.reasons);return p;}
 function check(p,response){if(response==null)return {correct:false,kind:'dontknow'};var d=p.distractors.find(function(x){return x.value===response;});return {correct:response===p.answer,kind:response===p.answer?'answer':d?d.kind:'other'};}
 function validate(p){var run=simulate(p.params.machine),reasons=[];if(run.exit!==p.answer)reasons.push('exit');if(p.tier==='normal'&&(simulate(p.params.machine,{ignore_link:true}).exit===p.answer||p.distractors.some(function(d){return d.kind==='other';})))reasons.push('quality');if(p.tier==='hard'&&run.balls[0].exit===run.exit)reasons.push('first_ball');return {ok:!reasons.length,reasons:reasons};}
 C.machine={generate:generate,check:check,validate:validate,simulate:simulate};
})(typeof globalThis!=='undefined'?globalThis:this);
