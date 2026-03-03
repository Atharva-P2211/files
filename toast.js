// js/utils/toast.js
const Toast = (() => {
  const container = () => document.getElementById('toast-container');
  const queue = [];
  let active = 0;
  const MAX = 3;

  function show(msg, type = 'info', duration = 3000) {
    if (active >= MAX) { queue.push({ msg, type, duration }); return; }
    _create(msg, type, duration);
  }

  function _create(msg, type, duration) {
    active++;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = msg;
    container().appendChild(el);

    const remove = () => {
      el.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => {
        el.remove();
        active--;
        if (queue.length > 0) {
          const next = queue.shift();
          _create(next.msg, next.type, next.duration);
        }
      }, 280);
    };

    el.addEventListener('click', remove);
    setTimeout(remove, duration);
  }

  return {
    success: (msg, d) => show(msg, 'success', d),
    error:   (msg, d) => show(msg, 'error', d),
    info:    (msg, d) => show(msg, 'info', d),
    warning: (msg, d) => show(msg, 'warning', d),
    show
  };
})();
