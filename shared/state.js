(function(){
  const KEY = 'tiketbus_demo_state_v1';

  function loadState(){
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveState(part){
    const s = loadState();
    const next = Object.assign({}, s, part);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function clearState(){
    localStorage.removeItem(KEY);
  }

  window.loadState = loadState;
  window.saveState = saveState;
  window.clearState = clearState;
})();

