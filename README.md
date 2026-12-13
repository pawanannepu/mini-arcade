# Mini Arcade

A collection of five browser games written in plain HTML, CSS, and JavaScript. There are no dependencies, no build step, and no server-side code.

| Game | Description | Input |
| --- | --- | --- |
| [Snake](#snake) | Grow the snake without hitting a wall or yourself | Keyboard |
| [Memory](#memory) | Find eight matching pairs on a 4x4 board | Mouse, touch, or keyboard |
| [Tic-tac-toe](#tic-tac-toe) | Play against an unbeatable computer opponent | Mouse, touch, or keyboard |
| [Breakout](#breakout) | Clear the bricks with a ball and paddle | Keyboard, mouse, or touch |
| [Typing test](#typing-test) | Measure typing speed and accuracy over 30 seconds | Physical keyboard |

## Getting started

```sh
git clone https://github.com/pawanannepu/mini-arcade.git
cd mini-arcade
```

Open `index.html` in a browser. The games run directly from the file system.

To serve the project over HTTP instead, for example to play from another device on your network, run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. On another device, replace `localhost` with the IP address of the computer that runs the server.

## Games

### Snake

<img src="docs/images/snake.png" alt="Snake: a green snake and a red food tile on a black grid, score 8" width="400">

The snake moves on a 20x20 grid, one tile every 100 ms. Each piece of food adds one segment and one point. The game ends when the snake hits a wall or its own body.

| Action | Control |
| --- | --- |
| Steer | Arrow keys |
| Restart after game over | Space |

### Memory

<img src="docs/images/memory.png" alt="Memory: a 4x4 card board with three matched pairs and one card face up" width="400">

Flip two cards per move. Matching cards stay face up; others flip back after 800 ms. The deck is shuffled with the Fisher-Yates algorithm at the start of each game, and the move counter records the number of pairs attempted.

| Action | Control |
| --- | --- |
| Flip a card | Click or tap |
| Start over | Restart button |

### Tic-tac-toe

<img src="docs/images/tictactoe.png" alt="Tic-tac-toe: a game in progress with two X marks and two O marks" width="320">

You play X and move first. The computer plays O and chooses each move with a full minimax search, preferring faster wins and slower losses. The best possible result against it is a draw.

| Action | Control |
| --- | --- |
| Place a mark | Click or tap a square |
| Start over | New game button |

### Breakout

<img src="docs/images/breakout.png" alt="Breakout: coloured bricks, a ball, and a paddle, score 260 with 3 lives" width="360">

Destroy all 45 bricks with three lives. Each brick is worth 10 points. The point where the ball strikes the paddle sets its bounce angle, and the ball speeds up as the score rises.

| Action | Control |
| --- | --- |
| Move the paddle | Left and Right arrow keys, mouse, or touch drag |
| Launch the ball | Space, click, or tap |
| Restart after winning or losing | Enter, Space, click, or tap |

### Typing test

<img src="docs/images/typing.png" alt="Typing test: a partly typed passage with two errors highlighted and 21 seconds left" width="560">

Type a passage of 60 randomly selected words. The 30-second timer starts on the first keystroke, and the test ends when time runs out or the passage is complete.

| Metric | Definition |
| --- | --- |
| Words per minute | Correct characters divided by five, per minute elapsed |
| Accuracy | Correct characters as a percentage of characters typed |

Errors that you fix with Backspace before the test ends do not count against accuracy.

| Action | Control |
| --- | --- |
| Correct a mistake | Backspace |
| Start over | Restart button |

## Project structure

```text
.
├── index.html          Menu page that links to each game
├── snake/              index.html, game.js
├── memory/             index.html, game.js
├── tictactoe/          index.html, game.js
├── breakout/           index.html, game.js
├── typing/             index.html, game.js
└── docs/images/        Screenshots used in this README
```

Each game is self-contained in its own directory, with styles inline in `index.html` and logic in `game.js`. Snake and Breakout render to a `<canvas>` element; the other games use the DOM.

## Adding a game

1. Create a directory containing `index.html` and `game.js`.
2. Add a link to the new page in the root `index.html`.
3. Add a screenshot to `docs/images/` and a section to this README.
