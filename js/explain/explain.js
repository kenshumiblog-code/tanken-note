/* ============================================================
   explain.js  解説テンプレート（年齢帯 × 問題の型 × まちがいの種類）
   - すべての問題に「解説」がある。文は年齢帯ごとのテンプレートから作る（生成問題でも同じ）。
       kids : ほぼひらがな・とても短い。絵と動きで見せる
       ten  : 漢字＋ふりがな。「なぜそうなるか」を1〜2文＋まちがい別ヒント   ← 今回の画面
       teen : 考え方の手順も書く
   - まちがいの種類は、図形の検算から自動で分類する:
       mirror     = 見本を裏返した形（回転なしで鏡像と一致）
       mirror_rot = 鏡像を回した形（鏡像を回すと一致）
       shifted    = 裏返しても回しても一致しない別の形
   - 通常の <script> で読み込む（file:// で動く）。node でも require できる:
       node explain.js  → このサンプルの3帯の文を出力
   ------------------------------------------------------------
   文の書き方
     {漢字|よみ}  … ふりがな（ルビ）。toHTML で <ruby> に、toPlain で漢字だけになる
     %ans% %n%   … 選択肢の番号（①〜④）
     %dir% %deg% … 正解までの回し方（右/左, 90 など）
     %from% %to% %feature% … 見本の特徴（どこの何が、回すとどこへ行くか）
     %mo%        … 「も」/「は」（直前に同じ仲間の説明があるときは「も」）
   A/explain.js と B/explain.js は同じファイル（interactive_question.html にも同じ中身を埋め込み）。
   ============================================================ */
