(function (root) {
  'use strict';
  var C = root.Chiiku = root.Chiiku || {};
  function localDate(value) {
    var date = value ? new Date(value) : new Date();
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }
  C.clock = { localDate: localDate };
})(typeof globalThis !== 'undefined' ? globalThis : this);
