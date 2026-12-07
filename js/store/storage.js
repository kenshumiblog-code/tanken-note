(function(root){
  'use strict'; var C=root.Chiiku=root.Chiiku||{}, PREFIX='chiiku.v9.';
  function failure(code){var e=new Error(code);e.code=code;return e;}
  function read(s,k,fallback){var v=s.getItem(k);if(v===null)return fallback;try{return JSON.parse(v);}catch(e){return fallback;}}
  function MemoryStore(){this.map=new Map();} MemoryStore.prototype.getItem=function(k){return this.map.has(k)?this.map.get(k):null;}; MemoryStore.prototype.setItem=function(k,v){this.map.set(k,String(v));}; MemoryStore.prototype.removeItem=function(k){this.map.delete(k);};
  function blank(id){var items={};[1,13,8,16,28].forEach(function(n){items[n]={done:false,attempts:[]};}); return {version:1,profileId:id,updatedAt:new Date().toISOString(),week:1,settings:{calm:'off',ruby:'some',text:'m',age:'ten',dailyLimitMin:15},items:items,story:{'S3-E01':{page:1,done:false,feeling:null}},daily:{date:'',seconds:0,extraMin:0}};}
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
  Adapter.prototype.loadProgress=async function(id){await this.authorize(id);var k=PREFIX+'progress.'+id, p=read(this.local,k,null);if(!p){p=read(this.local,k+'.bak',null);if(p)this.local.setItem(k,JSON.stringify(p));}return p||blank(id);};
  Adapter.prototype.saveProgress=async function(id,p){
    await this.authorize(id);
    var k=PREFIX+'progress.'+id, old=this.local.getItem(k), data=JSON.stringify(p);
    try {
      if(old!==null)this.local.setItem(k+'.bak',old);
      this.local.setItem(k,data);
    } catch(e) {
      if(e.name!=='QuotaExceededError')throw e;
      var trimmed=JSON.parse(data);
      Object.keys(trimmed.items).forEach(function(n){trimmed.items[n].attempts=trimmed.items[n].attempts.slice(-50);});
      // A stale backup can consume the space needed for the shorter record.
      this.local.removeItem(k+'.bak');
      this.local.setItem(k,JSON.stringify(trimmed));
      if(old!==null){try{this.local.setItem(k+'.bak',old);}catch(backupError){if(backupError.name!=='QuotaExceededError')throw backupError;}}
    }
  };
  Adapter.prototype.exportData=async function(id){return JSON.stringify({version:1,progress:await this.loadProgress(id)});};
  Adapter.prototype.importData=async function(json){var data=typeof json==='string'?JSON.parse(json):json,s=await this.getSession();if(!s)throw failure('FORBIDDEN');var p=data.progress;if(!p||p.version!==1||!p.items||!p.settings||!p.story||!p.story['S3-E01']||!p.daily||![1,13,8,16,28].every(function(n){var item=p.items[n];return item&&typeof item.done==='boolean'&&Array.isArray(item.attempts);})||!['on','off'].includes(p.settings.calm)||!['some','off'].includes(p.settings.ruby)||!['m','l','xl'].includes(p.settings.text)||!['kids','ten','teen'].includes(p.settings.age)||![10,15,20].includes(p.settings.dailyLimitMin)||typeof p.daily.seconds!=='number'||!Number.isFinite(p.daily.seconds)||p.daily.seconds<0||typeof p.daily.extraMin!=='number'||!Number.isFinite(p.daily.extraMin)||p.daily.extraMin<0)throw failure('INVALID_DATA');p.profileId=s.profileId;await this.saveProgress(s.profileId,p);return p;};
  function LocalStorageAdapter(local,session){Adapter.call(this,local||root.localStorage,session||root.sessionStorage,'local');}LocalStorageAdapter.prototype=Object.create(Adapter.prototype);LocalStorageAdapter.prototype.constructor=LocalStorageAdapter;
  function MemoryAdapter(){Adapter.call(this,new MemoryStore(),new MemoryStore(),'memory');}MemoryAdapter.prototype=Object.create(Adapter.prototype);MemoryAdapter.prototype.constructor=MemoryAdapter;
  C.storage={LocalStorageAdapter:LocalStorageAdapter,MemoryAdapter:MemoryAdapter,MemoryStore:MemoryStore,blankProgress:blank};
})(typeof globalThis!=='undefined'?globalThis:this);
