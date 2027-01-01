(function(root){
 'use strict';
 var C=root.Chiiku,app=document.getElementById('app'),query=new URLSearchParams(location.search),demo=query.get('demo')==='1';
 var adapter;try{adapter=demo?new C.storage.MemoryAdapter():new C.storage.LocalStorageAdapter();}catch(error){app.textContent=C.kanji.plain('保存場所を開けませんでした。ブラウザの保存設定を確認してください。',{course:'elem_low'});return;}
 var state={session:null,progress:null,current:null,returnTo:'#/home',viewReturn:'#/title',parentOpen:false,selectedIcon:'star',demo:demo,notice:'',feeling:null,stage:null,selectedCourse:'elem_mid',pickedCourse:'elem_mid',showAllTiers:false,progressCourse:null,coursesReturn:'#/stages',motion:[],titleView:null,titleBooted:false,titleConfirm:false};
 // タイトル: #/title（メニュー）と #/title/settings（アプリに1つだけの設定画面）。古い #/title/start・#/view は render で置き換える
 var TITLE=/^#\/title(\/settings)?$/;
 var lastRenderedHash = null, renderVersion=0, actionPending=false;
 var icons={compass:'✥',star:'★',leaf:'♧',moon:'☾',bird:'♢',mountain:'△'};
 var iconNames={compass:'コンパス',star:'星',leaf:'葉',moon:'月',bird:'鳥',mountain:'山'};
 var labels=['①','②','③','④','⑤'];
 function esc(s){return C.ruby.esc(String(s));}function ruby(s){return C.ruby.esc(String(s));}
 function btn(text,action,cls,extra){return '<button type="button" class="btn '+(cls||'')+'" data-action="'+action+'" '+(extra||'')+'>'+ruby(text)+'</button>';}
 function route(hash){if(location.hash===hash)render();else location.hash=hash;}
 // 古いルートの置き換え（履歴を増やさない。history が無いテスト環境では hash を書いてすぐ描く）
 function redirect(hash){if(root.history&&typeof root.history.replaceState==='function'){root.history.replaceState(root.history.state,'',hash);render();}else{location.hash=hash;render();}}
 function shell(body,bar){return '<section class="screen">'+body+'</section>'+(bar?'<nav class="bottombar">'+bar+'</nav>':'')+(demo?'<span class="demo-tag">デモ</span>':'');}
 function top(){return '<div class="topbar"><span class="brand">たんけんノート</span>'+btn('設定','view','small')+'</div>';}
 function goRest(){state.returnTo=location.hash||'#/home';route('#/rest');}
 function save(){if(!state.session||!state.progress)return Promise.resolve();return adapter.saveProgress(state.session.profileId,state.progress).then(function(){var old=document.getElementById('storage-warning');if(old)old.remove();}).catch(function(error){if(!document.getElementById('storage-warning')){var warning=document.createElement('div');warning.id='storage-warning';warning.className='storage-warning';warning.setAttribute('role','alert');warning.textContent=C.kanji.plain('保存できませんでした。空き容量やブラウザの保存設定を確認してください。',C.kanji.ctxFor(state,location.hash));document.body.appendChild(warning);}throw error;});}
 function settings(){if(!state.progress)return;var s=state.progress.settings;['calm','text','age'].forEach(function(k){document.documentElement.dataset[k]=s[k];});document.documentElement.dataset.ruby=(s.course!=='adult'||s.ruby==='on')?'on':'off';if(C.sound)C.sound.setPrefs({sfx:s.sfx,bgm:s.bgm,calm:s.calm});}
 function nextItem(){var id=C.courses.firstOpen(state.progress,state.progress.settings.course);return id?C.courses.stagesFor(state.progress.settings.course).find(function(x){return x.id===id;}):null;}
 function openStage(id){var p=C.courses.parse(id);state.stage=id;state.current=null;route(p.no===28?'#/story/1':'#/q/'+p.no);}
 function stageData(id,course){var c=state.progress.courses[course||state.progress.settings.course];return c&&c.stages[id]||{done:false,attempts:[]};}
 function meter(course){var v=C.courses.percent(state.progress,course);return '<p>やったステージ '+v.done+' / '+v.total+'（'+v.pct+'%）</p><div class="meter" role="progressbar" aria-label="やったステージ" aria-valuemin="0" aria-valuemax="'+v.total+'" aria-valuenow="'+v.done+'"><div style="width:'+v.pct+'%"></div></div>';}
 function tier(t){var x=C.courses.TIERS[t];return '<span class="tier-badge" aria-label="難しさ：'+esc(x.label.replace(/\{([^|]+)\|[^}]+\}/g,'$1'))+'">'+C.svg.tierDots(x.dots)+ruby(x.label)+'</span>';}
 function courseCards(action,selected){return '<div class="grid2 course-grid">'+C.courses.list.map(function(c){return '<button type="button" class="choice '+(selected===c.id?'selected':'')+'" data-action="'+action+'" data-value="'+c.id+'" aria-pressed="'+(selected===c.id)+'">'+C.svg.course(c.id)+'<strong>'+c.name+'</strong><small>'+c.guide+'<br>'+ruby(c.note)+'</small>'+(state.progress&&state.progress.settings.course===c.id?'<small>いまのコース</small>':'')+'</button>';}).join('')+'</div>';}
 function stageLabel(id){var p=C.courses.parse(id);return C.registry.find(p.no).title+(p.tier?'（'+C.courses.TIERS[p.tier].label+'）':'');}
 function dateKey(){return C.clock.localDate(demo&&query.get('now')?query.get('now'):null);}
 function limitReached(){return state.progress.daily.seconds>=60*(state.progress.settings.dailyLimitMin+(state.progress.daily.extraMin||0));}
 function currentQuestion(stage,force){
   var course=state.progress.settings.course;if(typeof stage==='number')stage=state.stage&&C.courses.parse(state.stage).no===stage?state.stage:C.courses.defaultStage(course,stage);state.stage=stage;
   if(state.current&&state.current.stageId===stage&&state.current.course===course&&!force)return state.current;
   var parsed=C.courses.parse(stage),no=parsed.no,item=C.registry.find(no),attempts=stageData(stage,course).attempts.length;
   var seed=attempts?C.rng.seedFor(state.session.profileId,course==='elem_mid'&&parsed.tier==='normal'?no:stage+'@'+course,attempts):item.seed;
   if(demo&&query.has('seed'))seed=Number(query.get('seed'));
   var level=demo&&query.has('level')?Number(query.get('level')):C.courses.levelFor(stage,course);
   var fixed=no===28?'S3-E01':!attempts&&parsed.tier==='normal'?item.fixed:null;
   var p=C.registry.generate(no,{seed:seed,level:level,fixed:fixed});
   state.current={no:no,stageId:stage,course:course,problem:p,seed:p.seed,level:level,tries:0,hintsShown:0,response:no===8?[]:no===13?Array(p.answer.length).fill(null):null,result:null,started:Date.now(),step:0,marked:[],selectedChip:null,previewTurns:0,previewCount:0,flipViews:0};return state.current;
 }
 async function complete(result){var cur=state.current;if(!cur||cur.result||cur.completing)return;cur.completing=true;var p=cur.problem;var item=C.storage.ensureStage(state.progress,cur.course,cur.stageId),wasDone=item.done;item.done=true;item.attempts.push({id:'a_'+Date.now()+'_'+item.attempts.length,at:new Date().toISOString(),level:cur.level,seed:cur.seed,result:result,firstTry:cur.tries===0&&result==='correct',hints:cur.hintsShown,preview:cur.previewCount||0,flipViews:cur.flipViews||0,response:cur.response,kind:result==='dontknow'?'dontknow':result==='skipped'?'skipped':C.registry.check(p,cur.response).kind,ms:Date.now()-cur.started});state.progress.updatedAt=new Date().toISOString();try{await save();}catch(error){item.attempts.pop();item.done=wasDone;cur.completing=false;throw error;}cur.result=result;cur.firstClear=!wasDone&&result==='correct';cur.completing=false;route(cur.no===28?'#/story/ask/1/result':'#/q/'+cur.no+'/result');}
 function qHeader(p){var course=state.progress.settings.course,all=C.courses.stagesFor(course),index=all.findIndex(function(x){return x.id===state.stage;}),heading=index<0?ruby('ほかの難しさ'):'ステージ '+(index+1)+' / '+all.length;return '<div class="topbar q-header"><div>'+C.courses.find(course).name+'　'+heading+(all.length<=5&&index>=0?'<div class="progress-boxes">'+all.map(function(x,i){return stageData(x.id).done?'■':i===index?'▣':'□';}).join(' ')+'</div>':'')+'</div><img src="assets/img/chara_bust.webp" width="192" height="192" alt=""></div><span class="label">'+C.registry.find(p.no).label+'</span> '+(state.stage&&C.courses.parse(state.stage).tier?tier(C.courses.parse(state.stage).tier):'');}
 function screenContext(){return {C:C,state:state,adapter:adapter,esc:esc,ruby:ruby,btn:btn,shell:shell,icons:icons,iconNames:iconNames,top:top,nextItem:nextItem,save:save,currentQuestion:currentQuestion,qHeader:qHeader,questionBody:questionBody,isReady:isReady,labels:labels,demo:demo,query:query,meter:meter,tier:tier,courseCards:courseCards,stageData:stageData,stageLabel:stageLabel};}
 function profilesView(value){return C.screens['profile'](screenContext(),'profilesView',value);}
 function newProfile(value){return C.screens['profile-new'](screenContext(),'newProfile',value);}
 function home(value){return C.screens['home'](screenContext(),'home',value);}
 function questionBody(cur,reveal){return C.questionUI[cur.no]({C:C,esc:esc,ruby:ruby,btn:btn,labels:labels},cur,reveal);}
 function isReady(cur){if(cur.no===8)return cur.response.length>0;if(cur.no===13)return cur.response.every(function(x){return x!==null;});return cur.response!==null;}
 function question(value){return C.screens['question'](screenContext(),'question',value);}
 function explainView(value){return C.screens['feedback'](screenContext(),'explainView',value);}
 function result(value){return C.screens['feedback'](screenContext(),'result',value);}
 function storyPage(value){return C.screens['story'](screenContext(),'storyPage',value);}
 function storyAsk(value){return C.screens['story'](screenContext(),'storyAsk',value);}
 function storyEnd(value){return C.screens['story'](screenContext(),'storyEnd',value);}
 function progress(value){return C.screens['progress'](screenContext(),'progress',value);}
 function rest(value){return C.screens['rest'](screenContext(),'rest',value);}
 function parent(value){return C.screens['parent'](screenContext(),'parent',value);}
 function todayEnd(value){return C.screens['today-end'](screenContext(),'todayEnd',value);}
 function title(value){return C.screens['title'](screenContext(),value);}
 // 背景（css/hud.css の html[data-bg]）: 問題・答え・おはなし＝mission、ひと休み＝rest、タイトル・設定＝none（title.css の背景）、ほか＝home
 function bgFor(hash){return TITLE.test(hash)?'none':/^#\/(q|story)\//.test(hash)?'mission':hash==='#/rest'?'rest':'home';}
 async function render(){
   var version=++renderVersion,hash=location.hash||'#/title',html;
   if(hash==='#/title/start'){redirect('#/title');return;}
   if(hash==='#/view'){redirect('#/title/settings');return;}   // 「見え方と音」は統合した設定画面へ（state.viewReturn はそのまま）
   if(!state.session&&hash!=='#/profiles'&&hash!=='#/profiles/new'&&hash!=='#/parent'&&!TITLE.test(hash)){route('#/profiles');return;}
   if(TITLE.test(hash))html=await title(hash.split('/')[2]||'menu');
   else if(hash==='#/profiles')html=await profilesView();
   else if(hash==='#/profiles/new')html=newProfile();
   else if(hash==='#/parent'&&!state.session)html=shell('<h1>おうちの人</h1><p>記録を見るには、まず名前を選んでください。</p>'+btn('もどる','profiles','block'));
   else if(hash==='#/home'){if(limitReached()&&!demo){route('#/today-end');return;}html=home();}
   else if(/^#\/q\/(1|13|8|16)$/.test(hash)){var qno=Number(hash.split('/')[2]);if(state.current&&state.current.no===qno&&state.current.result){route(hash+'/result');return;}html=question(qno);}
   else if(/^#\/q\/(1|13|8|16)\/result$/.test(hash)||hash==='#/story/ask/1/result'){if(!state.current||!state.current.result||(hash==='#/story/ask/1/result'?state.current.no!==28:Number(hash.split('/')[2])!==state.current.no)){route('#/home');return;}html=result();}
   else if(/^#\/story\/[123]$/.test(hash))html=storyPage(hash.split('/')[2]);
   else if(/^#\/story\/ask\/[12]$/.test(hash)){var ask=Number(hash.split('/')[3]);if(ask===1&&state.current&&state.current.no===28&&state.current.result){route('#/story/ask/1/result');return;}html=storyAsk(ask);}
   else if(hash==='#/story/end')html=storyEnd();
   else if(hash==='#/progress')html=progress();
   else if(hash==='#/stages')html=C.screens.stages(screenContext());
   else if(hash==='#/courses')html=C.screens.courses(screenContext());
   else if(hash==='#/rest')html=rest();
   else if(hash==='#/parent')html=parent();
   else if(hash==='#/today-end')html=todayEnd();
   else {route('#/home');return;}
   if(version!==renderVersion||hash!==(location.hash||'#/title'))return;
   if(!TITLE.test(hash)){state.titleView=null;state.titleConfirm=false;}
   var entered=hash!==lastRenderedHash;if(entered)C.motion.onEnter(hash,state);if(entered&&C.sound)C.sound.onEnter(hash,state);if(app.dataset)app.dataset.enter=entered&&C.motion.mode()==='on'?'on':'off';
   var ctx=C.kanji.ctxFor(state,hash);document.documentElement.dataset.ruby=ctx.ruby?'on':'off';document.title=C.kanji.plain('たんけんノート',ctx);document.documentElement.dataset.screen=TITLE.test(hash)?'title':'';document.documentElement.dataset.bg=bgFor(hash);document.documentElement.dataset.course=state.progress?state.progress.settings.course:'';app.innerHTML=C.kanji.page(html,ctx);if(version===renderVersion)C.motion.flush(app,state);if(C.title){if(TITLE.test(hash))C.title.mount(app,state);else C.title.stop();}
   if(hash==='#/parent'&&state.parentOpen){var people=await adapter.listProfiles(),list=document.getElementById('remembered-list');if(list)list.innerHTML=C.kanji.page(people.filter(function(p){return p.remembered;}).map(function(p){return '<div class="row">'+C.kanji.user(p.name)+btn('覚えるのをやめる','forget','small','data-value="'+esc(p.id)+'"')+'</div>';}).join(''),ctx);}
   if(demo&&query.get('anchor')){var go=function(){var anchor=document.getElementById(query.get('anchor'));if(!anchor)return;if(anchor.scrollIntoView)anchor.scrollIntoView({block:'start',behavior:'auto'});else{var offset=parseFloat(getComputedStyle(anchor).scrollMarginTop)||0;window.scrollTo(0,Math.max(0,anchor.getBoundingClientRect().top+window.scrollY-offset));}};go();if(typeof requestAnimationFrame==='function')requestAnimationFrame(function(){requestAnimationFrame(go);});}
   else if(hash !== lastRenderedHash)window.scrollTo(0,0);
   lastRenderedHash=hash;
 }
 async function signedIn(session,created){state.session=session;state.progress=await adapter.loadProgress(session.profileId);if(state.progress.daily.date!==dateKey())state.progress.daily={date:dateKey(),seconds:0,extraMin:0};if(created){var c=C.courses.find(state.selectedCourse);state.progress.settings.course=c.id;state.progress.settings.age=c.band;state.progress.settings.ruby='off';C.storage.ensureCourse(state.progress,c.id);await save();}state.stage=null;state.current=null;state.notice='';settings();route('#/home');}
 function field(id){var el=document.getElementById(id);return el?el.value:'';}
 function say(text){var el=document.querySelector('[role=status]');if(el)el.textContent=C.kanji.plain(text,C.kanji.ctxFor(state,location.hash));else state.notice=text;}
 function revealAboveDock(el){if(!el)return;var dock=app.querySelector('.decide-dock'),limit=dock?dock.getBoundingClientRect().top-8:root.innerHeight,r=el.getBoundingClientRect();if(r.bottom>limit)root.scrollBy(0,Math.max(0,Math.min(r.bottom-limit,r.top-8)));}
 function sound(key,opts){if(C.sound)C.sound.play(key,opts);}function machineSound(cur,from,to){var trace=cur.problem.params.trace;sound(trace[to].lane!==trace[from].lane?'roll':'step',{rate:Math.pow(2,[0,2,4,7,9][to%5]/12)});}
 async function runMachine(run){try{while(run.step<run.problem.params.trace.length-1){if(state.current!==run||location.hash!=='#/q/16')break;var from=run.step++;machineSound(run,from,run.step);C.motion.request(state,'machine-step',{from:from,to:run.step});await render();await C.motion.settled();await new Promise(function(resolve){setTimeout(resolve,400);});}}finally{run.animating=false;if(state.current===run&&location.hash==='#/q/16')render();}}
 async function onAction(el){var action=el.dataset.action,value=el.dataset.value,cur=state.current,p=cur&&cur.problem;
  switch(action){
   case 'profiles':state.notice='';route('#/profiles');break;
   case 'new-profile':state.notice='';state.selectedCourse='elem_mid';route('#/profiles/new');break;
   case 'toggle-pass':{var input=document.getElementById('pass');input.type=input.type==='password'?'text':'password';el.textContent=C.kanji.plain(input.type==='password'?'見る':'かくす',C.kanji.ctxFor(state,location.hash));break;}
   case 'icon':state.selectedIcon=value;document.querySelectorAll('[data-action=icon]').forEach(function(b){var chosen=b.dataset.value===value;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',chosen);b.innerHTML=C.kanji.page(C.svg.icon(b.dataset.value)+(chosen?' ✓':''),C.kanji.ctxFor(state,location.hash));});break;
   case 'signin':case 'create':{var name=field('name'),pass=field('pass'),remember=document.getElementById('remember').checked;if(!name.trim()){say('名前を入れてね。');break;}if(!pass){say('合言葉を入れてね。');break;}try{var s=action==='create'?await adapter.createProfile({name:name,passphrase:pass,icon:state.selectedIcon,remember:remember}):await adapter.signIn(name,pass,{remember:remember});await signedIn(s,action==='create');}catch(e){say(({BAD_CREDENTIALS:'名前か合言葉が、ちがうみたい。もう一度見てみよう。',NAME_TAKEN:'その名前は、もう使われているよ。ほかの名前にしてね。',INVALID_NAME:'名前は1〜12文字にしてね。',INVALID_PASSPHRASE:'合言葉は4文字以上にしてね。'})[e.code]||'保存できませんでした。');}break;}
   case 'remembered':await signedIn(await adapter.signInRemembered(value));break;
   case 'home':route('#/home');break;
   case 'stages':state.showAllTiers=false;route('#/stages');break;
   case 'open-stage':openStage(value);break;
   case 'continue':openStage(C.courses.firstOpen(state.progress,state.progress.settings.course)||C.courses.stagesFor(state.progress.settings.course)[0].id);break;
   case 'show-all-tiers':state.showAllTiers=!state.showAllTiers;render();break;
   case 'courses':state.coursesReturn=location.hash;state.pickedCourse=state.progress.settings.course;route('#/courses');break;
   case 'courses-back':route(state.coursesReturn||'#/stages');break;
   case 'course-pick':C.courses.find(value);state.pickedCourse=value;render();break;
   case 'new-course':C.courses.find(value);state.selectedCourse=value;document.querySelectorAll('[data-action=new-course]').forEach(function(b){var chosen=b.dataset.value===value;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',chosen);});break;
   case 'course-set':{var c=C.courses.find(state.pickedCourse),old=state.progress.settings.course,age=state.progress.settings.age;state.progress.settings.course=c.id;state.progress.settings.age=c.band;C.storage.ensureCourse(state.progress,c.id);try{await save();}catch(e){state.progress.settings.course=old;state.progress.settings.age=age;throw e;}state.stage=null;state.current=null;state.progressCourse=null;state.notice=c.name+'にしたよ。';settings();route('#/stages');break;}
   case 'progress-course':C.courses.find(value);state.progressCourse=value;render();break;
   case 'open-q':openStage(C.courses.defaultStage(state.progress.settings.course,Number(value)));break;
   case 'story':openStage('story.s3e01');break;
   case 'story-page':sound('page');route('#/story/'+value);break;
   case 'story-ask':sound('page');route('#/story/ask/'+value);break;
   case 'story-end':route('#/story/end');break;
   case 'feeling':sound('tap');state.feeling=C.story.generate({seed:28,level:5}).params.feelings[Number(value)];render();break;
   case 'progress':route('#/progress');break;
   case 'rest':goRest();break;
   case 'resume':route(state.returnTo||'#/home');break;
   // 設定（#/title/settings）: アプリの中から開いたら、とじると元の画面へ。タイトルから開いたらタイトルへ
   case 'view':{var from=location.hash||'#/title';state.viewReturn=TITLE.test(from)||from==='#/view'?'#/title':from;route('#/title/settings');break;}
   case 'view-back':route(state.viewReturn||'#/title');break;
   case 'title-go':await C.title.decide(el);state.titleConfirm=false;if(value==='settings'){state.viewReturn='#/title';route('#/title/settings');}else route('#/title');break;
   case 'title-continue':{var tInfo=await C.title.info(adapter,state);if(!tInfo.hasSave)break;await C.title.decide(el);if(state.session&&state.progress){route('#/home');break;}if(tInfo.remembered.length===1){await signedIn(await adapter.signInRemembered(tInfo.remembered[0].id));break;}state.notice='';route('#/profiles');break;}
   // 始める（もと「さいしょから」）＝あたらしい人を作る。保存データは消さない。セーブがあるときは、うっかり防止の確認を出す。
   case 'title-new':{var tNew=await C.title.info(adapter,state);if(tNew.hasSave){sound('tap');state.titleConfirm=true;render();break;}await C.title.decide(el);state.notice='';state.selectedCourse='elem_mid';route('#/profiles/new');break;}
   case 'title-new-go':await C.title.decide(el);state.titleConfirm=false;state.notice='';state.selectedCourse='elem_mid';route('#/profiles/new');break;
   case 'title-new-cancel':state.titleConfirm=false;state.titleFocus=true;render();break;
   case 'setting':if(!state.progress)break;state.progress.settings[el.dataset.key]=value;state.titleRefocus=el.dataset.key;settings();await save();render();break;
   case 'parent':state.notice='';state.parentOpen=demo&&query.get('screen')==='parent';route('#/parent');break;
   case 'parent-check':if(Number(field('parent-answer'))===112){state.parentOpen=true;state.notice='';render();}else say('もう一度どうぞ。');break;
   case 'signout':if(C.sound){C.sound.stopAll();C.sound.setPrefs({sfx:'off',bgm:'off'});}var dsx=document.documentElement.dataset;dsx.calm='off';dsx.text='m';dsx.age='ten';   // 名前を選ぶ前は既定の見た目（index.html と同じ）await adapter.signOut();state.session=null;state.progress=null;state.current=null;state.parentOpen=false;route('#/profiles');break;
   case 'forget':await adapter.setRemember(value,false);render();break;
   case 'limit':state.progress.settings.dailyLimitMin=Number(value);await save();render();break;
   case 'extend':state.progress.daily.extraMin+=5;await save();route('#/home');break;
   case 'today-end':route('#/today-end');break;
   case 'export':{var json=await adapter.exportData(state.session.profileId),blob=new Blob([json],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='chiiku-kiroku.json';a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);break;}
   case 'hint':sound('hint');C.motion.request(state,'hint');cur.hintsShown=Math.min(3,cur.hintsShown+1);render();break;
   case 'pick':sound('tap');cur.response=cur.response===Number(value)?null:Number(value);render();break;
   case 'words-step':sound('tap');cur.wordStep=Number(value);cur.word=null;C.motion.request(state,cur.wordStep>=C.explainWords.count(p)&&{1:'q1-overlay',13:'q13-replay'}[p.no]||'words-step');render();break;
   case 'word':sound('tap');cur.word=cur.word===value?null:value;if(cur.word)C.motion.request(state,'words-word');render();break;
   case 'motion-replay':C.motion.request(state,value);render();break;
   case 'preview-left':case 'preview-right':{var dir=action==='preview-right'?1:-1;sound(dir>0?'rotate_r':'rotate_l');cur.previewTurns=(cur.previewTurns+dir+4)%4;cur.previewCount++;C.motion.request(state,'q1-turn',{sel:'.shape-sample svg',dir:dir});render();break;}
   case 'rotate-left':sound('rotate_l');C.motion.request(state,'q1-turn',{sel:'[data-rotate-stage] svg',dir:-1});cur.turns=((cur.turns||0)+3)%4;render();break;
   case 'rotate-right':sound('rotate_r');C.motion.request(state,'q1-turn',{sel:'[data-rotate-stage] svg',dir:1});cur.turns=((cur.turns||0)+1)%4;render();break;
   case 'compare-shape':{var rotated=C.poly.rotations(p.sample)[cur.turns||0];C.motion.request(state,'notice');cur.rotateNotice=C.poly.key(rotated)===C.poly.key(p.options[Number(value)])?'重なった。':'まだ重ならないね。回してみよう。';render();break;}
   case 'spot-flip':sound('flip');cur.flipViews++;C.motion.request(state,'q8-flip');await render();revealAboveDock(app.querySelector('.desk-after'));break;
   case 'spot':{var index=Number(value),at=cur.response.indexOf(index);if(at<0){sound('tap');cur.response.push(index);}else cur.response.splice(at,1);cur.response.sort(function(a,b){return a-b;});if(at<0)C.motion.request(state,'tap',{sel:'[data-action=spot][data-value="'+index+'"] .cell-after'});render();break;}
   case 'chip':sound('tap');cur.selectedChip=Number(value);render();break;
   case 'seat':{var pos=Number(value);if(cur.selectedChip!==null){sound('sit');var old=cur.response.indexOf(cur.selectedChip),displaced=cur.response[pos];cur.response[pos]=cur.selectedChip;if(old>=0)cur.response[old]=displaced;cur.selectedChip=null;C.motion.request(state,'tap',{sel:'[data-action=seat][data-value="'+pos+'"]'});}else if(cur.response[pos]!==null){cur.response[pos]=null;}render();break;}
   case 'seat-reset':cur.response=Array(p.answer.length).fill(null);cur.selectedChip=null;render();break;
   case 'clue':{sound('tap');var ci=Number(value),ix=cur.marked.indexOf(ci);if(ix<0)cur.marked.push(ci);else cur.marked.splice(ix,1);render();break;}
   case 'submit':if(!isReady(cur))break;if(cur.no===16){cur.predicted=true;render();break;}var check=C.registry.check(p,cur.response);if(!check.correct)sound('wrong');if(check.correct)await complete('correct');else if(cur.tries++===0){var ex=C.explain.build(p,state.progress.settings.age,cur.response);cur.notice=p.no===1?(ex.retry[cur.response]&&ex.retry[cur.response].text||'もう一度見てみよう。'):(ex.retry[check.kind]||'もう一度見てみよう。');if(cur.no===1||cur.no===28)cur.response=null;if(cur.no===13&&check.detail>=0)cur.violation=check.detail;C.motion.request(state,'notice');render();}else await complete('wrong');break;
   case 'dontknow':await complete('dontknow');break;
   case 'machine-skip':cur.response=null;cur.predicted=true;cur.skipped=true;render();break;
   case 'machine-step':{var from=cur.step;cur.step=Math.min(cur.step+1,p.params.trace.length-1);if(cur.step!==from){machineSound(cur,from,cur.step);C.motion.request(state,'machine-step',{from:from,to:cur.step});}render();break;}
   case 'machine-run':if(!cur.animating){cur.animating=true;runMachine(cur);}break;
   case 'machine-result':if(!cur.skipped&&cur.response!==p.answer)sound('wrong');await complete(cur.skipped?'skipped':cur.response===p.answer?'correct':'wrong');break;
   case 'again':{var again=cur.no;state.current=null;route('#/q/'+again);break;}
   case 'next':if(cur.no===28){route('#/story/ask/2');break;}if(limitReached()){route('#/today-end');break;}var next=C.courses.nextAfter(state.progress,cur.course,cur.stageId);state.current=null;if(!next)route('#/stages');else openStage(next);break;
  }
 }
 app.addEventListener('click',function(event){var el=event.target.closest('[data-action]');if(!el||el.disabled||actionPending)return;actionPending=true;Promise.resolve().then(function(){return onAction(el);}).catch(function(error){console.error(error);say('操作を続けられませんでした。');}).finally(function(){actionPending=false;});});
 app.addEventListener('change',function(event){if(event.target.id!=='import-file'||!event.target.files.length)return;event.target.files[0].text().then(function(json){return adapter.importData(json);}).then(function(progress){state.progress=progress;settings();alert(C.kanji.plain('記録を読み込みました。',C.kanji.ctxFor(state,location.hash)));render();}).catch(function(){alert(C.kanji.plain('記録を読み込めませんでした。',C.kanji.ctxFor(state,location.hash)));});});
 C.drag.install(app,{
   turn:function(turns){if(!state.current)return;sound(turns>0?'rotate_r':'rotate_l');state.current.turns=((state.current.turns||0)+turns+8)%4;C.motion.request(state,'q1-turn',{sel:'[data-rotate-stage] svg',dir:turns});render();},
   compare:function(card){onAction(card);},
   seat:function(person,seat){if(!state.current)return;state.current.selectedChip=person;onAction(seat);}
 });
 root.addEventListener('hashchange',function(){if((location.hash||'#/title')!==lastRenderedHash)render();});
 // デモのタイトル: ?demo=1&screen=title&state=menu|settings|confirm&profile=1|0&still=1（state=start は menu と同じ）
 function titleDemoRoute(){var v=query.get('state');state.titleConfirm=v==='confirm';if(v==='settings'){state.viewReturn='#/title';return '#/title/settings';}return '#/title';}
 async function start(){
  if(demo&&query.get('still')==='1')document.documentElement.dataset.still='on';
  if(demo&&query.get('screen')==='title'&&query.get('profile')==='0'){
   // セーブなし: プロフィールもセッションも作らない
   ['calm','text'].forEach(function(k){if(query.has(k))document.documentElement.dataset[k]=query.get(k);});
   location.hash=titleDemoRoute();await render();
  }else if(demo){
   var sora=await adapter.createProfile({name:'そら',passphrase:'そらのことば',icon:'star'});
   await adapter.createProfile({name:'ゆうき',passphrase:'ゆうきのことば',icon:'compass',remember:true});
   await adapter.createProfile({name:'はな',passphrase:'はなのことば',icon:'leaf',remember:true});
   state.session=await adapter.signIn('そら','そらのことば',{remember:false});state.progress=await adapter.loadProgress(sora.profileId);
   var course=C.courses.IDS.includes(query.get('course'))?query.get('course'):'elem_mid',c=C.courses.find(course);state.progress.settings.course=course;state.progress.settings.age=c.band;C.storage.ensureCourse(state.progress,course);
   (query.get('done')||query.get('cleared')||'').split(',').filter(Boolean).forEach(function(id){try{if(/^\d+$/.test(id))id=C.courses.defaultStage(course,Number(id));C.storage.ensureStage(state.progress,course,id).done=true;}catch(e){}});
   (query.get('best')||'').split(',').filter(Boolean).forEach(function(id){try{C.storage.ensureStage(state.progress,course,id).attempts.push({result:'correct',hints:0});}catch(e){}});
   state.progress.daily={date:dateKey(),seconds:(Number(query.get('used'))||0)*60,extraMin:0};
   ['sfx','bgm'].forEach(function(k){state.progress.settings[k]=query.get(k)==='on'?'on':'off';});['calm','ruby','text','age'].forEach(function(k){if(query.has(k))state.progress.settings[k]=query.get(k);});if(state.progress.settings.ruby==='some')state.progress.settings.ruby='off';if(state.progress.settings.ruby==='all')state.progress.settings.ruby='on';settings();
   state.showAllTiers=query.get('state')==='others';state.pickedCourse=C.courses.IDS.includes(query.get('pickcourse'))?query.get('pickcourse'):course;state.selectedCourse=state.pickedCourse;state.progressCourse=C.courses.IDS.includes(query.get('progresscourse'))?query.get('progresscourse'):null;if(state.progressCourse)C.storage.ensureCourse(state.progress,state.progressCourse);
   var screen=query.get('screen')||'home',no=Number(query.get('q')||1),cur;
   if(query.has('stage')){try{state.stage=query.get('stage');no=C.courses.parse(state.stage).no;}catch(e){state.stage=null;}};
   var routes={profiles:'#/profiles','profiles-new':'#/profiles/new',home:'#/home',stages:'#/stages',courses:'#/courses',question:no===28?'#/story/ask/1':'#/q/'+no,result:no===28?'#/story/ask/1/result':'#/q/'+no+'/result',story:'#/story/'+(query.get('page')||1),'story-ask':'#/story/ask/'+(query.get('ask')||1),'story-result':'#/story/ask/1/result','story-end':'#/story/end',progress:'#/progress',rest:'#/rest',view:'#/view','parent-gate':'#/parent',parent:'#/parent','today-end':'#/today-end',title:screen==='title'?titleDemoRoute():'#/title'};
   if(['question','result','story-ask','story-result'].indexOf(screen)>=0){if(screen==='story-ask'||screen==='story-result')no=28;cur=currentQuestion(no);var pick=query.get('pick'),demoState=query.get('state')||'';
    if(pick!==null){if(no===13)cur.response=pick.split('').map(Number);else if(no===8)cur.response=pick.split(',').filter(Boolean).map(Number);else cur.response=Number(pick);}
    if(screen==='result'||screen==='story-result'){cur.result=demoState||'correct';if(pick===null)cur.response=cur.result==='correct'?cur.problem.answer:(cur.problem.distractors[0]||{}).value;}
    if(demoState==='retry'){cur.tries=1;cur.notice='もう一度、条件を見てみよう。';}
    if(query.has('preview'))cur.previewTurns=Math.max(0,Math.min(3,Number(query.get('preview'))||0));if(query.has('step'))cur.step=Math.max(0,Math.min(cur.problem.params.trace?cur.problem.params.trace.length-1:0,Number(query.get('step'))||0));
    if(query.has('words'))cur.wordStep=Number(query.get('words'))||0;if(query.has('word'))cur.word=query.get('word');
    if(demoState==='hint1')cur.hintsShown=1;if(demoState==='hint3')cur.hintsShown=3;
    if(demoState==='predicted'||demoState==='running'||demoState==='running-end'){cur.predicted=true;cur.animating=demoState==='running';if(demoState==='running-end')cur.step=cur.problem.params.trace.length-1;}
    if(screen==='story-ask'&&query.get('ask')==='2'&&pick!==null)state.feeling=cur.problem.params.feelings[Number(pick)];
   }
   if(query.has('motionplay')){var key=query.get('motionplay'),data={};if(key==='q1-turn')data={sel:'.shape-sample svg',dir:Number(query.get('dir'))||1};if(key==='machine-step'&&cur)data={from:Math.max(0,cur.step-1),to:cur.step};if(key==='tap')data={pos:Number(query.get('pos'))||0};C.motion.request(state,key,data);}
   state.parentOpen=screen==='parent';state.returnTo='#/home';location.hash=routes[screen]||'#/home';await render();
  }else{state.session=await adapter.getSession();if(state.session){state.progress=await adapter.loadProgress(state.session.profileId);if(state.progress.daily.date!==dateKey())state.progress.daily={date:dateKey(),seconds:0,extraMin:0};settings();}if(!location.hash)location.hash='#/title';await render();}
  document.addEventListener('visibilitychange',function(){if(document.hidden&&!demo)save().catch(function(){});});
  setInterval(function(){if(!state.session||!state.progress||document.hidden||demo)return;if(state.progress.daily.date!==dateKey())state.progress.daily={date:dateKey(),seconds:0,extraMin:0};state.progress.daily.seconds++;if(state.progress.daily.seconds%15===0)save().catch(function(){});},1000);
 }
 start().catch(function(error){console.error(error);app.textContent=C.kanji.plain('データを開けませんでした。ブラウザの保存設定を確認してください。',C.kanji.ctxFor(state,location.hash));});
})(typeof globalThis!=='undefined'?globalThis:this);
