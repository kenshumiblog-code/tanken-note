(function(root){
  'use strict'; var C=root.Chiiku=root.Chiiku||{}, PREFIX='chiiku.v9.';
  function failure(code){var e=new Error(code);e.code=code;return e;}
  function read(s,k,fallback){var v=s.getItem(k);if(v===null)return fallback;try{return JSON.parse(v);}catch(e){return fallback;}}
  function MemoryStore(){this.map=new Map();} MemoryStore.prototype.getItem=function(k){return this.map.has(k)?this.map.get(k):null;}; MemoryStore.prototype.setItem=function(k,v){this.map.set(k,String(v));}; MemoryStore.prototype.removeItem=function(k){this.map.delete(k);};
  function ensureCourse(p,id){C.courses.find(id);if(!p.courses[id])p.courses[id]={stages:{},story:{'S3-E01':{page:1,done:false,feeling:null}}};var c=p.courses[id];if(!c.story)c.story={'S3-E01':{page:1,done:false,feeling:null}};return c;}
  function ensureStage(p,id,stage){C.courses.parse(stage);var c=ensureCourse(p,id);return c.stages[stage]||(c.stages[stage]={done:false,attempts:[]});}
  function blank(id){var p={version:2,profileId:id,updatedAt:new Date().toISOString(),week:1,settings:{sfx:'off',bgm:'off',calm:'off',ruby:'off',text:'m',age:'ten',dailyLimitMin:15,course:'elem_mid'},courses:{},daily:{date:'',seconds:0,extraMin:0}};C.courses.stagesFor('elem_mid').forEach(function(s){ensureStage(p,'elem_mid',s.id);});return p;}
  function migrate(p){['sfx','bgm'].forEach(function(k){p.settings[k]=p.settings[k]==='on'?'on':'off';});if(p.version===2){if(p.settings.ruby==='some')p.settings.ruby='off';return p;}if(p.version!==1)throw failure('INVALID_DATA');var v=JSON.parse(JSON.stringify(p));v.version=2;if(v.settings.ruby==='some')v.settings.ruby='off';v.settings.course='elem_mid';v.courses={elem_mid:{stages:{},story:v.story}};[1,13,8,16,28].forEach(function(n){if(v.items[n])v.courses.elem_mid.stages[C.courses.defaultStage('elem_mid',n)]=v.items[n];});delete v.items;delete v.story;return v;}
  function Adapter(local,session,kind){this.local=local;this.session=session;this.kind=kind;}
  Adapter.prototype.profiles=function(){return read(this.local,PREFIX+'profiles',{version:1,profiles:[]});};
  Adapter.prototype.writeProfiles=function(p){this.local.setItem(PREFIX+'profiles',JSON.stringify(p));};
  Adapter.prototype.listProfiles=async function(){return this.profiles().profiles.map(function(p){return {id:p.id,name:p.name,icon:p.icon,remembered:p.remembered};});};
  Adapter.prototype.start=function(p,remember){var s={profileId:p.id,startedAt:new Date().toISOString()};var target=remember?this.local:this.session,other=remember?this.session:this.local;target.setItem(PREFIX+'session',JSON.stringify(s));other.removeItem(PREFIX+'session');return {profileId:p.id,name:p.name,icon:p.icon};};
  Adapter.prototype.createProfile=async function(input){var name=String(input.name||'').normalize('NFKC').trim(), pass=String(input.passphrase||'').normalize('NFKC');if(name.length<1||name.length>12)throw failure('INVALID_NAME');if(pass.length<4||pass.length>32)throw failure('INVALID_PASSPHRASE');var ps=this.profiles();if(ps.profiles.some(function(p){return p.nameKey===name;}))throw failure('NAME_TAKEN');var salt=C.passhash.salt(), bytes=new Uint8Array(12);root.crypto.getRandomValues(bytes);var id='p_'+Array.from(bytes).map(function(x){return x.toString(16).padStart(2,'0');}).join('');var p={id:id,name:name,nameKey:name,icon:input.icon||'star',salt:salt,hash:await C.passhash.hash(pass,salt),algo:'sha256-salt-v1',remembered:!!input.remember,createdAt:new Date().toISOString()};ps.profiles.push(p);this.writeProfiles(ps);return this.start(p,p.remembered);};
  Adapter.prototype.signIn=async function(name,pass,opts){var key=String(name||'').normalize('NFKC').trim(),p=this.profiles().profiles.find(function(x){return x.nameKey===key;});if(!p||!C.passhash.equal(p.hash,await C.passhash.hash(String(pass||''),p.salt)))throw failure('BAD_CREDENTIALS');p.remembered=!!(opts&&opts.remember);var ps=this.profiles();ps.profiles=ps.profiles.map(function(x){return x.id===p.id?p:x;});this.writeProfiles(ps);return this.start(p,p.remembered);};
  Adapter.prototype.signInRemembered=async function(id){var p=this.profiles().profiles.find(function(x){return x.id===id&&x.remembered;});if(!p)throw failure('NOT_REMEMBERED');return this.start(p,true);};
  Adapter.prototype.setRemember=async function(id,value){var ps=this.profiles(),p=ps.profiles.find(function(x){return x.id===id;});if(!p)throw failure('NOT_FOUND');p.remembered=!!value;this.writeProfiles(ps);var s=await this.getSession();if(s&&s.profileId===id)this.start(p,p.remembered);};
  Adapter.prototype.updateProfile=async function(id,updates){var ps=this.profiles(),p=ps.profiles.find(function(x){return x.id===id;});if(!p)throw failure('NOT_FOUND');p.icon=updates.icon;this.writeProfiles(ps);};
  Adapter.prototype.getSession=async function(){var s=read(this.session,PREFIX+'session',null)||read(this.local,PREFIX+'session',null);if(!s)return null;var p=this.profiles().profiles.find(function(x){return x.id===s.profileId;});return p?{profileId:p.id,name:p.name,icon:p.icon}:null;};
  Adapter.prototype.signOut=async function(){this.local.removeItem(PREFIX+'session');this.session.removeItem(PREFIX+'session');};
  Adapter.prototype.authorize=async function(id){var s=await this.getSession();if(!s||s.profileId!==id)throw failure('FORBIDDEN');};
  Adapter.prototype.loadProgress=async function(id){await this.authorize(id);var k=PREFIX+'progress.'+id, p=read(this.local,k,null);if(!p){p=read(this.local,k+'.bak',null);}return p?migrate(p):blank(id);};
  Adapter.prototype.saveProgress=async function(id,p){
    await this.authorize(id);
    var k=PREFIX+'progress.'+id, old=this.local.getItem(k), data=JSON.stringify(p);
    try {
      if(old!==null)this.local.setItem(k+'.bak',old);
      this.local.setItem(k,data);
    } catch(e) {
      if(e.name!=='QuotaExceededError')throw e;
      var trimmed=JSON.parse(data), saved=false;
      this.local.removeItem(k+'.bak');
      for(var limit of [50,20]){Object.keys(trimmed.courses).forEach(function(c){Object.keys(trimmed.courses[c].stages).forEach(function(id){var stage=trimmed.courses[c].stages[id];stage.attempts=stage.attempts.slice(-limit);});});try{this.local.setItem(k,JSON.stringify(trimmed));saved=true;break;}catch(err){if(err.name!=='QuotaExceededError')throw err;}}
      if(!saved)throw e;
      if(old!==null){try{this.local.setItem(k+'.bak',old);}catch(backupError){if(backupError.name!=='QuotaExceededError')throw backupError;}}
    }
  };
  Adapter.prototype.exportData=async function(id){return JSON.stringify({version:2,progress:await this.loadProgress(id)});};
  Adapter.prototype.importData=async function(json){var data;try{data=typeof json==='string'?JSON.parse(json):json;}catch(e){throw failure('INVALID_DATA');}var session=await this.getSession();if(!session)throw failure('FORBIDDEN');var p=data&&data.progress, obj=function(x){return x&&typeof x==='object'&&!Array.isArray(x);};
    if(!obj(p)||!obj(p.settings)||!obj(p.daily))throw failure('INVALID_DATA');var s=p.settings,d=p.daily;
    if(!['on','off'].includes(s.calm)||!['some','on','off'].includes(s.ruby)||!['m','l','xl'].includes(s.text)||!['kids','ten','teen'].includes(s.age)||![10,15,20].includes(s.dailyLimitMin)||!Number.isFinite(d.seconds)||d.seconds<0||!Number.isFinite(d.extraMin)||d.extraMin<0)throw failure('INVALID_DATA');
    if(p.version===1){if(!obj(p.items)||!obj(p.story)||!obj(p.story['S3-E01'])||![1,13,8,16,28].every(function(n){var x=p.items[n];return obj(x)&&typeof x.done==='boolean'&&Array.isArray(x.attempts);}))throw failure('INVALID_DATA');p=migrate(p);}
    else if(p.version===2){if(!C.courses.IDS.includes(s.course)||!obj(p.courses)||!Object.keys(p.courses).every(function(id){var c=p.courses[id];return C.courses.IDS.includes(id)&&obj(c)&&obj(c.stages)&&(!('story' in c)||(obj(c.story)&&obj(c.story['S3-E01'])))&&Object.keys(c.stages).every(function(k){var x=c.stages[k];return C.courses.ALL_STAGE_IDS.includes(k)&&obj(x)&&typeof x.done==='boolean'&&Array.isArray(x.attempts);});}))throw failure('INVALID_DATA');p=JSON.parse(JSON.stringify(p));}else throw failure('INVALID_DATA');
    p=migrate(p);if(p.settings.ruby==='some')p.settings.ruby='off';p.profileId=session.profileId;await this.saveProgress(session.profileId,p);return p;};
  function LocalStorageAdapter(local,session){Adapter.call(this,local||root.localStorage,session||root.sessionStorage,'local');}LocalStorageAdapter.prototype=Object.create(Adapter.prototype);LocalStorageAdapter.prototype.constructor=LocalStorageAdapter;
  function MemoryAdapter(){Adapter.call(this,new MemoryStore(),new MemoryStore(),'memory');}MemoryAdapter.prototype=Object.create(Adapter.prototype);MemoryAdapter.prototype.constructor=MemoryAdapter;
  C.storage={LocalStorageAdapter:LocalStorageAdapter,MemoryAdapter:MemoryAdapter,MemoryStore:MemoryStore,blankProgress:blank,migrate:migrate,ensureCourse:ensureCourse,ensureStage:ensureStage};
})(typeof globalThis!=='undefined'?globalThis:this);
