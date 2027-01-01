(function(root){
 'use strict';var C=root.Chiiku=root.Chiiku||{};
 var kinds={seat_logic:['reversed','skip_pos','skip_neg','skip_relation','violate_pos','violate_not','violate_order','violate_adjacent'],spot_change:['missed_removed','missed_added','missed_replaced','missed_flipped','missed_moved','extra'],predict_path:['ignore_link','ignore_ramp','straight','first_ball','other'],know_whom:['both_know','mio_only','not_seen']};
 var text={
  seat_logic:{kids:['条件を 1枚ずつ 見ると、並びが 決まるよ。','並びを もう一度 見てみよう。'],ten:['条件を1枚ずつ使うと、ありえる並び方がへっていくよ。','条件をもう一度見てみよう。'],teen:['条件を順に適用して、並び方を一つに絞る。','満たしていない条件を確かめよう。']},
  spot_change:{kids:['前と 後を 同じ ところどうしで くらべよう。','物の 形や 向きも 見てみよう。'],ten:['前と後を、同じ場所どうしで1つずつくらべると見つけやすいよ。変わったのは%count%つ。','物の有無や、向きも見てみよう。'],teen:['手順：①同じ位置どうしを左上から順に比較。②有無・種類・向きの3点を確認。③変化は%count%か所。','見落とした変化を確かめよう。']},
  predict_path:{kids:['上から 順番に たどろう。','ひとつずつ たどってみよう。'],ten:['しかけは、上から順に1段ずつたどると予想できるよ。','★のレバーと扉の動きも見てみよう。'],teen:['坂、レバー、扉の順に球の位置を追跡する。','各段で球の位置と扉の状態を確認しよう。']},
  know_whom:{kids:['ミオは 前を 向いていたね。ポンは 見ていたよ。','だれが 見ていたか 思い出そう。'],ten:['%object%が落ちたとき、ミオは前を向いていたよ。だから、ミオは落ちたことを知らないんだ。ポンは%ponPlace%から、%object%を目で追っていたね。','だれが何を見ていたか、場面を思い出そう。'],teen:['手順：①%object%が落ちた場面で、ミオの視線は前方。②ポンは高所から目で追った。③ポンだけが落ちたことを知っている。','それぞれが見ていた場面を確かめよう。']}
 };
 var special={
  seat_logic:{reversed:'左右がぎゃくになっているよ。左から数えてみよう。',violate_pos:'いすの場所が決まっている人を見てみよう。',violate_not:'「ではない」のカードを確かめよう。',violate_order:'右と左を確かめよう。',violate_adjacent:'となりどうしか見てみよう。'},
  spot_change:{missed_removed:'なくなった物は、後の絵では見えないよ。',missed_added:'後の絵にだけある物は、ないかな。',missed_replaced:'同じ場所に、ちがう物がおいてないかな。',missed_flipped:'物の向きも見てみよう。',missed_moved:'場所が変わった物もあるよ。',extra:'前と後で同じところも見てみよう。'},
  predict_path:{ignore_link:'★のレバーに球が当たると、★の扉があいたりしまったりするよ。',ignore_ramp:'いちばん上の坂で、球は横に移るよ。',straight:'坂やレバーで球は横に移るよ。',first_ball:'1つ目の球が通ると、レバーの向きが逆になるよ。',other:'1段ずつ指でたどってみよう。'},
  know_whom:{both_know:'ミオも知っていることだよ。',mio_only:'ポンは見ていないことだよ。',not_seen:'おはなしの中に出てこないことだよ。'}
 };
 var outside={rotate_match:'紙に形をかいて切りぬき、回したり裏返したりしてみよう。',seat_logic:'紙に4人の名前をかいて、条件カードの問題を自分で作ってみよう。',spot_change:'机の上を少し見てから目をとじて、何がどこにあったか思い出してみよう。',predict_path:'本を坂にして、ビー玉やペンがどう転がるか試そう。',know_whom:'本やアニメの場面で、「この人が知らないこと」を1つ見つけてみよう。'};
 var hints={rotate_match:['見本の、とび出しているマスに注目しよう。','見本を回したら、とび出したマスはどこに行くかな。','裏返した形に気をつけて、のこりの中から探そう。'],seat_logic:['まず、すわる場所がすぐ決まる人がいないか探そう。','条件を1つずつ使ってみよう。','いちばん左から順に考えよう。'],spot_change:['左上から順番に、前と後をくらべよう。','上の段と下の段を、それぞれ見てみよう。','物がない場所や向きも見てみよう。'],predict_path:['入口から、指で球をたどってみよう。','★のレバーと★の扉はつながっているよ。','レバーを通ったあと、★の扉の変化を見てみよう。'],know_whom:['木の実が落ちたとき、ミオはどこを見ていたかな。','コマ2とコマ3を見くらべよう。','ポンだけが見ていたのは、木の実のことだよ。']};
 C.explainTemplates={kinds:kinds,text:text,special:special,outside:outside,hints:hints};
})(typeof globalThis!=='undefined'?globalThis:this);
