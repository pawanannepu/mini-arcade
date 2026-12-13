(function () {
  "use strict";

  var DURATION_SECONDS = 30;
  var WORD_COUNT = 60;

  var WORDS = [
    "the", "of", "and", "a", "to", "in", "is", "you", "that", "it",
    "he", "was", "for", "on", "are", "as", "with", "his", "they", "I",
    "at", "be", "this", "have", "from", "or", "one", "had", "by", "words",
    "but", "not", "what", "all", "were", "we", "when", "your", "can", "said",
    "there", "use", "an", "each", "which", "she", "do", "how", "their", "if",
    "will", "up", "other", "about", "out", "many", "then", "them", "these", "so",
    "some", "her", "would", "make", "like", "him", "into", "time", "has", "look",
    "two", "more", "write", "go", "see", "number", "no", "way", "could", "people",
    "my", "than", "first", "water", "been", "call", "who", "oil", "its", "now",
    "find", "long", "down", "day", "did", "get", "come", "made", "may", "part",
    "quick", "brown", "fox", "jumps", "over", "lazy", "dog", "typing", "speed", "test",
    "practice", "every", "day", "small", "steps", "lead", "great", "results", "focus", "accuracy",
    "rhythm", "steady", "hands", "rest", "on", "keys", "breathe", "and", "let", "words",
    "flow", "from", "your", "mind", "onto", "the", "page", "before", "time", "runs",
    "out", "and", "the", "clock", "stops", "you", "will", "see", "how", "fast",
    "you", "can", "really", "go"
  ];

  var textEl = null;
  var timerEl = null;
  var progressEl = null;
  var resultsEl = null;
  var wpmEl = null;
  var accuracyEl = null;
  var restartBtn = null;

  var currentText = "";
  var typed = []; // Character typed at each position in currentText.
  var started = false;
  var finished = false;
  var startTime = 0;
  var endTime = 0;
  var timerId = null;

  function generateText() {
    var words = [];
    var previous = null;
    for (var i = 0; i < WORD_COUNT; i++) {
      var word = WORDS[Math.floor(Math.random() * WORDS.length)];
      if (word === previous) {
        i--; // Avoid the same word twice in a row.
        continue;
      }
      previous = word;
      words.push(word);
    }
    return words.join(" ");
  }

  function countCorrect() {
    var correct = 0;
    for (var i = 0; i < typed.length; i++) {
      if (typed[i] === currentText[i]) {
        correct++;
      }
    }
    return correct;
  }

  function render() {
    var html = "";
    for (var i = 0; i < currentText.length; i++) {
      var ch = currentText[i];
      var cls;
      if (i < typed.length) {
        cls = typed[i] === ch ? "correct" : "incorrect";
      } else {
        cls = "pending";
      }
      if (ch === " ") {
        cls += " space";
      }
      if (!finished && i === typed.length) {
        cls += " current";
      }
      html += '<span class="' + cls + '">' + ch + "</span>";
    }
    textEl.innerHTML = html;
    progressEl.textContent = typed.length + " / " + currentText.length + " characters";
  }

  function updateTimerDisplay() {
    var remaining = Math.max(0, endTime - Date.now());
    var seconds = Math.ceil(remaining / 1000);
    timerEl.textContent = seconds + "s";
    if (timerEl.classList) {
      timerEl.classList.toggle("low", started && !finished && remaining <= 10000);
    }
    return remaining;
  }

  function startTimer() {
    started = true;
    startTime = Date.now();
    endTime = startTime + DURATION_SECONDS * 1000;
    updateTimerDisplay();
    timerId = setInterval(function () {
      if (updateTimerDisplay() <= 0) {
        finish(true);
      }
    }, 100);
  }

  function finish(timedOut) {
    if (finished) {
      return;
    }
    finished = true;
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }

    var elapsedMs = timedOut
      ? DURATION_SECONDS * 1000
      : (started ? Date.now() - startTime : 0);

    if (timedOut) {
      timerEl.textContent = "0s";
    }
    if (timerEl.classList) {
      timerEl.classList.remove("low");
    }

    var correct = countCorrect();
    var minutes = elapsedMs / 60000;
    // Standard typing-test definition: one word = five correct characters.
    var wpm = minutes > 0 ? Math.round((correct / 5) / minutes) : 0;
    var accuracy = typed.length > 0
      ? Math.round((correct / typed.length) * 100)
      : 0;

    wpmEl.textContent = String(wpm);
    accuracyEl.textContent = accuracy + "%";
    resultsEl.hidden = false;

    render();
  }

  function reset() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    currentText = generateText();
    typed = [];
    started = false;
    finished = false;
    startTime = 0;
    endTime = 0;
    timerEl.textContent = DURATION_SECONDS + "s";
    if (timerEl.classList) {
      timerEl.classList.remove("low");
    }
    resultsEl.hidden = true;
    render();
  }

  function onKeyDown(event) {
    if (finished) {
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (event.key === "Backspace") {
      event.preventDefault();
      if (typed.length > 0) {
        typed.pop();
        render();
      }
      return;
    }

    // Ignore non-character keys (Shift, arrows, Tab, ...).
    if (!event.key || event.key.length !== 1) {
      return;
    }
    if (typed.length >= currentText.length) {
      return;
    }

    event.preventDefault();
    if (!started) {
      startTimer();
    }
    typed.push(event.key);
    render();

    if (typed.length >= currentText.length) {
      finish(false);
    }
  }

  function init() {
    textEl = document.getElementById("text");
    timerEl = document.getElementById("timer");
    progressEl = document.getElementById("progress");
    resultsEl = document.getElementById("results");
    wpmEl = document.getElementById("wpm");
    accuracyEl = document.getElementById("accuracy");
    restartBtn = document.getElementById("restart");

    document.addEventListener("keydown", onKeyDown);

    textEl.addEventListener("click", function () {
      textEl.focus();
    });

    restartBtn.addEventListener("click", function () {
      reset();
      // Keep focus on the text (not the button) so Space types a space
      // instead of re-triggering Restart.
      textEl.focus();
      restartBtn.blur();
    });

    reset();
    textEl.focus();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
