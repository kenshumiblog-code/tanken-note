(function (root) {
  'use strict';
  /*
   * タイトル画面（案B「ホロマップ・ミッション」）。アプリ全体の最初の画面。
   * ルート: #/title（メニュー: 始める・続きから・設定）・#/title/settings（設定。アプリに1つだけの設定画面）
   *  - 古い #/title/start は #/title へ、古い #/view（見え方と音）は #/title/settings へ置き換える（js/app.js の render）。
   *  - 設定の「とじる」は state.viewReturn へ戻る。タイトルの「設定」から開いたら #/title、
   *    アプリの中（トップバーの「設定」＝ data-action="view"）から開いたら、開く前の画面。
   *
   * 文字の方針（漢字・ふりがな）:
   *  - 3つのボタン名「始める」「続きから」「設定」（と設定画面の見出し）は、学年別の漢字制限で仮名に落とさず、必ず漢字で出す。
   *    word() が C.kanji.html(…, {course:'adult'}) で漢字のまま変換し、<span data-nk> で C.kanji.page の再変換から外す。
   *    ふりがなは通常のルールどおり（ctx.ruby）: 子ども向けコースはいつも付ける、adult は設定のふりがな ON のとき、
   *    名前を選ぶ前（session 無し）は小さい子向けの既定＝付ける。
   *  - それ以外の本文は C.kanji.ctxFor の通常ルール（プロフィールのコース。session 無しは #/profiles と同じ elem_low＋ルビ）で
   *    app.js の C.kanji.page が変換する。
   *  - 英字（TANKEN NOTE、SELECT MISSION など）は飾りなので aria-hidden にして、読み上げは日本語だけにする。
   *  - プロフィール名はユーザーの入力なので C.kanji.user() で変換の対象外にする。
   *
   * 設定（名前を選ぶ前＝session が無いとき）:
   *  保存はプロフィールごと（state.progress.settings）なので、選ぶ前は変えられない。すべての項目を見せるが
   *  disabled＋aria-disabled にし、値は既定（低刺激 OFF・ふりがな あり・文字 ふつう・BGM/効果音 OFF）を見せ、
   *  理由の文を1つだけ出す（id="t-locked"、各項目の aria-describedby）。「コースをかえる」も同じく無効。
   *  覚えているプロフィールで自動サインインしている普通の起動では session があるので、すぐ変えられる。
   *  スイッチは既存の data-action="setting" data-key data-value（app.js → settings() → C.sound.setPrefs → save）。
   *
   * 動きの方針: 登場は1回、ループ（レーダー・ピン・SELECT MISSION のゆるい明滅）は有限回数で止める（css/title.css）。
   * 低刺激・prefers-reduced-motion・デモの motion=off / still=1 では、すべて静止（最終形をそのまま描く）。
   */
  var C = root.Chiiku; C.screens = C.screens || {};
  var AREA = { elem_low: 'FIELD', elem_mid: 'FOREST', elem_up: 'MOUNTAIN', adult: 'SUMMIT' };
  var VIEWS = ['menu', 'settings'];
  var DEFAULTS = { calm: 'off', ruby: 'on', text: 'm', bgm: 'off', sfx: 'off', course: null };
  var DECIDE_MS = 240, MOTES_MS = 60000;
  var loop = null;

  function doc() { return root.document; }
  // 動きを止めるとき（低刺激・reduced・motion=off は C.motion.mode() が見る。still=1 はデモ用の固定描画）
  function still() {
    var d = doc();
    if (d && d.documentElement && d.documentElement.dataset && d.documentElement.dataset.still === 'on') return true;
    return !C.motion || C.motion.mode() === 'off';
  }
  // 漢字のまま出す語（ふりがなは通常のルール）。冒頭のコメント参照
  function word(s, kctx) { return '<span data-nk>' + C.kanji.html(s, { course: 'adult', ruby: !!kctx.ruby }) + '</span>'; }

  // セーブの有無と、続きからの行き先を決めるための情報
  function info(adapter, state) {
    return adapter.listProfiles().then(function (list) {
      var remembered = list.filter(function (p) { return p.remembered; });
      return { profiles: list, remembered: remembered, session: state.session, hasSave: !!state.session || list.length > 0 };
    });
  }

  function seg(done, total) {
    var html = '<span class="t-seg" aria-hidden="true">';
    for (var i = 0; i < total; i++) html += '<i' + (i < done ? ' class="f"' : '') + '></i>';
    return html + '<b>' + done + '/' + total + '</b></span>';
  }

  // 「続きから」＝ SAVE DATA カード（大きめの項目）
  function slot(env, data, kctx) {
    var state = env.state, C2 = env.C, h, ttl = '<span class="t-ttl">' + word('続きから', kctx) + '</span>';
    var holo = '<span class="t-holo"><img src="assets/img/chara_bust.webp" width="192" height="192" alt=""></span>';
    if (!data.hasSave) {
      return '<button type="button" class="t-item t-slot is-off" data-action="title-continue" aria-disabled="true" aria-describedby="t-nosave">' +
        '<span class="t-hd" aria-hidden="true"><span>SAVE DATA --</span><span>NO DATA</span></span>' +
        '<span class="t-bd">' + holo + '<span>' + ttl +
        '<span class="t-meta" id="t-nosave">まだ セーブが ないよ。「' + word('始める', kctx) + '」で はじめてね。</span>' +
        '</span></span></button>';
    }
    if (state.session && state.progress) {
      var course = state.progress.settings.course, c = C2.courses.find(course), v = C2.courses.percent(state.progress, course);
      h = '<span class="t-hd" aria-hidden="true"><span>SAVE DATA 01</span><span>AREA: ' + (AREA[course] || 'FIELD') + '</span></span>' +
        '<span class="t-bd">' + holo + '<span>' + ttl +
        '<span class="t-meta">' + C2.kanji.user(state.session.name) + ' ・ ' + c.name + '</span>' +
        seg(v.done, v.total) +
        '<span class="t-sr">やったステージ ' + v.done + ' / ' + v.total + '</span>' +
        '</span></span>';
    } else {
      // まだ名前を選んでいない（覚えている人がいれば、その人。進み具合は名前を選ぶまで読めない）
      var one = data.remembered.length === 1 ? data.remembered[0] : null;
      h = '<span class="t-hd" aria-hidden="true"><span>SAVE DATA</span><span>' + data.profiles.length + ' FILE' + (data.profiles.length > 1 ? 'S' : '') + '</span></span>' +
        '<span class="t-bd">' + holo + '<span>' + ttl +
        (one ? '<span class="t-meta">' + C2.kanji.user(one.name) + '</span><span class="t-meta">このスマホで おぼえているよ</span>'
             : '<span class="t-meta">' + data.profiles.length + '人の きろくが あるよ</span><span class="t-meta">名前を えらんで つづける</span>') +
        '</span></span>';
    }
    return '<button type="button" class="t-item t-slot" data-action="title-continue">' + h + '</button>';
  }

  /* ---- 設定（1画面に全部） ---- */
  function lock(ok) { return ok ? '' : ' disabled aria-disabled="true" aria-describedby="t-locked"'; }
  // ラベルを文節ごとの塊に分ける（塊の中では折り返さない。css の .t-nw）。漢字の語は塊の途中で切らない
  function chunks(list) { return list.map(function (s) { return '<span class="t-nw">' + s + '</span>'; }).join(''); }
  function sw(key, label, value, ok, names) {
    var on = value === 'on'; names = names || ['ON', 'OFF'];
    return '<button type="button" class="t-sw" role="switch" aria-checked="' + on + '" data-action="setting" data-key="' + key + '" data-value="' + (on ? 'off' : 'on') + '"' + lock(ok) + '>' +
      '<span class="t-lb">' + label + '</span><span class="t-segsw" aria-hidden="true"><span>' + names[0] + '</span><span>' + names[1] + '</span></span></button>';
  }
  function settingsHtml(env, kctx) {
    var state = env.state, ok = !!(state.session && state.progress), s = ok ? state.progress.settings : DEFAULTS, html;
    var close = '<span class="t-id" aria-hidden="true">ESC</span>とじる';
    html = '<section class="t-view" data-v="settings" aria-labelledby="t-set-title"><div class="t-panel' + (ok ? '' : ' is-locked') + '">' +
      '<div class="t-panel-h"><h2 id="t-set-title" tabindex="-1">' + word('設定', kctx) + '</h2><span class="t-en" aria-hidden="true">SYSTEM CONFIG</span>' +
      '<button type="button" class="t-x t-close" data-action="view-back">とじる</button></div>' +
      (ok ? '' : '<p class="t-lock" id="t-locked">名前を えらぶと かえられるよ（「' + word('始める', kctx) + '」か「' + word('続きから', kctx) + '」で えらべるよ）。</p>');
    // 見え方
    // 見出しは flex なので、文字は1つの span にまとめる（ルビごとに gap が入って「見 え 方」にならないように）
    html += '<div class="t-grp"><h3><span class="t-en" aria-hidden="true">VIEW</span><span>見え方</span></h3>' + sw('calm', chunks(['目にやさしい', '（低刺激）']), s.calm, ok);
    if (!ok) html += sw('ruby', 'ふりがな', 'on', false, ['つける', 'つけない']);
    else if (s.course === 'adult') html += sw('ruby', 'ふりがな', s.ruby === 'on' ? 'on' : 'off', true, ['つける', 'つけない']);
    else html += '<div class="t-static"><span class="t-lb">ふりがな</span><span class="t-val">このコースでは、いつもつけます。</span></div>';
    html += '<div class="t-field" role="group" aria-labelledby="t-text-l"><span class="t-lb" id="t-text-l">文字の大きさ</span><span class="t-choices">' +
      [['m', 'ふつう'], ['l', '大きい'], ['xl', 'もっと大きい']].map(function (x) {
        return '<button type="button" class="t-choice" data-action="setting" data-key="text" data-value="' + x[0] + '" aria-pressed="' + (s.text === x[0]) + '"' + lock(ok) + '><span class="t-nw">' + x[1] + '</span></button>';
      }).join('') + '</span></div></div>';
    // 音
    html += '<div class="t-grp"><h3><span class="t-en" aria-hidden="true">SOUND</span><span>音</span></h3>' +
      sw('bgm', chunks(['音楽', '（BGM）']), s.bgm, ok) + sw('sfx', chunks(['効果音', '（ボタンや', '答えの音）']), s.sfx, ok) +
      '<p class="t-small">iPhoneのマナーモードでは、音が出ません。音の大きさは、本体のボタンで変えてね。</p>' +
      '<p class="t-small">目にやさしい（低刺激）をONにすると、音も小さくなります。</p></div>';
    // コース
    html += '<div class="t-grp"><h3><span class="t-en" aria-hidden="true">COURSE</span><span>コース</span></h3>' +
      '<p class="t-small">' + (ok ? 'いまは、' + env.C.courses.find(s.course).name + '。' : 'いまは、まだ きまっていないよ。') + '</p>' +
      '<button type="button" class="t-sw t-go" data-action="courses"' + lock(ok) + '><span class="t-lb">コースをかえる</span><span class="t-arw" aria-hidden="true">▸</span></button></div>';
    return html + '<button type="button" class="t-item t-ghost t-close" data-action="view-back">' + close + '</button></div></section>';
  }

  function menuHtml(env, data, kctx) {
    var state = env.state;
    return '<section class="t-view" data-v="menu" aria-label="メニュー"><p class="t-press" aria-hidden="true"><span>SELECT MISSION</span></p>' +
      '<div class="t-menu"' + (state.titleConfirm ? ' inert aria-hidden="true"' : '') + '><div class="t-cur" aria-hidden="true"></div>' +
      '<button type="button" class="t-item" data-action="title-new"><span class="t-id" aria-hidden="true">NEW</span><span class="t-lb">' + word('始める', kctx) + '</span><span class="t-st" aria-hidden="true">START ▸</span></button>' +
      slot(env, data, kctx) +
      '<button type="button" class="t-item" data-action="title-go" data-value="settings"><span class="t-id" aria-hidden="true">SYS</span><span class="t-lb">' + word('設定', kctx) + '</span><span class="t-st" aria-hidden="true">CONFIG</span></button>' +
      '</div></section>';
  }

  var MAP = '<div class="t-map" aria-hidden="true"><div class="t-base"></div><div class="t-plane"><svg viewBox="0 0 300 300" focusable="false">' +
    '<defs><radialGradient id="t-rim"><stop offset=".85" stop-color="#49F2D3" stop-opacity="0"/><stop offset="1" stop-color="#49F2D3" stop-opacity=".25"/></radialGradient>' +
    '<linearGradient id="t-sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#49F2D3" stop-opacity="0"/><stop offset="1" stop-color="#49F2D3" stop-opacity=".35"/></linearGradient>' +
    '<clipPath id="t-disc"><circle cx="150" cy="150" r="146"/></clipPath></defs>' +
    '<circle cx="150" cy="150" r="146" fill="url(#t-rim)" stroke="#49F2D3" stroke-opacity=".6" stroke-width="1.2"/>' +
    '<g class="t-grid" clip-path="url(#t-disc)">' + (function () { var s = ''; for (var i = 30; i < 300; i += 30) s += '<line x1="0" y1="' + i + '" x2="300" y2="' + i + '"/><line x1="' + i + '" y1="0" x2="' + i + '" y2="300"/>'; return s; })() + '</g>' +
    '<g class="t-ctr" clip-path="url(#t-disc)">' +
    '<path pathLength="1" d="M92 120 C110 70 190 62 214 104 C238 146 220 214 164 220 C108 226 72 170 92 120Z"/>' +
    '<path pathLength="1" d="M70 118 C92 48 206 40 238 100 C266 156 236 246 160 246 C84 248 48 182 70 118Z"/>' +
    '<path pathLength="1" d="M48 116 C76 26 222 18 260 96 C292 164 250 272 156 272 C62 274 22 196 48 116Z"/>' +
    '<path pathLength="1" d="M124 132 C132 108 172 104 182 128 C192 152 176 182 152 182 C128 182 116 156 124 132Z"/></g>' +
    '<path class="t-route" pathLength="1" d="M58 228 L104 196 L150 150 L196 120 L238 70"/>' +
    '<g class="t-wp"><circle class="done" cx="58" cy="228" r="6"/><circle cx="104" cy="196" r="5"/><circle cx="150" cy="150" r="5"/><circle cx="196" cy="120" r="5"/><circle cx="238" cy="70" r="6"/></g>' +
    '<circle class="t-ping" cx="104" cy="196" r="8"/>' +
    '<g clip-path="url(#t-disc)"><path class="t-sweep" d="M150 150 L296 150 A146 146 0 0 0 253 46 Z" fill="url(#t-sw)"/></g>' +
    '</svg></div></div>';

  function screen(env, view) {
    var state = env.state;
    if (VIEWS.indexOf(view) < 0) view = 'menu';
    if (view !== 'menu') state.titleConfirm = false;
    var kctx = C.kanji.ctxFor(state, '#/title');
    return info(env.adapter, state).then(function (data) {
      // state.titleBooted / titleView は、実際に画面へ入れたとき（mount）に更新する（描画が二重に走っても登場の動きを失わない）
      var prev = state.titleView, moved = !!prev && prev !== view, cls = ['t-screen', 'title-screen'];
      if (still()) cls.push('t-still');
      else {
        if (!state.titleBooted) cls.push('t-boot');            // 登場の動きは最初の1回だけ
        if (moved) cls.push(view === 'menu' ? 't-back' : 't-fwd');
      }
      var op = state.session ? '<div class="t-op"><img src="assets/img/chara_bust.webp" width="192" height="192" alt=""><span><small aria-hidden="true">OPERATOR</small>' + C.kanji.user(state.session.name) + '</span></div>' : '';
      var dialog = state.titleConfirm && view === 'menu' ?
        '<div class="t-dialog-wrap"><div class="t-dialog" role="alertdialog" aria-modal="true" aria-labelledby="t-confirm-text"><p class="t-dialog-h" aria-hidden="true">CONFIRM</p>' +
        '<p id="t-confirm-text">いまのセーブは そのまま のこるよ。あたらしい人として はじめる？</p>' +
        '<div class="t-dialog-row"><button type="button" class="t-btn t-btn-main" data-action="title-new-go">はじめる</button><button type="button" class="t-btn" data-action="title-new-cancel">やめる</button></div></div></div>' : '';
      return '<section class="' + cls.join(' ') + '" data-view="' + view + '"' + (moved ? ' data-moved="1"' : '') + '>' +
        '<canvas class="t-motes" aria-hidden="true"></canvas>' + MAP + '<div class="t-frame" aria-hidden="true"></div>' +
        '<div class="t-top"><p class="t-sys" aria-hidden="true"><i></i><b>ONLINE</b> · FIELD MAP<br>SECTOR 04 / ' + (state.progress ? AREA[state.progress.settings.course] || 'FIELD' : 'FIELD') + '</p>' + op + '</div>' +
        '<header class="t-hero"><p class="t-code" aria-hidden="true">// MISSION LOG · TANKEN NOTE</p><div class="t-logo"><h1 data-t="たんけんノート">たんけんノート</h1><span class="t-scan" aria-hidden="true"></span></div>' +
        '<p class="t-sub"><b aria-hidden="true">&gt;&gt;</b>ちずを よみとき、なぞに いどもう</p></header>' +
        '<nav class="t-dock">' + (view === 'settings' ? settingsHtml(env, kctx) : menuHtml(env, data, kctx)) + '</nav>' + dialog +
        '<div class="t-fx" aria-hidden="true"></div>' + (env.demo ? '<span class="demo-tag">デモ</span>' : '') + '</section>';
    });
  }

  /* ---- 画面に入れた後の動き（カーソル・キー操作・粒） ---- */
  function items(menu) { return Array.prototype.slice.call(menu.querySelectorAll('.t-item')); }
  function usable(it) { return !it.disabled && it.getAttribute('aria-disabled') !== 'true'; }
  function setActive(menu, item, snap) {
    if (!menu || !item) return;
    var cur = menu.querySelector('.t-cur');
    items(menu).forEach(function (i) { i.classList.toggle('on', i === item); });
    if (cur) {
      if (snap) cur.classList.add('snap');
      cur.style.transform = 'translateY(' + item.offsetTop + 'px)'; cur.style.height = item.offsetHeight + 'px'; cur.classList.add('ready');
      if (snap) { void cur.offsetWidth; cur.classList.remove('snap'); }
    }
    menu._on = item;
  }
  function stopMotes() { if (loop) { loop.stop = true; loop = null; } }
  function motes(section, calm) {
    stopMotes();
    var cv = section.querySelector('canvas.t-motes'), cx = cv && cv.getContext && cv.getContext('2d');
    if (!cx) return;
    var P = [], seed = 11, W = 0, H = 0;
    function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    for (var i = 0; i < 46; i++) P.push({ x: rnd(), y: rnd(), s: rnd() < .25 ? 2 : 1.2, v: 5 + rnd() * 10, ph: rnd() * 6.28, per: 4 + rnd() * 4, amb: rnd() < .15 });
    function size() { var d = Math.min(root.devicePixelRatio || 1, 2), r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
    function draw(t) {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i], y = ((p.y * H - t * p.v) % H + H) % H;
        cx.globalAlpha = calm ? .55 : .35 + .3 * (.5 + .5 * Math.sin(t * 6.283 / p.per + p.ph));
        cx.fillStyle = p.amb ? '#FFB547' : '#49F2D3'; cx.fillRect(p.x * W, y, p.s, p.s);
      }
      cx.globalAlpha = 1;
    }
    size();
    if (calm || typeof root.requestAnimationFrame !== 'function') { draw(0); return; }
    var me = loop = { stop: false }, t0 = null;
    function frame(now) {
      if (me.stop || !cv.isConnected) { if (loop === me) loop = null; return; }
      if (t0 === null) t0 = now;
      var t = (now - t0) / 1000;
      draw(t);
      if (now - t0 < MOTES_MS) root.requestAnimationFrame(frame); else if (loop === me) loop = null; // 1分で止める
    }
    root.requestAnimationFrame(frame);
  }
  function mount(app, state) {
    if (!app || !app.querySelector) return;
    var section = app.querySelector('.t-screen');
    if (!section) { stopMotes(); return; }
    var prevView = state.titleView;
    state.titleBooted = true; state.titleView = section.getAttribute('data-view');
    var calm = still(), focusNow = section.hasAttribute('data-moved') || state.titleFocus;
    var menu = section.querySelector('.t-menu');
    if (menu) {
      // 初めのカーソル: セーブがあれば「続きから」、なければ「始める」。設定から戻ったときは「設定」
      var list = items(menu).filter(usable), first = menu.querySelector('.t-slot:not([aria-disabled="true"])') || list[0];
      if (prevView === 'settings') first = menu.querySelector('[data-value="settings"]') || first;
      items(menu).forEach(function (it) {
        it.addEventListener('pointerenter', function () { if (usable(it)) setActive(menu, it); });
        it.addEventListener('focus', function () { setActive(menu, it); });
      });
      setActive(menu, first || items(menu)[0], true);
      if (focusNow && first && !state.titleConfirm) first.focus({ preventScroll: true });
    }
    if (state.titleView === 'settings') {
      // 設定を切りかえて描き直したら、押したスイッチへフォーカスを戻す。画面に入ったときは見出しへ
      var back = state.titleRefocus && section.querySelector('[data-key="' + state.titleRefocus + '"][role="switch"],[data-key="' + state.titleRefocus + '"][aria-pressed="true"]');
      if (back) back.focus({ preventScroll: true });
      else if (focusNow) { var h = section.querySelector('#t-set-title'); if (h) h.focus({ preventScroll: true }); }
    }
    state.titleFocus = false; state.titleRefocus = null;
    var dlg = section.querySelector('.t-dialog [data-action="title-new-cancel"]');
    if (dlg) dlg.focus({ preventScroll: true });
    motes(section, calm);
    if (!calm) {
      var plane = section.querySelector('.t-plane');
      section.addEventListener('pointermove', function (e) { var r = section.getBoundingClientRect(); if (plane && r.width) plane.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); });
    }
  }
  // 決定演出: 項目がふくらみ、光が走る（240ms）。そのあとで画面を切り替える。動きを止めるときは待たない。
  function decide(el) {
    if (C.sound) C.sound.play('tap');
    var calm = still(), item = el && el.closest ? el.closest('.t-item,.t-btn') : null, d = doc();
    if (calm || !item || !item.classList) return Promise.resolve();
    var menu = item.closest('.t-menu'); if (menu) setActive(menu, item);
    item.classList.remove('hit'); void item.offsetWidth; item.classList.add('hit');
    var fx = d && d.querySelector ? d.querySelector('.t-fx') : null;
    if (fx && fx.classList) { fx.classList.remove('on'); void fx.offsetWidth; fx.classList.add('on'); }
    return new Promise(function (resolve) { setTimeout(resolve, DECIDE_MS); });
  }
  function onKey(e) {
    var d = doc(), section = d && d.querySelector && d.querySelector('.t-screen');
    if (!section) return;
    // ESC: 確認ダイアログは「やめる」、設定は「とじる」
    if (e.key === 'Escape') { var cancel = section.querySelector('[data-action="title-new-cancel"]') || section.querySelector('.t-close'); if (cancel) { cancel.click(); e.preventDefault(); } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var menu = section.querySelector('.t-menu:not([inert])'); if (!menu) return;
    var list = items(menu).filter(usable); if (!list.length) return;
    var i = list.indexOf(menu._on); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
    list[i].focus(); e.preventDefault();
  }
  try { if (doc() && doc().addEventListener) doc().addEventListener('keydown', onKey); } catch (e) {}

  C.screens['title'] = function (env, view) { return screen(env, view); };
  C.title = { info: info, mount: mount, decide: decide, still: still, stop: stopMotes, word: word, VIEWS: VIEWS, DEFAULTS: DEFAULTS, DECIDE_MS: DECIDE_MS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
