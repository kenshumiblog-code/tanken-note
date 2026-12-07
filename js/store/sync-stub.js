(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  // 将来はローカル保存を先に行い、送信待ちを保持する。
  // Firebase Authentication と Firestore を使う場合、設定は端末内に置き、
  // courses.*.stages.*.attempts は id の和集合、done は OR、ほかは updatedAt が新しい方。
  // version 1 を受けたら先に migrate する。
  function ServerSyncAdapter() { this.kind = 'server'; }
  ServerSyncAdapter.prototype.status = function () { return { configured: false }; };
  [
    'listProfiles', 'createProfile', 'signIn', 'signInRemembered', 'setRemember',
    'updateProfile', 'getSession', 'signOut', 'loadProgress', 'saveProgress',
    'exportData', 'importData'
  ].forEach(function (name) {
    ServerSyncAdapter.prototype[name] = async function () {
      var error = new Error('NOT_CONFIGURED');
      error.code = 'NOT_CONFIGURED';
      throw error;
    };
  });
  C.ServerSyncAdapter = ServerSyncAdapter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
