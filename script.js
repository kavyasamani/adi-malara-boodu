/* Root script wrapper — delegates cleanly to js/main.js */
(function () {
  if (!document.querySelector('script[src*="js/main.js"]')) {
    var s = document.createElement('script');
    s.src = 'js/main.js';
    document.body.appendChild(s);
  }
})();
