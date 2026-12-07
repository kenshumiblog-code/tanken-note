(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{};
 var kinds={seat_logic:['reversed','skip_pos','skip_neg','skip_relation','violate_pos','violate_not','violate_order','violate_adjacent'],spot_change:['missed_removed','missed_added','missed_replaced','missed_flipped','missed_moved','extra'],predict_path:['ignore_link','ignore_ramp','straight','first_ball','other'],know_whom:['both_know','mio_only','not_seen']};
 var text={
  seat_logic:{kids:['じょうけんを 1まいずつ みると、ならびが きまるよ。','ならびを もういちど みてみよう。'],ten:['{条件|じょうけん}を1枚ずつ使うと、ありえる{並|なら}び方がへっていくよ。','{条件|じょうけん}をもう一度見てみよう。'],teen:['条件を順に適用して、並び方を一つに絞る。','満たしていない条件を確かめよう。']},
  spot_change:{kids:['まえと あとを おなじ ところどうしで くらべよう。','ものの かたちや むきも みてみよう。'],ten:['前と後を、同じ場所どうしで1つずつくらべると見つけやすいよ。変わったのは%count%つ。','物の有無や、{向|む}きも見てみよう。'],teen:['手順：①同じ位置どうしを左上から順に比較。②有無・種類・向きの3点を確認。③変化は%count%か所。','見落とした変化を確かめよう。']},
  predict_path:{kids:['うえから じゅんばんに たどろう。','ひとつずつ たどってみよう。'],ten:['しかけは、上から{順|じゅん}に1{段|だん}ずつたどると{予想|よそう}できるよ。','★のレバーと{扉|とびら}の動きも見てみよう。'],teen:['坂、レバー、扉の順に球の位置を追跡する。','各段で球の位置と扉の状態を確認しよう。']},
  know_whom:{kids:['ミオは まえを むいていたね。ポンは みていたよ。','だれが みていたか おもいだそう。'],ten:['%object%が落ちたとき、ミオは前を向いていたよ。だから、ミオは落ちたことを知らないんだ。ポンは%ponPlace%から、%object%を目で{追|お}っていたね。','だれが何を見ていたか、場面を思い出そう。'],teen:['手順：①%object%が落ちた場面で、ミオの視線は前方。②ポンは高所から目で追った。③ポンだけが落ちたことを知っている。','それぞれが見ていた場面を確かめよう。']}
 };
 var special={
  seat_logic:{reversed:'左右がぎゃくになっているよ。左から数えてみよう。',violate_pos:'いすの場所が決まっている人を見てみよう。',violate_not:'「ではない」のカードを{確|たし}かめよう。',violate_order:'右と左を{確|たし}かめよう。',violate_adjacent:'となりどうしか見てみよう。'},
  spot_change:{missed_removed:'なくなった物は、後の絵では見えないよ。',missed_added:'後の絵にだけある物は、ないかな。',missed_replaced:'同じ場所に、ちがう物がおいてないかな。',missed_flipped:'物の{向|む}きも見てみよう。',missed_moved:'場所が{変|か}わった物もあるよ。',extra:'前と後で同じところも見てみよう。'},
  predict_path:{ignore_link:'★のレバーに{球|たま}が当たると、★の{扉|とびら}があいたりしまったりするよ。',ignore_ramp:'いちばん上の{坂|さか}で、{球|たま}は{横|よこ}に{移|うつ}るよ。',straight:'{坂|さか}やレバーで{球|たま}は横に{移|うつ}るよ。',first_ball:'1つ目の{球|たま}が通ると、レバーの{向|む}きが{逆|ぎゃく}になるよ。',other:'1{段|だん}ずつ{指|ゆび}でたどってみよう。'},
  know_whom:{both_know:'ミオも知っていることだよ。',mio_only:'ポンは見ていないことだよ。',not_seen:'おはなしの中に出てこないことだよ。'}
 };
 var outside={rotate_match:'紙に形をかいて切りぬき、回したり裏返したりしてみよう。',seat_logic:'家族のすわる場所で、{条件|じょうけん}カードの問題を作ってみよう。',spot_change:'家の{棚|たな}の物を1つ動かして、家の人と当てっこしよう。',predict_path:'本を坂にして、ビー玉やペンがどう転がるか{試|ため}そう。',know_whom:'家の人が見ていないあいだに、机の上の物を1つ動かしてみよう。気づくかな？'};
 var hints={rotate_match:['見本の、とび出しているマスに{注目|ちゅうもく}しよう。','見本を回したら、とび出したマスはどこに行くかな。','{裏|うら}返した形に気をつけて、のこりの中から{探|さが}そう。'],seat_logic:['まず、すわる場所がすぐ決まる人がいないか{探|さが}そう。','{条件|じょうけん}を1つずつ使ってみよう。','いちばん左から{順|じゅん}に考えよう。'],spot_change:['左上から順番に、前と後をくらべよう。','上の{段|だん}と下の{段|だん}を、それぞれ見てみよう。','物がない場所や{向|む}きも見てみよう。'],predict_path:['入口から、指で{球|たま}をたどってみよう。','★のレバーと★の{扉|とびら}はつながっているよ。','レバーを通ったあと、★の{扉|とびら}の{変化|へんか}を見てみよう。'],know_whom:['木の実が落ちたとき、ミオはどこを見ていたかな。','コマ2とコマ3を見くらべよう。','ポンだけが見ていたのは、木の実のことだよ。']};
 C.explainTemplates={kinds:kinds,text:text,special:special,outside:outside,hints:hints};
})(typeof globalThis!=='undefined'?globalThis:this);
