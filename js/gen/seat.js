(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {}, R = C.rng;
  var names = ['ミオ', 'ソラ', 'ハル', 'ケイ', 'ナナ'];
  function permutations(items) {
    if (!items.length) return [[]];
    return items.reduce(function (all, item, i) {
      return all.concat(permutations(items.slice(0, i).concat(items.slice(i + 1))).map(function (rest) { return [item].concat(rest); }));
    }, []);
  }
  function matches(order, clue) {
    var a = order.indexOf(clue.a), b = order.indexOf(clue.b);
    switch (clue.kind) {
      case 'pos_is': return a === clue.k;
      case 'pos_not': return a !== clue.k;
      case 'at_end': return a === 0 || a === order.length - 1;
      case 'right_next': return b === a + 1;
      case 'adjacent': return Math.abs(a - b) === 1;
      case 'not_adjacent': return Math.abs(a - b) !== 1;
      case 'left_of': return a < b;
    }
    return false;
  }
  function clueText(c) {
    var a = names[c.a], b = names[c.b];
    switch (c.kind) {
      case 'pos_is': return a + 'は、左から' + (c.k + 1) + '番目にすわる';
      case 'pos_not': return a + 'は、左から' + (c.k + 1) + '番目ではない';
      case 'at_end': return a + 'は、はしにすわる';
      case 'right_next': return b + 'は、' + a + 'のすぐ右にすわる';
      case 'adjacent': return a + 'と' + b + 'は、となりどうし';
      case 'not_adjacent': return a + 'と' + b + 'は、となりではない';
      case 'left_of': return a + 'は、' + b + 'より左にすわる';
    }
  }
  function pool(n) {
    var result = [];
    for (var a = 0; a < n; a++) {
      for (var k = 0; k < n; k++) { result.push({kind:'pos_is',a:a,k:k},{kind:'pos_not',a:a,k:k}); }
      result.push({kind:'at_end',a:a});
      for (var b = 0; b < n; b++) if (a !== b) {
        result.push({kind:'right_next',a:a,b:b},{kind:'left_of',a:a,b:b});
        if (a < b) result.push({kind:'adjacent',a:a,b:b},{kind:'not_adjacent',a:a,b:b});
      }
    }
    return result;
  }
  function solve(orders, clues) { return orders.filter(function (order) { return clues.every(function (c) { return matches(order,c); }); }); }
  function category(c) { return c.kind === 'pos_is' ? 'pos' : (c.kind === 'pos_not' || c.kind === 'not_adjacent') ? 'neg' : 'relation'; }
  function createClues(answer, rng, tier) {
    var n = answer.length, all = permutations(answer), available = R.shuffle(rng, pool(n).filter(function (c) { return matches(answer,c); }));
    var target = tier === 'hard' ? 5 : n - 1;
    function search(chosen, start, candidates) {
      if (chosen.length === target) {
        var neg = chosen.filter(function(c){return category(c)==='neg';}).length;
        var pos = chosen.filter(function(c){return c.kind==='pos_is';}).length;
        var rel = chosen.filter(function(c){return ['right_next','adjacent','left_of'].indexOf(c.kind)>=0;}).length;
        if (candidates.length !== 1 || pos > 1 || neg > (tier==='hard'?2:tier==='normal'?1:0) || (tier==='hard' && (neg<1 || rel<2)) || rel<1) return null;
        if (chosen.some(function(_,i){return !solve(all,chosen.filter(function(_c,j){return i!==j;})).some(function(o){return o.join(',')!==answer.join(',') && o.join(',')!==answer.slice().reverse().join(',');});})) return null;
        return chosen;
      }
      for (var i=start; i<available.length; i++) {
        var clue=available[i], cat=category(clue);
        if (cat==='pos' && chosen.some(function(c){return c.kind==='pos_is';})) continue;
        var negCount=chosen.filter(function(c){return category(c)==='neg';}).length;
        if(cat==='neg' && negCount >= (tier==='hard'?2:tier==='normal'?1:0)) continue;
        var remaining=candidates.filter(function(o){return matches(o,clue);});
        if(remaining.length===candidates.length || (remaining.length===1 && chosen.length+1<target)) continue;
        var result=search(chosen.concat([clue]),i+1,remaining);
        if(result) return result;
      }
      return null;
    }
    return { clues:search([],0,all), orders:all };
  }
  var easyCatalogue;
  function easyCases() {
    if (easyCatalogue) return easyCatalogue;
    var orders = permutations([0,1,2]), candidates = pool(3).filter(function(c){return category(c)!=='neg';}), cases=[];
    orders.forEach(function(answer){
      var valid = candidates.filter(function(c){return matches(answer,c);});
      valid.forEach(function(first,i){valid.forEach(function(second,j){
        if(i===j || (first.kind==='pos_is'&&second.kind==='pos_is'))return;
        if(![first,second].some(function(c){return ['right_next','adjacent','left_of'].indexOf(c.kind)>=0;}))return;
        var clues=[first,second], solutions=solve(orders,clues),reverse=answer.slice().reverse().join(',');
        if(solutions.length!==1)return;
        if(clues.some(function(_,omitted){return !solve(orders,clues.filter(function(_c,k){return k!==omitted;})).some(function(o){return o.join(',')!==answer.join(',')&&o.join(',')!==reverse;});}))return;
        cases.push({answer:answer,clues:clues});
      });});
    });
    easyCatalogue=R.shuffle(R.mulberry32(68152),cases);
    return easyCatalogue;
  }
  function generate(args) {
    var level=args.level||5,tier=level<=4?'easy':level>=8?'hard':'normal', n=tier==='easy'?3:tier==='hard'?5:4;
    var rng=R.mulberry32(args.seed), answer, found, clues;
    if(tier==='easy') {
      var cases=easyCases(), chosen=cases[((Number(args.seed)>>>0)+cases.length-1)%cases.length];
      answer=chosen.answer.slice();clues=chosen.clues.slice();found={orders:permutations(answer)};
    } else {
      answer=R.shuffle(rng,Array.from({length:n},function(_,i){return i;}));
      found=createClues(answer,rng,tier);clues=found.clues && R.shuffle(rng, found.clues);
    }
    if (!clues) throw new Error('seat: 条件を作れません');
    var reversed=answer.slice().reverse(), distractors=[{value:reversed,kind:'reversed'}], seen=new Set([answer.join(','),reversed.join(',')]);
    clues.forEach(function(clue,i){
      var candidates=solve(found.orders,clues.filter(function(_,j){return i!==j;}));
      var value=candidates.find(function(o){return !seen.has(o.join(','));});
      if(value){seen.add(value.join(','));distractors.push({value:value,kind:'skip_'+category(clue),clue:i});}
    });
    var p={type:'seat_logic',no:13,seed:args.seed,level:level,tier:tier,prompt:'{条件|じょうけん}カードに合うように、'+n+'人をいすに{並|なら}べよう',params:{names:names.slice(0,n),clues:clues.map(function(c){return Object.assign({},c,{text:clueText(c)});})},answer:answer,distractors:distractors,explainVars:{order:answer.map(function(i){return names[i];}).join('、')}};
    var v=validate(p);if(!v.ok)throw new Error('seat: '+v.reasons.join(','));return p;
  }
  function check(p,response){
    if(response==null)return {correct:false,kind:'dontknow'};
    if(JSON.stringify(response)===JSON.stringify(p.answer))return {correct:true,kind:'answer'};
    if(JSON.stringify(response)===JSON.stringify(p.answer.slice().reverse()))return {correct:false,kind:'reversed'};
    var i=p.params.clues.findIndex(function(c){return !matches(response,c);}), c=p.params.clues[i];
    var kind=!c?'invalid':c.kind==='pos_is'?'violate_pos':(c.kind==='pos_not'||c.kind==='not_adjacent')?'violate_not':(c.kind==='right_next'||c.kind==='left_of')?'violate_order':'violate_adjacent';
    return {correct:false,kind:kind,detail:i};
  }
  function validate(p){var orders=permutations(p.answer),solutions=solve(orders,p.params.clues),reasons=[];if(solutions.length!==1||JSON.stringify(solutions[0])!==JSON.stringify(p.answer))reasons.push('unique');p.params.clues.forEach(function(_,i){if(solve(orders,p.params.clues.filter(function(_c,j){return i!==j;})).length<2)reasons.push('redundant');});return {ok:!reasons.length,reasons:reasons};}
  C.seat={generate:generate,check:check,validate:validate,matches:matches,permutations:permutations,clueText:clueText};
})(typeof globalThis !== 'undefined' ? globalThis : this);
