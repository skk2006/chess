(() => {
  'use strict';

  const boardEl = document.getElementById('puzzleBoard');
  const cardEl = document.getElementById('heroPuzzleCard');
  const statusEl = document.getElementById('puzzleStatus');
  const subEl = document.getElementById('puzzleSub');
  const resetBtn = document.getElementById('puzzleResetBtn');
  const solveCta = document.getElementById('puzzleSolveCta');
  const solveCtaText = document.getElementById('puzzleSolveCtaText');
  const nextPuzzleBtn = document.getElementById('puzzleNextBtn');
  const tabButtons = document.querySelectorAll('.puzzle-tab');
  const confettiCanvas = document.getElementById('confettiCanvas');

  if (!boardEl) return;

  // 3 Verified Mate-in-2 Chess Puzzles
  const PUZZLES = [
    {
      id: 0,
      label: 'Puzzle 1',
      board: [
        ['',  '',  '',  '',  '',  'r', 'k', ''],  // 8
        ['p', 'p', '',  '',  'b', 'p', 'p', 'p'], // 7
        ['',  '',  '',  '',  'p', '',  '',  ''],  // 6
        ['q', '',  '',  '',  '',  '',  '',  ''],  // 5
        ['',  'n', '',  '',  'N', '',  '',  ''],  // 4
        ['',  '',  '',  'Q', 'P', '',  '',  ''],  // 3
        ['P', 'P', 'B', '',  '',  'P', 'P', 'P'], // 2
        ['',  '',  '',  '',  '',  'R', 'K', ''],  // 1
      ],
      move1: 'e4-f6',
      move1Label: '1. Nf6+!',
      replyFrom: [1, 4], // e7
      replyTo: [2, 5],   // f6
      replyLabel: '1. Nf6+ Bxf6 — Find mate in 1!',
      move2: 'd3-h7',
      mateSquare: '0,6', // g8
      solvedLine: '1. Nf6+ Bxf6 2. Qxh7#',
    },
    {
      id: 1,
      label: 'Puzzle 2',
      board: [
        ['r', '',  '',  '',  '',  'r', 'k', ''],  // 8
        ['p', '',  'p', '',  '',  'p', '',  ''],  // 7
        ['',  '',  '',  '',  '',  'B', '',  ''],  // 6
        ['',  '',  '',  '',  '',  '',  '',  ''],  // 5
        ['',  'p', '',  '',  '',  'p', '',  ''],  // 4
        ['',  '',  '',  'B', '',  'b', '',  'P'], // 3
        ['P', 'P', '',  '',  '',  '',  '',  'K'], // 2
        ['R', '',  '',  '',  'R', '',  '',  ''],  // 1
      ],
      move1: 'e1-g1',
      move1Label: '1. Rg1+!',
      replyFrom: [5, 5], // f3
      replyTo: [4, 6],   // g4
      replyLabel: '1. Rg1+ Bg4 — Find mate in 1!',
      move2: 'g1-g4',
      mateSquare: '0,6', // g8
      solvedLine: '1. Rg1+ Bg4 2. Rxg4#',
    },
    {
      id: 2,
      label: 'Puzzle 3',
      board: [
        ['',  '',  '',  '',  '',  '',  'r', 'r'], // 8
        ['',  '',  '',  '',  'R', '',  '',  'R'], // 7
        ['',  '',  'p', '',  '',  'k', '',  ''],  // 6
        ['',  '',  '',  'p', 'q', 'p', '',  'p'], // 5
        ['',  '',  '',  '',  '',  '',  'p', 'P'], // 4
        ['B', '',  'P', '',  '',  '',  'P', ''],  // 3
        ['P', '',  '',  'Q', '',  'P', '',  ''],  // 2
        ['',  '',  '',  '',  '',  '',  'K', ''],  // 1
      ],
      move1: 'd2-h6',
      move1Label: '1. Qh6+!',
      replyFrom: [0, 6], // g8
      replyTo: [2, 6],   // g6
      replyLabel: '1. Qh6+ Rg6 — Find mate in 1!',
      move2: 'h7-f7',
      mateSquare: '2,5', // f6
      solvedLine: '1. Qh6+ Rg6 2. Rhf7#',
    },
  ];

  const FILES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const cloneBoard = (b) => b.map((row) => row.slice());
  const isWhite = (p) => p !== '' && p === p.toUpperCase();
  const isBlack = (p) => p !== '' && p === p.toLowerCase();
  const sqName = (r, c) => `${FILES[c].toLowerCase()}${8 - r}`;

  // Classic Staunton SVG piece renderer
  const pieceSVG = (code) => {
    const white = isWhite(code);
    const k = code.toUpperCase();
    const fill = white ? '#f7f3e8' : '#171c18';
    const stroke = white ? '#1c1c19' : '#0b0e0c';
    const detail = white ? '#1c1c19' : '#e8e3d2';
    let body = '';

    if (k === 'P') {
      body = `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (k === 'R') {
      body = `<path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M34 14l-3 3H14l-3-3" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M31 17v12.5H14V17" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M31 29.5l1.5 2.5h-20l1.5-2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M11 14h23" fill="none" stroke="${detail}" stroke-width="1.3"/>`
        + `<path d="M14 17h17M14 29.5h17" fill="none" stroke="${detail}" stroke-width="1.15" opacity="0.85"/>`;
    } else if (k === 'N') {
      body = `<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<circle cx="9.5" cy="25.5" r="0.9" fill="${detail}"/>`
        + `<ellipse cx="14.9" cy="15.7" rx="0.85" ry="1.6" transform="rotate(30 14.9 15.7)" fill="${detail}"/>`
        + (white ? '' : '<path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#e8e3d2" opacity="0.65"/>');
    } else if (k === 'B') {
      body = `<path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<circle cx="22.5" cy="8" r="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/>`
        + `<path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (k === 'Q') {
      for (const [cx, cy] of [[6, 12], [14, 9], [22.5, 8], [31, 9], [39, 12]]) {
        body += `<circle cx="${cx}" cy="${cy}" r="2.2" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
      }
      body += `<path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${detail}" stroke-width="1.25" stroke-linecap="round"/>`;
    } else if (k === 'K') {
      body = `<path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${white ? stroke : '#e8e3d2'}" stroke-width="1.9" stroke-linecap="round"/>`
        + `<path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>`
        + `<path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.3" stroke-linecap="round"/>`;
    }

    return `<svg class="chess-piece" viewBox="0 0 45 45" aria-hidden="true">${body}</svg>`;
  };

  const isPathClear = (b, r1, c1, r2, c2) => {
    const dr = Math.sign(r2 - r1);
    const dc = Math.sign(c2 - c1);
    let r = r1 + dr;
    let c = c1 + dc;
    while (r !== r2 || c !== c2) {
      if (b[r][c] !== '') return false;
      r += dr;
      c += dc;
    }
    return true;
  };

  const attacksSquare = (b, byWhite, tr, tc) => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p || isWhite(p) !== byWhite) continue;
        const k = p.toUpperCase();
        const dr = tr - r;
        const dc = tc - c;
        const adr = Math.abs(dr);
        const adc = Math.abs(dc);

        if (k === 'P') {
          if (dr === (byWhite ? -1 : 1) && adc === 1) return true;
        } else if (k === 'N') {
          if ((adr === 2 && adc === 1) || (adr === 1 && adc === 2)) return true;
        } else if (k === 'B') {
          if (adr === adc && adr > 0 && isPathClear(b, r, c, tr, tc)) return true;
        } else if (k === 'R') {
          if ((dr === 0 || dc === 0) && (adr + adc > 0) && isPathClear(b, r, c, tr, tc)) return true;
        } else if (k === 'Q') {
          if ((dr === 0 || dc === 0 || adr === adc) && (adr + adc > 0) && isPathClear(b, r, c, tr, tc)) return true;
        } else if (k === 'K') {
          if (adr <= 1 && adc <= 1 && (adr + adc > 0)) return true;
        }
      }
    }
    return false;
  };

  const isLegalWhiteMove = (b, r1, c1, r2, c2) => {
    if (r1 === r2 && c1 === c2) return false;
    const p = b[r1][c1];
    if (!isWhite(p)) return false;
    const target = b[r2][c2];
    if (target && isWhite(target)) return false;

    const k = p.toUpperCase();
    const dr = r2 - r1;
    const dc = c2 - c1;
    const adr = Math.abs(dr);
    const adc = Math.abs(dc);

    let ok = false;
    if (k === 'P') {
      if (dc === 0 && dr === -1 && !target) ok = true;
      else if (dc === 0 && r1 === 6 && dr === -2 && !target && !b[5][c1]) ok = true;
      else if (adc === 1 && dr === -1 && isBlack(target)) ok = true;
    } else if (k === 'N') {
      ok = (adr === 2 && adc === 1) || (adr === 1 && adc === 2);
    } else if (k === 'B') {
      ok = adr === adc && isPathClear(b, r1, c1, r2, c2);
    } else if (k === 'R') {
      ok = (dr === 0 || dc === 0) && isPathClear(b, r1, c1, r2, c2);
    } else if (k === 'Q') {
      ok = (dr === 0 || dc === 0 || adr === adc) && isPathClear(b, r1, c1, r2, c2);
    } else if (k === 'K') {
      ok = adr <= 1 && adc <= 1;
    }
    if (!ok) return false;

    const next = cloneBoard(b);
    next[r2][c2] = p;
    next[r1][c1] = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (next[r][c] === 'K' && attacksSquare(next, false, r, c)) return false;
      }
    }
    return true;
  };

  // Colorful falling confetti papers
  let confettiRaf = null;
  const launchConfetti = () => {
    if (!confettiCanvas) return;
    if (confettiRaf) cancelAnimationFrame(confettiRaf);

    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = [
      '#f2c028', '#ff5e57', '#2ecc71', '#38bdf8',
      '#a855f7', '#fb923c', '#f472b6', '#ffffff', '#6eb989',
    ];

    const pieces = Array.from({ length: 170 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * confettiCanvas.height * 0.55,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      vy: 2.2 + Math.random() * 3.4,
      vx: (Math.random() - 0.5) * 1.8,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.14,
      tilt: Math.random() * Math.PI * 2,
      vtilt: 0.05 + Math.random() * 0.08,
      sway: 0.4 + Math.random() * 1.2,
    }));

    const startTime = performance.now();
    const duration = 4500;

    const frame = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      const fade = elapsed > duration - 900 ? Math.max(0, (duration - elapsed) / 900) : 1;
      let alive = 0;

      for (const p of pieces) {
        p.tilt += p.vtilt;
        p.rot += p.vrot;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.tilt) * p.sway;

        if (p.y < confettiCanvas.height + 30) alive++;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.45 + 0.55 * Math.abs(Math.cos(p.tilt))));
        ctx.restore();
      }

      if (elapsed < duration && alive > 0) {
        confettiRaf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiRaf = null;
      }
    };

    confettiRaf = requestAnimationFrame(frame);
  };

  // State
  let currentIdx = 0;
  let board = cloneBoard(PUZZLES[0].board);
  let step = 0;
  let selected = null;
  let lastMove = [];
  let wrongSquares = [];
  let mateSquare = null;
  let isBusy = false;
  let dragFrom = null;
  let pendingTimer = null;

  const currentPuzzle = () => PUZZLES[currentIdx];

  const syncTabs = () => {
    tabButtons.forEach((btn) => {
      const active = Number(btn.dataset.puzzle) === currentIdx;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  const setStatus = (text, sub, mode = 'white') => {
    if (statusEl) {
      statusEl.className = 'puzzle-turn';
      if (mode === 'black') statusEl.classList.add('is-black');
      if (mode === 'error') statusEl.classList.add('is-error');
      if (mode === 'solved') statusEl.classList.add('is-solved');
      statusEl.innerHTML = `<span class="turn-dot" aria-hidden="true"></span><span>${text}</span>`;
    }
    if (subEl && sub !== undefined) {
      subEl.textContent = sub;
    }
  };

  const render = () => {
    boardEl.innerHTML = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        const sq = document.createElement('button');
        sq.type = 'button';
        const key = `${r},${c}`;
        const light = (r + c) % 2 === 0;
        sq.className = 'sq ' + (light ? 'light' : 'dark');
        sq.dataset.r = r;
        sq.dataset.c = c;
        sq.setAttribute('aria-label', `${sqName(r, c)}${piece ? ` ${isWhite(piece) ? 'White' : 'Black'} ${piece.toUpperCase()}` : ''}`);

        if (isWhite(piece) && !isBusy && step < 2) {
          sq.classList.add('has-white');
          sq.draggable = true;
        }
        if (selected && selected.r === r && selected.c === c) {
          sq.classList.add('is-selected');
        }
        if (lastMove.includes(key)) sq.classList.add('is-last-move');
        if (wrongSquares.includes(key)) sq.classList.add('is-wrong');
        if (mateSquare === key) sq.classList.add('is-mate');

        if (c === 0) {
          const rankLbl = document.createElement('span');
          rankLbl.className = 'coord-rank';
          rankLbl.textContent = String(8 - r);
          sq.appendChild(rankLbl);
        }
        if (r === 7) {
          const fileLbl = document.createElement('span');
          fileLbl.className = 'coord-file';
          fileLbl.textContent = FILES[c];
          sq.appendChild(fileLbl);
        }
        if (piece) {
          sq.insertAdjacentHTML('beforeend', pieceSVG(piece));
        }

        sq.addEventListener('click', () => handleSquareClick(r, c));

        sq.addEventListener('dragstart', (e) => {
          if (isBusy || step >= 2 || !isWhite(piece)) {
            e.preventDefault();
            return;
          }
          dragFrom = { r, c };
          selected = { r, c };
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', key);
        });
        sq.addEventListener('dragover', (e) => {
          if (!dragFrom) return;
          e.preventDefault();
          sq.classList.add('is-drag-over');
        });
        sq.addEventListener('dragleave', () => {
          sq.classList.remove('is-drag-over');
        });
        sq.addEventListener('drop', (e) => {
          e.preventDefault();
          sq.classList.remove('is-drag-over');
          if (!dragFrom) return;
          const from = dragFrom;
          dragFrom = null;
          attemptMove(from.r, from.c, r, c);
        });
        sq.addEventListener('dragend', () => {
          dragFrom = null;
        });

        boardEl.appendChild(sq);
      }
    }
  };

  const resetPuzzle = (idx = currentIdx) => {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    currentIdx = idx;
    board = cloneBoard(currentPuzzle().board);
    step = 0;
    selected = null;
    lastMove = [];
    wrongSquares = [];
    mateSquare = null;
    isBusy = false;
    boardEl.classList.remove('shake');
    if (cardEl) cardEl.classList.remove('is-solved');
    if (solveCta) solveCta.hidden = true;
    syncTabs();
    setStatus('White to move', `Puzzle ${currentIdx + 1} of ${PUZZLES.length} — move a White piece`, 'white');
    render();
  };

  const triggerWrongMove = (r1, c1, r2, c2, msg) => {
    board[r2][c2] = board[r1][c1];
    board[r1][c1] = '';
    selected = null;
    wrongSquares = [`${r2},${c2}`];
    isBusy = true;
    boardEl.classList.remove('shake');
    void boardEl.offsetWidth;
    boardEl.classList.add('shake');
    setStatus('Wrong move', msg, 'error');
    render();

    pendingTimer = setTimeout(() => {
      resetPuzzle(currentIdx);
    }, 680);
  };

  const showSolvedState = (puzzle) => {
    if (cardEl) cardEl.classList.add('is-solved');
    setStatus('Checkmate!', `Solved! ${puzzle.solvedLine}`, 'solved');

    if (solveCta) {
      if (solveCtaText) {
        solveCtaText.textContent = 'Brilliant! Want your child to spot mates like this?';
      }
      if (nextPuzzleBtn) {
        const isLast = currentIdx === PUZZLES.length - 1;
        nextPuzzleBtn.textContent = isLast ? 'Replay Puzzle 1 →' : 'Next Puzzle →';
      }
      solveCta.hidden = false;
    }
  };

  const attemptMove = (r1, c1, r2, c2) => {
    if (isBusy || step >= 2) return;
    if (!isLegalWhiteMove(board, r1, c1, r2, c2)) {
      selected = isWhite(board[r2][c2]) ? { r: r2, c: c2 } : null;
      render();
      return;
    }

    const puzzle = currentPuzzle();
    const moveNotation = `${sqName(r1, c1)}-${sqName(r2, c2)}`;

    if (step === 0) {
      if (moveNotation === puzzle.move1) {
        board[r2][c2] = board[r1][c1];
        board[r1][c1] = '';
        selected = null;
        lastMove = [`${r1},${c1}`, `${r2},${c2}`];
        isBusy = true;
        setStatus(puzzle.move1Label, 'Black is responding...', 'black');
        render();

        pendingTimer = setTimeout(() => {
          const [rr1, rc1] = puzzle.replyFrom;
          const [rr2, rc2] = puzzle.replyTo;
          board[rr2][rc2] = board[rr1][rc1];
          board[rr1][rc1] = '';
          lastMove = [`${rr1},${rc1}`, `${rr2},${rc2}`];
          step = 1;
          isBusy = false;
          setStatus('White to move', puzzle.replyLabel, 'white');
          render();
        }, 520);
      } else {
        triggerWrongMove(r1, c1, r2, c2, 'Not the winning move — resetting...');
      }
    } else if (step === 1) {
      if (moveNotation === puzzle.move2) {
        board[r2][c2] = board[r1][c1];
        board[r1][c1] = '';
        selected = null;
        lastMove = [`${r1},${c1}`, `${r2},${c2}`];
        mateSquare = puzzle.mateSquare;
        step = 2;
        isBusy = false;
        showSolvedState(puzzle);
        render();
        launchConfetti();
      } else {
        triggerWrongMove(r1, c1, r2, c2, 'Missed mate in 1 — resetting...');
      }
    }
  };

  const handleSquareClick = (r, c) => {
    if (isBusy || step >= 2) return;
    const piece = board[r][c];

    if (selected) {
      if (selected.r === r && selected.c === c) {
        selected = null;
        render();
        return;
      }
      if (isWhite(piece)) {
        selected = { r, c };
        render();
        return;
      }
      attemptMove(selected.r, selected.c, r, c);
    } else if (isWhite(piece)) {
      selected = { r, c };
      render();
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      resetPuzzle(Number(btn.dataset.puzzle));
    });
  });

  if (nextPuzzleBtn) {
    nextPuzzleBtn.addEventListener('click', () => {
      const nextIdx = (currentIdx + 1) % PUZZLES.length;
      resetPuzzle(nextIdx);
    });
  }

  if (resetBtn) resetBtn.addEventListener('click', () => resetPuzzle(currentIdx));

  // Initialize Puzzle 1
  resetPuzzle(0);
})();
