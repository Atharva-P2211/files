// js/utils/helpers.js
const Helpers = (() => {
  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function randomName() {
    const adj = ['Shadow','Ghost','Cyber','Dark','Hyper','Neon','Code','Null','Void','Phantom'];
    const noun = ['Wolf','Fox','Hawk','Byte','Pixel','Agent','Node','Crypt','Grid','Pulse'];
    return adj[Math.floor(Math.random()*adj.length)] + '_' + noun[Math.floor(Math.random()*noun.length)];
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function copyToClipboard(text) {
    if (navigator.clipboard) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    try { document.execCommand('copy'); ta.remove(); return Promise.resolve(true); }
    catch { ta.remove(); return Promise.resolve(false); }
  }

  function sanitize(str) {
    const el = document.createElement('div');
    el.textContent = str;
    return el.textContent;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function randomAvatars() {
    const avatars = ['🧑‍💻','👩‍💻','🕵️','🤖','👾','🦾','🥷','🎭','🦊','🐺','🦅','⚡','🔮','💀','🌀'];
    return avatars[Math.floor(Math.random() * avatars.length)];
  }

  function confetti(container) {
    const colors = ['#00ffff','#ff00ff','#39ff14','#ff9900','#ffffff','#6b2fff'];
    const shapes = ['■','▲','●','★','◆'];
    container.innerHTML = '';
    for (let i = 0; i < 80; i++) {
      const el = document.createElement('div');
      el.style.cssText = `
        position:absolute;
        left:${Math.random()*100}%;
        top:-20px;
        color:${colors[Math.floor(Math.random()*colors.length)]};
        font-size:${8+Math.random()*14}px;
        animation: confettiFall ${2+Math.random()*3}s linear ${Math.random()*2}s forwards;
      `;
      el.textContent = shapes[Math.floor(Math.random()*shapes.length)];
      container.appendChild(el);
    }
    setTimeout(() => { container.innerHTML = ''; }, 6000);
  }

  return { generateRoomCode, randomName, formatTime, copyToClipboard, sanitize, shuffle, randomAvatars, confetti };
})();
