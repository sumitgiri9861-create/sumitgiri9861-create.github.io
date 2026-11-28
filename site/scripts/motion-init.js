(function () {
  var saved = null;
  try {
    saved = localStorage.getItem('motion');
  } catch (e) {}
  var osReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.dataset.motion = saved === 'full' || saved === 'reduce' ? saved : osReduce ? 'reduce' : 'full';
  document.documentElement.classList.add('js');
})();
