// js/gameManager.js
// Core game logic - simulates multiplayer with local state + bot players

const GameManager = (() => {
  // ===== STATE =====
  let state = {
    roomCode: null,
    playerName: null,
    playerId: null,
    players: [],         // {id, name, avatar, score, isHost, isBot}
    challenge: null,
    submissions: [],     // {id, playerId, code, isAI}
    votes: {},           // {playerId: submissionId}
    scores: {},          // {playerId: score}
    phase: 'home',
    timerSeconds: 180,
    timerInterval: null,
    mySubmission: null,
    myVote: null,
    submitted: false,
    voted: false,
    round: 1
  };

  const BOT_NAMES = ['ByteBot','NullPtr','PixelAI','VoidCore','CipherX','DataDriven'];
  const HUMAN_BOT_CODE_SNIPPETS = [
    `# my approach lol
def solve(n):
    res = []
    for i in range(1,n+1):
        if i%3==0 and i%5==0:
            res.append("FizzBuzz")
        elif i%3==0: res.append("Fizz")
        elif i%5==0: res.append("Buzz")
        else: res.append(str(i))
    print(' '.join(res))
solve(15)`,
    `# tried my best here
def check_pal(s):
    s = s.lower().replace(' ','')
    return s == s[::-1]`,
    `# two pointers approach
def two_sum(nums, target):
    d = {}
    for i,x in enumerate(nums):
        if target-x in d:
            return [d[target-x], i]
        d[x]=i`,
    `def fib(n):
    a,b=0,1
    for _ in range(n): a,b=b,a+b
    return a`,
    `def max_sub(arr):
    best=cur=arr[0]
    for x in arr[1:]:
        cur=max(x,cur+x)
        best=max(best,cur)
    return best`,
    `def bin_search(arr, t):
    l,r=0,len(arr)-1
    while l<=r:
        m=(l+r)//2
        if arr[m]==t: return m
        elif arr[m]<t: l=m+1
        else: r=m-1
    return -1`
  ];

  // ===== PUBLIC API =====
  function createRoom() {
    const nameInput = document.getElementById('create-name');
    const name = (nameInput.value.trim() || Helpers.randomName()).substring(0, 20);

    state.roomCode = Helpers.generateRoomCode();
    state.playerName = name;
    state.playerId = 'player_' + Date.now();
    state.players = [{
      id: state.playerId,
      name,
      avatar: Helpers.randomAvatars(),
      score: 0,
      isHost: true,
      isBot: false
    }];
    state.scores[state.playerId] = 0;

    document.getElementById('room-code-text').textContent = state.roomCode;
    document.getElementById('room-code-display').classList.remove('hidden');
    document.getElementById('lobby-room-code').textContent = state.roomCode;

    // Simulate bots joining after 2s
    setTimeout(() => _addBotPlayers(2 + Math.floor(Math.random() * 3)), 2000);

    Toast.success('Room created! Share your code.', 4000);
  }

  function joinRoom() {
    const nameInput = document.getElementById('join-name');
    const codeInput = document.getElementById('join-code');
    const errorEl = document.getElementById('join-error');

    const name = (nameInput.value.trim() || Helpers.randomName()).substring(0, 20);
    const code = codeInput.value.trim().toUpperCase();

    errorEl.classList.add('hidden');

    if (code.length !== 6) {
      errorEl.textContent = 'Room code must be 6 characters!';
      errorEl.classList.remove('hidden');
      return;
    }

    // Simulate join (in real app, would emit socket event)
    state.roomCode = code;
    state.playerName = name;
    state.playerId = 'player_' + Date.now();
    state.players = [{
      id: state.playerId,
      name,
      avatar: Helpers.randomAvatars(),
      score: 0,
      isHost: false,
      isBot: false
    }];
    state.scores[state.playerId] = 0;

    // Simulate host + existing players
    _addBotPlayers(2 + Math.floor(Math.random() * 3), true);

    document.getElementById('lobby-room-code').textContent = state.roomCode;
    App.showScreen('lobby');
    Toast.info(`Joined room ${code}`, 3000);
  }

  function copyRoomCode() {
    if (!state.roomCode) return;
    Helpers.copyToClipboard(state.roomCode).then(ok => {
      if (ok) Toast.success('Code copied!');
      else Toast.error('Copy failed');
    });
  }

  function leaveGame() {
    if (!confirm('Leave the mission?')) return;
    _resetState();
    App.showScreen('home');
    Toast.info('You left the game');
  }

  function startGame() {
    if (state.players.length < 2) {
      Toast.warning('Need at least 2 agents!');
      return;
    }
    state.challenge = getRandomChallenge();
    state.submissions = [];
    state.votes = {};
    state.mySubmission = null;
    state.myVote = null;
    state.submitted = false;
    state.voted = false;
    state.phase = 'coding';
    _startCodingPhase();
  }

  function onCodeChange() {
    const editor = document.getElementById('code-editor');
    const btn = document.getElementById('submit-code-btn');
    btn.disabled = editor.value.trim().length === 0;
    document.getElementById('code-status').textContent = 'typing...';
  }

  function submitCode() {
    const editor = document.getElementById('code-editor');
    const code = editor.value.trim();
    if (!code) return;
    if (state.submitted) return;
    if (!confirm('Submit your solution?')) return;

    state.submitted = true;
    state.mySubmission = { id: 'sub_' + state.playerId, playerId: state.playerId, code, isAI: false };
    state.submissions.push(state.mySubmission);

    document.getElementById('submit-code-btn').classList.add('hidden');
    document.getElementById('submitted-msg').classList.remove('hidden');
    document.getElementById('code-status').textContent = 'submitted ✓';

    const total = state.players.filter(p => !p.isBot).length + state.players.filter(p => p.isBot).length;
    _updateSubmitCount();
    Toast.success('Code submitted!');

    // Trigger bots to submit after a delay
    _botSubmitCode();
  }

  function castVote(submissionId) {
    if (state.voted) return;
    state.voted = true;
    state.myVote = submissionId;
    state.votes[state.playerId] = submissionId;

    // Highlight voted card
    document.querySelectorAll('.submission-card').forEach(c => {
      c.classList.add('voting-done');
      if (c.dataset.sid === submissionId) c.classList.add('voted-this');
    });
    document.querySelectorAll('.vote-btn').forEach(b => b.disabled = true);

    Toast.info('Vote cast!');
    _updateVoteCount();

    // Bots vote after short delay
    setTimeout(_botVote, 1200 + Math.random() * 2000);
  }

  function playAgain() {
    state.submissions = [];
    state.votes = {};
    state.mySubmission = null;
    state.myVote = null;
    state.submitted = false;
    state.voted = false;
    state.round++;
    App.showScreen('lobby');
    _renderLobby();
    Toast.info(`Round ${state.round} — get ready!`);
  }

  // ===== PRIVATE METHODS =====

  function _addBotPlayers(count, showJoinToast = false) {
    const available = Helpers.shuffle([...BOT_NAMES]);
    for (let i = 0; i < Math.min(count, available.length); i++) {
      const bot = {
        id: 'bot_' + i + '_' + Date.now(),
        name: available[i],
        avatar: Helpers.randomAvatars(),
        score: 0,
        isHost: false,
        isBot: true
      };
      state.players.push(bot);
      state.scores[bot.id] = 0;
      if (showJoinToast) setTimeout(() => Toast.info(`${bot.name} joined!`), i * 600);
    }
    _renderLobby();
  }

  function _renderLobby() {
    const grid = document.getElementById('players-grid');
    const countEl = document.getElementById('player-count');
    const startBtn = document.getElementById('start-btn');
    const hintEl = document.getElementById('lobby-hint');

    grid.innerHTML = '';
    state.players.forEach(p => {
      const card = document.createElement('div');
      card.className = `player-card${p.isHost ? ' is-host' : ''}`;
      card.innerHTML = `
        <span class="player-avatar">${p.avatar}</span>
        <div class="player-name">${Helpers.sanitize(p.name)}</div>
        ${p.isHost ? '<span class="player-tag">HOST</span>' : ''}
        <div class="player-score">${state.scores[p.id] || 0} pts</div>
      `;
      grid.appendChild(card);
    });

    countEl.textContent = `${state.players.length}/20`;
    const canStart = state.players.length >= 2;
    startBtn.disabled = !canStart;
    hintEl.textContent = canStart ? 'Click START MISSION to begin!' : 'Need at least 2 agents to start';
  }

  function _startCodingPhase() {
    const ch = state.challenge;
    document.getElementById('challenge-title').textContent = ch.title;
    document.getElementById('challenge-desc').textContent = ch.description;
    document.getElementById('challenge-input').textContent = ch.input;
    document.getElementById('challenge-output').textContent = ch.output;
    document.getElementById('challenge-difficulty').textContent = ch.difficulty.toUpperCase();
    document.getElementById('challenge-difficulty').className = `difficulty-badge ${ch.difficulty}`;
    document.getElementById('code-editor').value = '';
    document.getElementById('submit-code-btn').disabled = true;
    document.getElementById('submit-code-btn').classList.remove('hidden');
    document.getElementById('submitted-msg').classList.add('hidden');

    state.timerSeconds = 180;
    _updateTimer();
    _updateSubmitCount();

    App.showScreen('coding');

    state.timerInterval = setInterval(() => {
      state.timerSeconds--;
      _updateTimer();
      if (state.timerSeconds <= 0) {
        clearInterval(state.timerInterval);
        if (!state.submitted) {
          const code = document.getElementById('code-editor').value.trim() || '# No solution submitted';
          state.mySubmission = { id: 'sub_' + state.playerId, playerId: state.playerId, code, isAI: false };
          state.submissions.push(state.mySubmission);
          Toast.warning('Time up! Auto-submitted.');
        }
        _finalizeSubmissions();
      }
    }, 1000);
  }

  function _updateTimer() {
    const el = document.getElementById('timer-display');
    el.textContent = Helpers.formatTime(state.timerSeconds);
    if (state.timerSeconds > 60) { el.className = 'timer-display green'; }
    else if (state.timerSeconds > 30) { el.className = 'timer-display orange'; }
    else { el.className = 'timer-display red'; }
    if (state.timerSeconds === 30) Toast.warning('30 seconds left!');
  }

  function _updateSubmitCount() {
    const el = document.getElementById('submit-count');
    if (el) el.textContent = `${state.submissions.length}/${state.players.length} submitted`;
  }

  function _botSubmitCode() {
    const bots = state.players.filter(p => p.isBot);
    bots.forEach((bot, i) => {
      setTimeout(() => {
        const code = HUMAN_BOT_CODE_SNIPPETS[Math.floor(Math.random() * HUMAN_BOT_CODE_SNIPPETS.length)];
        state.submissions.push({ id: 'sub_' + bot.id, playerId: bot.id, code, isAI: false });
        _updateSubmitCount();
        Toast.info(`${bot.name} submitted!`);

        // Check if all submitted
        if (state.submissions.length >= state.players.length) {
          setTimeout(_finalizeSubmissions, 800);
        }
      }, 3000 + i * 1500 + Math.random() * 2000);
    });

    // Inject the AI submission
    setTimeout(() => {
      const aiCode = getAISubmission(state.challenge.id);
      state.submissions.push({ id: 'sub_ai', playerId: 'ai_bot', code: aiCode, isAI: true });
      _updateSubmitCount();
    }, 5000 + Math.random() * 3000);
  }

  function _finalizeSubmissions() {
    clearInterval(state.timerInterval);
    // Ensure AI is in submissions
    if (!state.submissions.find(s => s.isAI)) {
      const aiCode = getAISubmission(state.challenge.id);
      state.submissions.push({ id: 'sub_ai', playerId: 'ai_bot', code: aiCode, isAI: true });
    }
    state.phase = 'voting';
    state.submissions = Helpers.shuffle(state.submissions);
    _renderVoting();
    App.showScreen('voting');
    Toast.info('🕵️ Voting phase — spot the AI!', 4000);
  }

  function _renderVoting() {
    const grid = document.getElementById('submissions-grid');
    const voteCount = document.getElementById('vote-count');
    grid.innerHTML = '';

    state.submissions.forEach((sub, idx) => {
      const card = document.createElement('div');
      card.className = 'submission-card';
      card.dataset.sid = sub.id;

      card.innerHTML = `
        <div class="submission-header">
          <span class="submission-num">SUBMISSION #${idx + 1}</span>
          <button class="vote-btn" onclick="GameManager.castVote('${sub.id}')">🗳️ VOTE AI</button>
        </div>
        <pre class="submission-code">${Helpers.sanitize(sub.code)}</pre>
      `;
      grid.appendChild(card);
    });

    voteCount.textContent = `0/${state.players.length} votes cast`;
  }

  function _updateVoteCount() {
    const el = document.getElementById('vote-count');
    if (el) el.textContent = `${Object.keys(state.votes).length}/${state.players.length} votes cast`;
  }

  function _botVote() {
    const bots = state.players.filter(p => p.isBot);
    const subs = state.submissions;
    bots.forEach((bot, i) => {
      setTimeout(() => {
        if (!state.votes[bot.id]) {
          // 60% chance bots vote correctly
          let target;
          if (Math.random() < 0.6) {
            target = subs.find(s => s.isAI);
          } else {
            target = subs[Math.floor(Math.random() * subs.length)];
          }
          state.votes[bot.id] = target.id;
          _updateVoteCount();
          Toast.info(`${bot.name} voted!`);
        }
        // Check all voted
        if (Object.keys(state.votes).length >= state.players.length) {
          setTimeout(_calculateResults, 1000);
        }
      }, i * 1000 + Math.random() * 2000);
    });
  }

  function _calculateResults() {
    const aiSub = state.submissions.find(s => s.isAI);

    // Score each player
    state.players.forEach(p => {
      if (!state.scores[p.id]) state.scores[p.id] = 0;
      const vote = state.votes[p.id];
      if (vote === aiSub.id) {
        state.scores[p.id] += 100;
      }
    });

    _renderResults(aiSub);
    App.showScreen('results');
    const confettiEl = document.getElementById('confetti-container');
    setTimeout(() => Helpers.confetti(confettiEl), 500);
  }

  function _renderResults(aiSub) {
    // Leaderboard
    const sorted = [...state.players].sort((a, b) => (state.scores[b.id] || 0) - (state.scores[a.id] || 0));
    const lb = document.getElementById('leaderboard-list');
    lb.innerHTML = '';
    sorted.forEach((p, i) => {
      const correct = state.votes[p.id] === aiSub.id;
      const li = document.createElement('div');
      li.className = `lb-item rank-${i + 1}`;
      li.style.animationDelay = `${i * 0.1}s`;
      li.innerHTML = `
        <span class="lb-rank">${['🥇','🥈','🥉'][i] || '#' + (i+1)}</span>
        <span class="lb-name">${Helpers.sanitize(p.name)}</span>
        <span class="lb-score">${state.scores[p.id] || 0} pts</span>
        <span class="lb-indicator">${correct ? '✅' : '❌'}</span>
      `;
      lb.appendChild(li);
    });

    // Analysis
    const analysis = document.getElementById('analysis-list');
    analysis.innerHTML = '';
    state.submissions.forEach((sub, idx) => {
      const author = sub.isAI ? '🤖 AI BOT' : (state.players.find(p => p.id === sub.playerId)?.name || 'Unknown');
      const votes = Object.values(state.votes).filter(v => v === sub.id).length;
      const card = document.createElement('div');
      card.className = `analysis-card ${sub.isAI ? 'is-ai' : 'is-human'}`;
      card.style.animationDelay = `${idx * 0.15}s`;
      card.innerHTML = `
        <div class="analysis-header">
          <span class="submission-num">Submission #${idx + 1}</span>
          <span class="analysis-badge ${sub.isAI ? 'ai' : 'human'}">${sub.isAI ? '🤖 AI GENERATED' : '👤 HUMAN'}</span>
          <span class="analysis-votes">🗳️ ${votes}</span>
        </div>
        <div class="analysis-author">By: ${Helpers.sanitize(author)}</div>
        <pre class="analysis-code">${Helpers.sanitize(sub.code.substring(0, 200))}${sub.code.length > 200 ? '...' : ''}</pre>
      `;
      analysis.appendChild(card);
    });
  }

  function _resetState() {
    clearInterval(state.timerInterval);
    state = {
      roomCode: null, playerName: null, playerId: null,
      players: [], challenge: null, submissions: [],
      votes: {}, scores: {}, phase: 'home',
      timerSeconds: 180, timerInterval: null,
      mySubmission: null, myVote: null,
      submitted: false, voted: false, round: 1
    };
  }

  return {
    createRoom, joinRoom, copyRoomCode, leaveGame, startGame,
    onCodeChange, submitCode, castVote, playAgain,
    getState: () => state
  };
})();