(function (root) {
  'use strict';

  var LABELS = ['①', '②', '③', '④', '⑤', '⑥'];
  var DIRS = ['上', '右', '下', '左'];

  /* ---------- 形の計算（puzzle.js と同じ約束。座標は [列, 行]、行は下向き） ---------- */
  function normalize(cells) {
    var minX = Infinity, minY = Infinity;
    cells.forEach(function (c) { minX = Math.min(minX, c[0]); minY = Math.min(minY, c[1]); });
    return cells.map(function (c) { return [c[0] - minX, c[1] - minY]; })
      .sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
  }
  function key(cells) { return normalize(cells).map(function (c) { return c[0] + ',' + c[1]; }).join(' '); }
  function rotateCW(cells) { return normalize(cells.map(function (c) { return [-c[1], c[0]]; })); }
  function mirror(cells) { return normalize(cells.map(function (c) { return [-c[0], c[1]]; })); }
  /* base を q 回（0〜3）右に回すと target と一致する q の一覧 */
  function matchingTurns(base, target) {
    var out = [], r = normalize(base), kt = key(target), q;
    for (q = 0; q < 4; q++) { if (key(r) === kt) out.push(q); r = rotateCW(r); }
    return out;
  }

  /* ---------- まちがいの種類を自動で分類 ---------- */
  // problem = { type, sample, choices:[cells...], answerIndex, labels? }
  function classify(problem) {
    var s = problem.sample, labels = problem.labels || LABELS;
    var mir = mirror(s);
    return problem.choices.map(function (c, i) {
      var rot = matchingTurns(s, c);
      var item = { index: i, n: labels[i], turns: rot };
      if (i === problem.answerIndex) {
        if (!rot.length) throw new Error('explain: 正解 ' + labels[i] + ' が回転で見本と一致しない');
        item.kind = 'answer';
        return item;
      }
      if (rot.length) throw new Error('explain: ' + labels[i] + ' も回転で見本と一致してしまう（正解が2つ）');
      var m = matchingTurns(mir, c);
      item.kind = !m.length ? 'shifted' : (m.indexOf(0) >= 0 ? 'mirror' : 'mirror_rot');
      return item;
    });
  }

  /* 正解までの回し方（いちばん少ない回し方を使う） */
  function turnInfo(q) {
    if (q === 1) return { dir: '右', deg: 90, q: 1 };
    if (q === 3) return { dir: '左', deg: 90, q: -1 };
    if (q === 2) return { dir: '右', deg: 180, q: 2 };
    return { dir: '', deg: 0, q: 0 };
  }

  /* ---------- 形ごとのメモ（特徴の言い方）。見本の向きの key で引く ---------- */
  // 無い形（生成問題など）は、特徴を使わない「generic」の文になる
  var SHAPE_NOTES = {
    // Fペントミノ（このサンプルの見本の向き）
    '1,0 2,0 0,1 1,1 1,2': {
      feature: 'とびだし', from: '上',
      featureKids: 'うえの でっぱり',
      featureTeen: '中心のマスに3つがつながり、その1つの先にもう1マス'
    }
  };

  /* ---------- テンプレート本体 ---------- */
  // 問題の型 → 年齢帯 → 文。others / retry は まちがいの種類ごと
  var TEMPLATES = {
    rotate_match: {          // 回して同じ形を選ぶ（メンタルローテーション）
      kids: {
        style: { script: 'hiragana', ruby: false, maxSentences: 1, show: ['animation', 'picture'] },
        title: 'かいせつ',
        body: 'みほんを まわすと、%ans%と おなじに なるよ。',
        bodyGeneric: 'みほんを まわすと、%ans%と おなじに なるよ。',
        othersTitle: 'ほかの かたちは？',
        others: {
          mirror: '%n%は うらがえしの かたちだよ。',
          mirror_rot: '%n%%mo% うらがえしの かたちから できているよ。',
          shifted: '%n%は ますが ひとつ ちがう ところに あるよ。'
        },
        retry: {
          mirror: '%n%は うらがえしの かたちだよ。まわすだけで かさなるかな？',
          mirror_rot: '%n%は うらがえして まわした かたちだよ。まわすだけで かさなるかな？',
          shifted: '%n%は ますが ひとつ ちがう ところに あるよ。よく みてみよう。'
        }
      },
      ten: {
        style: { script: 'kanji+ruby', ruby: true, maxSentences: 2, breakSentences: true, show: ['animation', 'text', 'others'] },
        title: '{解説|かいせつ}',
        body: '回しても、マスのつながり方は{変|か}わらないよ。見本の『%from%の%feature%』が%to%に来るまで回すと、%ans%と同じになるんだ。',
        bodyGeneric: '回しても、マスのつながり方は{変|か}わらないよ。見本を%dir%に%deg%°回すと、%ans%と同じになるんだ。',
        othersTitle: 'ほかの形はどうして？',
        others: {
          mirror: '%n%は見本を{裏|うら}返した形だよ。回すだけでは重ならないんだ。',
          mirror_rot: '%n%%mo%{裏|うら}返しの形が元になっているよ。',
          shifted: '%n%は、マスが1つ{別|べつ}の場所にあるよ。'
        },
        // まちがえたときの声かけ（データのみ。いまの画面には出さない）
        retry: {
          mirror: '%n%は、見本をひっくり返した形だよ。ひっくり返さずに回すだけで、重なるかな？',
          mirror_rot: '%n%は、見本をひっくり返してから回した形だよ。ひっくり返さずに回すだけで、重なるかな？',
          shifted: '%n%は、マスが1つちがう場所にあるよ。見本とマスの場所を、1つずつくらべてみよう。'
        }
      },
      teen: {
        style: { script: 'kanji', ruby: false, maxSentences: 0, show: ['steps'] },
        title: '解説',
        stepsLabel: '手順：',
        steps: [
          '見本の特徴をつかむ(%featureTeen%)。',
          '回しても変わらないのは、つながり方。',
          '%others%%ans%だけが%dir%に%deg%°回すと一致する。'
        ],
        stepsGeneric: [
          '見本の特徴をつかむ(マスのつながり方)。',
          '回しても変わらないのは、つながり方。',
          '%others%%ans%だけが%dir%に%deg%°回すと一致する。'
        ],
        othersTitle: 'ほかの選択肢',
        others: {
          mirror: '%n%は左右反転(鏡像)なので、回転では重ならない。',
          mirror_rot: '%n%は鏡像を回した形。',
          shifted: '%n%はマスの配置が違う。'
        },
        retry: {
          mirror: '%n%は鏡像。回転だけでは重ならないので、裏返さずに回して確かめよう。',
          mirror_rot: '%n%は鏡像を回した形。回転だけで一致するか、もう一度確かめよう。',
          shifted: '%n%はマスの配置が違う。つながり方を見本と比べよう。'
        }
      }
    }
  };
  var KIND_ORDER = ['mirror', 'mirror_rot', 'shifted'];

  /* ---------- 文を組み立てる ---------- */
  function fill(t, v) {
    return t.replace(/%(\w+)%/g, function (m, k) {
      if (!(k in v)) throw new Error('explain: テンプレートの %' + k + '% に入れる値がない');
      return v[k];
    });
  }

  // band = 'kids' | 'ten' | 'teen'
  function build(problem, band) {
    var type = problem.type || 'rotate_match';
    var T = TEMPLATES[type] && TEMPLATES[type][band];
    if (!T) throw new Error('explain: テンプレートがない type=' + type + ' band=' + band);
    var items = classify(problem);
    var ans = items[problem.answerIndex];
    var turn = turnInfo(ans.turns.indexOf(1) >= 0 ? 1 : ans.turns.indexOf(3) >= 0 ? 3 : ans.turns[0]);
    var note = SHAPE_NOTES[key(problem.sample)] || problem.notes || null;
    var v = { ans: ans.n, dir: turn.dir, deg: turn.deg };
    if (note) {
      var fi = DIRS.indexOf(note.from);
      v.from = note.from; v.feature = note.feature;
      v.featureKids = note.featureKids || ''; v.featureTeen = note.featureTeen || '';
      v.to = DIRS[(fi + turn.q + 4) % 4];
    }

    // まちがいの選択肢: mirror → mirror_rot → shifted の順、同じ種類は番号順
    var wrong = items.filter(function (it) { return it.kind !== 'answer'; })
      .sort(function (a, b) { return KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.index - b.index; });
    var hasMirror = wrong.some(function (it) { return it.kind === 'mirror'; });
    function lineFor(set, it) {
      return fill(set[it.kind], { n: it.n, mo: (it.kind === 'mirror_rot' && hasMirror) ? 'も' : 'は' });
    }
    var others = wrong.map(function (it) { return { n: it.n, index: it.index, kind: it.kind, text: lineFor(T.others, it) }; });
    var retry = {};
    items.forEach(function (it) { if (it.kind !== 'answer') retry[it.index] = { n: it.n, kind: it.kind, text: lineFor(T.retry, it) }; });

    var out = { type: type, band: band, style: T.style, title: T.title, othersTitle: T.othersTitle,
      answer: { n: ans.n, index: ans.index, turns: turn.q, dir: turn.dir, deg: turn.deg },
      kinds: items.map(function (it) { return it.kind; }), others: others, retry: retry };
    if (T.body) out.body = fill(note ? T.body : T.bodyGeneric, v);
    if (T.steps) {
      v.others = others.map(function (o) { return o.text; }).join('');
      out.steps = (note ? T.steps : T.stepsGeneric).map(function (s) { return fill(s, v); });
      out.body = T.stepsLabel + out.steps.map(function (s, i) { return LABELS[i] + s; }).join('');
    }
    return out;
  }

  /* ---------- ルビ記法 → HTML / 文字だけ ---------- */
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toHTML(t, ruby) {
    return esc(t).replace(/\{([^|{}]+)\|([^{}]+)\}/g, function (m, k, r) {
      return ruby === false ? k : '<ruby>' + k + '<rp>（</rp><rt>' + r + '</rt><rp>）</rp></ruby>';
    });
  }
  function toPlain(t) { return t.replace(/\{([^|{}]+)\|([^{}]+)\}/g, '$1'); }

  /* ---------- ブラウザ: data-explain="title|body|others-title|others" に入れる ---------- */
  function renderInto(doc, problem, band, scope) {
    var ex = build(problem, band);
    var ruby = ex.style.ruby;
    var q = function (k) { return (scope || doc).querySelectorAll('[data-explain="' + k + '"]'); };
    Array.prototype.forEach.call(q('title'), function (el) { el.innerHTML = toHTML(ex.title, ruby); });
    // ten: 文と文のあいだで改行（1文目を1行にまとめる。入りきらなければ普通に折り返す）
    var bodyHTML = toHTML(ex.body, ruby);
    if (ex.style.breakSentences) bodyHTML = bodyHTML.replace(/。(?=.)/g, '。<br>');
    Array.prototype.forEach.call(q('body'), function (el) { el.innerHTML = bodyHTML; });
    Array.prototype.forEach.call(q('others-title'), function (el) { el.innerHTML = toHTML(ex.othersTitle, ruby); });
    Array.prototype.forEach.call(q('others'), function (el) {
      el.innerHTML = ex.others.map(function (o) { return '<li data-kind="' + o.kind + '">' + toHTML(o.text, ruby) + '</li>'; }).join('');
    });
    // 回転アニメの角度（右90°=90 / 左90°=-90 / 180°=180）
    Array.prototype.forEach.call((scope || doc).querySelectorAll('.spin'), function (el) {
      el.style.setProperty('--spin-to', (ex.answer.turns === -1 ? -90 : ex.answer.turns * 90) + 'deg');
    });
    return ex;
  }

  /* ---------- 回転アニメ（1回だけ。低刺激・動きを減らす設定では動かさない） ---------- */
  function motionOK(doc) {
    var calm = doc.documentElement.getAttribute('data-calm') === 'on';
    var reduce = false;
    try { reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduce = false; }
    return !calm && !reduce;
  }
  function playSpin(el, doc) {
    if (!el) return;
    el.classList.remove('is-playing', 'is-end');
    if (!motionOK(doc || document)) { el.classList.add('is-end'); return; }
    void el.offsetWidth; // はじめの向きにもどしてから再生
    el.classList.add('is-playing');
  }
  function endSpin(el) { if (el) { el.classList.remove('is-playing'); el.classList.add('is-end'); } }

  var api = {
    TEMPLATES: TEMPLATES, SHAPE_NOTES: SHAPE_NOTES, LABELS: LABELS,
    normalize: normalize, key: key, rotateCW: rotateCW, mirror: mirror, matchingTurns: matchingTurns,
    classify: classify, build: build, toHTML: toHTML, toPlain: toPlain,
    renderInto: renderInto, playSpin: playSpin, endSpin: endSpin, motionOK: motionOK
  };

  root.Chiiku = root.Chiiku || {};
  var originalBuild = api.build;
  api.build = function (problem, band, response) {
    var catalog = root.Chiiku.explainTemplates;
    if (problem.type === 'rotate_match') {
      var rotation = originalBuild(problem, band);
      rotation.hints = api.hints(problem, band);
      rotation.outside = api.outside(problem, band);
      return rotation;
    }
    if (!catalog || !catalog.text[problem.type] || !catalog.text[problem.type][band]) throw new Error('解説がありません');
    var data = catalog.text[problem.type][band], vars = problem.explainVars || {};
    var body = data[0].replace(/%(\w+)%/g, function (_, key) { if (!(key in vars)) throw new Error('解説の値がありません: ' + key); return vars[key]; });
    var messages = {}, others = [];
    catalog.kinds[problem.type].forEach(function (kind) {
      messages[kind] = band === 'kids' ? data[1] : (catalog.special[problem.type][kind] || data[1]);
    });
    if (band === 'teen' && problem.type === 'seat_logic') {
      var orders = root.Chiiku.seat.permutations(problem.answer);
      body = '手順：' + problem.params.clues.map(function (_clue, i) {
        var count = orders.filter(function (order) { return problem.params.clues.slice(0,i+1).every(function (c) { return root.Chiiku.seat.matches(order,c); }); }).length;
        return LABELS[i] + '条件を' + (i+1) + '枚使うと' + count + '通り。';
      }).join('');
    }
    if (band === 'teen' && problem.type === 'predict_path') {
      body = '手順：' + problem.params.trace.slice(1).map(function (step, i) {
        return LABELS[i] + ({ramp:'坂',lever:'レバー',door:'扉'}[step.kind]) + 'のあと列' + (step.lane+1) + (step.changed ? '、扉が' + (step.door?'あいた':'しまった') : '') + '。';
      }).join('') + '出口は' + (problem.answer+1) + '番。';
    }
    if (band !== 'kids' && problem.type === 'seat_logic') {
      var result = response == null ? null : root.Chiiku.seat.check(problem, response);
      var clue = result && problem.params.clues[result.detail];
      if (clue) {
        var n = result.detail + 1, name = problem.params.names[clue.a], prefix = '{条件|じょうけん}' + n + '「' + clue.text + '」';
        if(result.kind==='violate_pos') messages[result.kind]=prefix+'を、もう一度見てみよう。'+name+'のいすは、もう決まっているよ。';
        if(result.kind==='violate_not') messages[result.kind]='{条件|じょうけん}'+n+'は「〜ではない」のカードだよ。'+name+'のいすを{確|たし}かめよう。';
        if(result.kind==='violate_order') messages[result.kind]=prefix+'の、右と左を{確|たし}かめよう。';
        if(result.kind==='violate_adjacent') messages[result.kind]=prefix+'に合っているか、となりを見てみよう。';
      }
    }
    if (band !== 'kids' && problem.type === 'spot_change' && response != null) {
      var spotResult = root.Chiiku.spot.check(problem,response);
      if(spotResult.kind === 'extra') {
        var extra = spotResult.detail, item = problem.params.after[extra], column = extra % problem.params.cols + 1;
        messages.extra = (Math.floor(extra / problem.params.cols)+1) + '段目の左から' + column + '番目の' + (item ? problem.params.objects[item.object] : '場所') + 'は、前と後で同じだよ。';
      }
    }
    if (band !== 'kids' && problem.type === 'know_whom' && response != null) {
      var storyResult = root.Chiiku.story.check(problem,response), optionLabel = LABELS[response] || '';
      if(storyResult.kind === 'both_know') messages.both_know = optionLabel + 'は、ミオも知っているかな？ミオがしていたことを思い出そう。';
      if(storyResult.kind === 'mio_only') messages.mio_only = optionLabel + 'を、ポンは見ていたかな？';
      if(storyResult.kind === 'not_seen') messages.not_seen = optionLabel + 'は、おはなしの中に出てきたかな？';
    }
    (problem.distractors || []).forEach(function (d) {
      var text = messages[d.kind] || data[1];
      if (band !== 'kids' && problem.type === 'seat_logic' && d.kind === 'reversed') {
        var failed = problem.params.clues.findIndex(function(clue){return !root.Chiiku.seat.matches(d.value,clue);});
        if(failed>=0) text='左右をぎゃくにすると、{条件|じょうけん}'+(failed+1)+'「'+problem.params.clues[failed].text+'」に合わなくなるよ。';
      }
      if (band !== 'kids' && problem.type === 'seat_logic' && d.clue !== undefined) text = '{条件|じょうけん}' + (d.clue + 1) + 'がなければ、この{並|なら}びでもよくなるよ。だから、この条件も{必要|ひつよう}なんだ。';
      others.push({kind:d.kind,text:text,value:d.value});
    });
    return {title:band === 'kids' ? 'かいせつ' : '{解説|かいせつ}', body:body, steps:[], others:others, retry:messages, style:{ruby:band === 'ten'}, hints:api.hints(problem, band), outside:api.outside(problem, band)};
  };
  api.hints = function (problem, band) {
    if (band === 'kids') return ['よく みてみよう。','ひとつずつ かんがえよう。','もういちど みてみよう。'];
    var hints = root.Chiiku.explainTemplates.hints[problem.type].slice();
    if (problem.type === 'rotate_match') {
      var turn = problem.params.turns, dir = turn === 3 ? '左' : '右', degrees = turn === 2 ? 180 : 90;
      var mirror = problem.distractors.find(function (d) { return d.kind === 'mirror'; });
      hints[1] = '見本を' + dir + 'に' + degrees + '°回したら、とび出したマスはどこに行くかな。';
      if (mirror) hints[2] = LABELS[mirror.value] + 'は{裏|うら}返した形だよ。のこりの中から{探|さが}そう。';
    }
    if (problem.type === 'seat_logic') {
      var name = problem.params.names[problem.answer[0]];
      hints[2] = name + 'は左から1番目だよ。のこりを{条件|じょうけん}で決めよう。';
    }
    if (problem.type === 'spot_change') {
      var pos = problem.answer[0], cols = problem.params.cols;
      hints[1] = (Math.floor(pos / cols) === 0 ? '上' : '下') + 'の{段|だん}を、よく見てみよう。';
      hints[2] = (Math.floor(pos / cols) + 1) + '段目の左から' + (pos % cols + 1) + '番目を見てみよう。';
    }
    if (problem.type === 'predict_path' && problem.tier !== 'easy') {
      var leverStep = problem.params.trace.find(function (step) { return step.kind === 'lever'; });
      if (leverStep) hints[2] = 'レバーを通ったあと、★の{扉|とびら}は' + (leverStep.door ? 'あいている' : 'しまっている') + 'よ。';
    }
    return hints;
  };
  api.outside = function (problem, band) { return band === 'kids' ? 'おうちの ひとと ためしてみよう。' : root.Chiiku.explainTemplates.outside[problem.type]; };
  var catalogue = root.Chiiku.explainTemplates;
  if (catalogue) {
    Object.keys(catalogue.text).forEach(function (type) {
      api.TEMPLATES[type] = {};
      ['kids','ten','teen'].forEach(function (band) {
        var messages = {}, retry = {}, pair = catalogue.text[type][band];
        catalogue.kinds[type].forEach(function (kind) {
          messages[kind] = band === 'kids' ? pair[1] : (catalogue.special[type][kind] || pair[1]);
          retry[kind] = messages[kind];
        });
        api.TEMPLATES[type][band] = {title:band === 'kids'?'かいせつ':'{解説|かいせつ}',body:pair[0],others:messages,retry:retry,hints:band === 'kids' ? ['よく みてみよう。','ひとつずつ かんがえよう。','もういちど みてみよう。'] : catalogue.hints[type].slice(),outside:api.outside({type:type},band),style:{ruby:band === 'ten'}};
      });
    });
    ['kids','ten','teen'].forEach(function (band) {
      var template = api.TEMPLATES.rotate_match[band];
      template.hints = band === 'kids' ? ['よく みてみよう。','ひとつずつ かんがえよう。','もういちど みてみよう。'] : catalogue.hints.rotate_match.slice();
      template.outside = api.outside({type:'rotate_match'},band);
    });
  }
  root.Chiiku.explain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
