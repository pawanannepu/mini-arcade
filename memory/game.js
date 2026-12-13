const EMOJIS = ['🐶', '🐱', '🦊', '🐸', '🐵', '🐼', '🦁', '🐙'];
const FLIP_BACK_MS = 800;

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const statusEl = document.getElementById('status');

let open = [];      // unmatched cards currently face up
let moves = 0;
let matched = 0;    // pairs found
let timer = null;   // pending flip-back

// Fisher-Yates
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function show(card) {
  card.textContent = card.dataset.emoji;
  card.classList.add('up');
  card.setAttribute('aria-label', card.dataset.emoji);
}

function hide(card) {
  card.textContent = '';
  card.classList.remove('up');
  card.setAttribute('aria-label', 'Hidden card');
}

function flip(card) {
  // Ignore clicks while a mismatched pair is showing, or on a face-up card.
  if (open.length === 2 || card.classList.contains('up') || card.classList.contains('matched')) return;

  show(card);
  open.push(card);
  if (open.length < 2) return;

  moves++;
  movesEl.textContent = moves;

  const [a, b] = open;
  if (a.dataset.emoji === b.dataset.emoji) {
    a.classList.add('matched');
    b.classList.add('matched');
    open = [];
    matched++;
    if (matched === EMOJIS.length) statusEl.textContent = `You won in ${moves} moves!`;
  } else {
    timer = setTimeout(() => {
      hide(a);
      hide(b);
      open = [];
    }, FLIP_BACK_MS);
  }
}

function restart() {
  clearTimeout(timer);
  open = [];
  moves = 0;
  matched = 0;
  movesEl.textContent = moves;
  statusEl.textContent = '';

  board.replaceChildren(...shuffle([...EMOJIS, ...EMOJIS]).map((emoji) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.emoji = emoji;
    hide(card);
    card.addEventListener('click', () => flip(card));
    return card;
  }));
}

document.getElementById('restart').addEventListener('click', restart);
restart();
