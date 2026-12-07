(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  function install(app, handlers) {
    var points = new Map(), pinch = null, source = null;
    function angle() {
      var p = Array.from(points.values());
      return Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x);
    }
    app.addEventListener('pointerdown', function (event) {
      var stage = event.target.closest('[data-rotate-stage]');
      var chip = event.target.closest('[data-action=chip]');
      if (!stage && !chip) return;
      points.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if (stage && points.size === 2) { pinch={angle:angle(), turns:0}; source=null; }
      else if (points.size === 1) source={stage:!!stage,person:chip?Number(chip.dataset.value):null,x:event.clientX,y:event.clientY};
    });
    document.addEventListener('pointermove',function(event){
      if(!points.has(event.pointerId))return;
      points.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(pinch && points.size===2){
        var delta=angle()-pinch.angle;
        while(delta>Math.PI)delta-=2*Math.PI;
        while(delta< -Math.PI)delta+=2*Math.PI;
        pinch.turns=Math.round(delta/(Math.PI/2));
      }
    });
    document.addEventListener('pointerup',function(event){
      if(!points.has(event.pointerId))return;
      points.delete(event.pointerId);
      if(pinch){if(points.size<2){if(pinch.turns)handlers.turn(pinch.turns);pinch=null;source=null;}return;}
      if(!source)return;
      var start=source;source=null;
      if(Math.abs(event.clientX-start.x)+Math.abs(event.clientY-start.y)<12)return;
      var target=document.elementFromPoint(event.clientX,event.clientY);
      if(start.stage){var card=target&&target.closest('[data-action=compare-shape]');if(card)handlers.compare(card);}
      else {var seat=target&&target.closest('[data-action=seat]');if(seat)handlers.seat(start.person,seat);}
    });
    document.addEventListener('pointercancel',function(event){points.delete(event.pointerId);pinch=null;source=null;});
  }
  C.drag={install:install};
})(typeof globalThis !== 'undefined' ? globalThis : this);
