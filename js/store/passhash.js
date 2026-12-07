(function(root){
  'use strict'; var C=root.Chiiku=root.Chiiku||{};
  function salt(){ var bytes=new Uint8Array(16); root.crypto.getRandomValues(bytes); var binary=''; bytes.forEach(function(b){binary+=String.fromCharCode(b);}); return btoa(binary); }
  async function hash(passphrase,s){ var text='chiiku-v9|'+s+'|'+passphrase.normalize('NFKC'); if(root.crypto&&root.crypto.subtle){var b=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)); return Array.from(new Uint8Array(b)).map(function(n){return n.toString(16).padStart(2,'0');}).join('');} return C.sha256(text); }
  function equal(a,b){if(a.length!==b.length)return false;var diff=0;for(var i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
  C.passhash={salt:salt,hash:hash,equal:equal};
})(typeof globalThis!=='undefined'?globalThis:this);
