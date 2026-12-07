(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  function normalize(cells) { var x = Math.min.apply(null, cells.map(function(c){return c[0];})), y = Math.min.apply(null, cells.map(function(c){return c[1];})); return cells.map(function(c){return [c[0]-x,c[1]-y];}).sort(function(a,b){return a[1]-b[1] || a[0]-b[0];}); }
  function key(cells) { return normalize(cells).map(function(c){return c.join(',');}).join(' '); }
  function rotate(cells) { return normalize(cells.map(function(c){return [-c[1],c[0]];})); }
  function mirror(cells) { return normalize(cells.map(function(c){return [-c[0],c[1]];})); }
  function rotations(cells) { var a = [normalize(cells)]; for(var i=1;i<4;i++) a.push(rotate(a[i-1])); return a; }
  function orientations(cells) { return rotations(cells).concat(rotations(mirror(cells))); }
  function sameByRotation(a,b) { var k=key(b); return rotations(a).some(function(c){return key(c)===k;}); }
  function sameWithFlip(a,b) { var k=key(b); return orientations(a).some(function(c){return key(c)===k;}); }
  function connected(cells) { if(!cells.length) return false; var all=new Set(cells.map(function(c){return c.join(',');})), seen=new Set(), todo=[cells[0]]; while(todo.length){var p=todo.pop(), k=p.join(','); if(seen.has(k)) continue; seen.add(k); [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var n=[p[0]+d[0],p[1]+d[1]]; if(all.has(n.join(','))&&!seen.has(n.join(','))) todo.push(n);});} return seen.size===all.size && all.size===cells.length; }
  function canonical(cells) { return orientations(cells).map(key).sort()[0]; }
  function enumerate(n) { var shapes=[[[0,0]]]; for(var size=1;size<n;size++){var next=new Map(); shapes.forEach(function(shape){shape.forEach(function(c){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var p=[c[0]+d[0],c[1]+d[1]]; if(shape.some(function(a){return a[0]===p[0]&&a[1]===p[1];})) return; var candidate=normalize(shape.concat([p])), k=canonical(candidate); if(!next.has(k)) next.set(k,candidate);});});}); shapes=Array.from(next.values());} return shapes; }
  var asymmetricCache = {};
  function asymmetric(n) { if (!asymmetricCache[n]) asymmetricCache[n] = enumerate(n).filter(function(s){return new Set(orientations(s).map(key)).size===8;}); return asymmetricCache[n]; }
  C.poly={normalize:normalize,key:key,rotate:rotate,rotateCW:rotate,mirror:mirror,rotations:rotations,orientations:orientations,sameByRotation:sameByRotation,sameWithFlip:sameWithFlip,isConnected:connected,enumerate:enumerate,asymmetric:asymmetric};
})(typeof globalThis !== 'undefined' ? globalThis : this);
