// js/app.js
const App = (() => {
  let currentScreen = 'home';

  const SCREENS = ['home', 'create', 'join', 'howtoplay', 'lobby', 'coding', 'voting', 'results'];

  function showScreen(name) {
    if (!SCREENS.includes(name)) return;

    const prev = document.getElementById(`screen-${currentScreen}`);
    const next = document.getElementById(`screen-${name}`);
    if (!next) return;

    if (prev) {
      prev.classList.remove('active');
    }

    currentScreen = name;
    next.classList.add('active');
    next.style.opacity = '0';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        next.style.opacity = '1';
        next.style.transition = 'opacity 0.3s ease';
      });
    });

    // On lobby, re-render players
    if (name === 'lobby') {
      const state = GameManager.getState();
      if (state.roomCode) {
        document.getElementById('lobby-room-code').textContent = state.roomCode;
        // Re-render players list
        _renderLobbyPlayers(state);
      }
    }
  }

  function _renderLobbyPlayers(state) {
    const grid = document.getElementById('players-grid');
    const countEl = document.getElementById('player-count');
    const startBtn = document.getElementById('start-btn');
    const hintEl = document.getElementById('lobby-hint');
    if (!grid) return;

    grid.innerHTML = '';
    state.players.forEach(p => {
      const card = document.createElement('div');
      card.className = `player-card${p.isHost ? ' is-host' : ''}`;
      card.innerHTML = `
        <span class="player-avatar">${p.avatar}</span>
        <div class="player-name">${p.name.substring(0, 12)}</div>
        ${p.isHost ? '<span class="player-tag">HOST</span>' : ''}
        <div class="player-score">${state.scores[p.id] || 0} pts</div>
      `;
      grid.appendChild(card);
    });

    countEl.textContent = `${state.players.length}/20`;
    const canStart = state.players.length >= 2;
    startBtn.disabled = !canStart;
    if (hintEl) hintEl.textContent = canStart ? 'Ready! Click START MISSION ↑' : 'Need at least 2 agents to start';
  }

  function init() {
    // Start with home
    const homeScreen = document.getElementById('screen-home');
    if (homeScreen) {
      homeScreen.classList.add('active');
      setTimeout(() => { homeScreen.style.opacity = '1'; }, 50);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (currentScreen === 'create' || currentScreen === 'join' || currentScreen === 'howtoplay') {
          showScreen('home');
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (currentScreen === 'coding' && !GameManager.getState().submitted) {
          GameManager.submitCode();
        }
      }
    });

    // Tab key in code editor
    const editor = document.getElementById('code-editor');
    if (editor) {
      editor.addEventListener('keydown', e => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = editor.selectionStart;
          const end = editor.selectionEnd;
          editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
          editor.selectionStart = editor.selectionEnd = start + 2;
        }
      });
    }

    console.log('%c CodeSPY — AI Among Coders ', 'background:#070b1a;color:#00ffff;font-size:16px;font-weight:bold;padding:8px 16px;border:1px solid #00ffff');
    console.log('%c AWS AI for Bharat Hackathon 2025 ', 'background:#0a0e27;color:#ff00ff;font-size:12px;padding:4px 12px');
  }

  return { showScreen, init };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
