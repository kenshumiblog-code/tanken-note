(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{};
 var items=[{no:1,title:'回して重なるのはどれ',type:'rotate_match',level:6,seed:1,fixed:'sampleA',module:'rotate',label:'空間'},{no:13,title:'すわる場所はどこ？',type:'seat_logic',level:5,seed:13,module:'seat',label:'条件'},{no:8,title:'前と後で変わったもの',type:'spot_change',level:5,seed:8,module:'spot',label:'くらべる'},{no:16,title:'しかけの出口を予想',type:'predict_path',level:6,seed:16,module:'machine',label:'予想'},{no:28,title:'ポンは見ていた',type:'know_whom',level:5,seed:28,fixed:'S3-E01',module:'story',label:'おはなし'}];
 function find(no){var item=items.find(function(x){return x.no===Number(no);});if(!item)throw new Error('問題がありません: '+no);return item;}
 function generate(no,args){var item=find(no);args=args||{};var seed=args.seed===undefined?item.seed:Number(args.seed),level=args.level===undefined?item.level:Number(args.level);return C[item.module].generate({seed:seed,level:level,fixed:args.fixed===undefined?(args.seed===undefined?item.fixed:null):args.fixed});}
 function check(problem,response){return C[find(problem.no).module].check(problem,response);}
 C.registry={items:items,find:find,generate:generate,check:check};
})(typeof globalThis!=='undefined'?globalThis:this);
