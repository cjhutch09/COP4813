(() => {
  "use strict";
  const max_Chances = 6;
  const WORDS = [
    { word:"orange", clue:"What fruit is this?", description:"A citrus fruit with a bright orange peel.", emoji:"🍊", bg:"#fff0d6" },
    { word:"banana", clue:"A yellow fruit", description:"A curved fruit with a peel.", emoji:"🍌", bg:"#fff4c7" },
    { word:"planet", clue:"Look up!", description:"Earth is one of these objects in space.", emoji:"🪐", bg:"#e7e7ff" },
    { word:"guitar", clue:"Make some music", description:"A stringed instrument used in many bands.", emoji:"🎸", bg:"#f8e4d7" },
    { word:"castle", clue:"A grand old home", description:"A fortified building where royalty might live.", emoji:"🏰", bg:"#e7edff" },
    { word:"puzzle", clue:"A brain teaser", description:"Something you solve piece by piece.", emoji:"🧩", bg:"#f2e4ff" },
    { word:"rocket", clue:"Three, two, one…", description:"A vehicle designed to travel into space.", emoji:"🚀", bg:"#e1f2ff" },
    { word:"forest", clue:"Out in nature", description:"A large area filled with trees.", emoji:"🌲", bg:"#e0f4e6" },
    { word:"silver", clue:"A shiny metal", description:"A precious metal used in jewelry and coins.", emoji:"🥈", bg:"#edf1f7" },
    { word:"bridge", clue:"Cross over", description:"A structure built over a river or road.", emoji:"🌉", bg:"#e3efff" },
    { word:"window", clue:"Look outside", description:"An opening in a wall, often made with glass.", emoji:"🪟", bg:"#e1f3ff" },
    { word:"coffee", clue:"A morning favorite", description:"A popular drink brewed from roasted beans.", emoji:"☕", bg:"#f0dfd2" },
    { word:"turtle", clue:"Slow and steady", description:"A reptile with a protective shell.", emoji:"🐢", bg:"#e0f3dd" },
    { word:"flower", clue:"A colorful bloom", description:"The part of a plant that often attracts bees.", emoji:"🌼", bg:"#fff1d8" },
    { word:"island", clue:"Surrounded by water", description:"A piece of land with water all around it.", emoji:"🏝️", bg:"#dff7f8" },
    { word:"camera", clue:"Say cheese!", description:"A device used to take photographs.", emoji:"📷", bg:"#e7ebf3" },
    { word:"school", clue:"Time to learn", description:"A place where students go to learn.", emoji:"🏫", bg:"#e4edff" },
    { word:"cookie", clue:"A sweet treat", description:"A small baked dessert, sometimes with chocolate chips.", emoji:"🍪", bg:"#f8e3d2" },
    { word:"winter", clue:"A chilly season", description:"The coldest season of the year in many places.", emoji:"❄️", bg:"#e1f4ff" },
    { word:"pencil", clue:"Write it down", description:"A writing tool that can be sharpened.", emoji:"✏️", bg:"#fff0c9" },
    { word:"rabbit", clue:"A hopping animal", description:"A furry animal with long ears.", emoji:"🐇", bg:"#f4e9e4" },
    { word:"cheese", clue:"Say cheese!", description:"A food made from milk.", emoji:"🧀", bg:"#fff1b9" },
    { word:"dragon", clue:"A mythical creature", description:"A legendary creature often shown with wings and fire.", emoji:"🐉", bg:"#e6e1ff" },
    { word:"sunset", clue:"End of the day", description:"The colorful sky when the sun goes down.", emoji:"🌇", bg:"#ffe2d9" },
    { word:"monkey", clue:"A playful primate", description:"An animal known for climbing and swinging.", emoji:"🐒", bg:"#f2e5d5" }
  ];

  const field = document.getElementById("playfield");
  const scoreEl = document.getElementById("score");
  const mistakesEl = document.getElementById("mistakes");
  const roundEl = document.getElementById("round");
  const clueImage = document.getElementById("clue-image");
  const clueTitle = document.getElementById("clue-title");
  const clueDescription = document.getElementById("clue-description");
  const imageCount = document.getElementById("image-count");
  const answerEl = document.getElementById("answer");
  const progressEl = document.getElementById("progress");
  const livesLabel = document.getElementById("lives-label");
  const hangmanEl = document.getElementById("hangman-drawing");
  const restartButton = document.getElementById("restart");

  let score = 0, mistakes = 0, current = null, round = 0, wordOrder = [], orderIndex = 0;
  let chosen = [], letters = [], animationId = 0, lastTime = 0, paused = false, gameOver = false;
  let fieldWidth = 0, fieldHeight = 0;

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }


  function pictureSvg(item) {
    const escaped = item.emoji;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190" role="img" aria-label="${item.clue}">
      <rect width="320" height="190" rx="18" fill="${item.bg}"/>
      <circle cx="160" cy="92" r="66" fill="#ffffff" opacity=".64"/>
      <circle cx="160" cy="92" r="55" fill="#ffffff" opacity=".48"/>
      <text x="160" y="119" text-anchor="middle" font-size="90" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${escaped}</text>
      <path d="M40 157 Q160 145 280 157" fill="none" stroke="#29364a" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  function drawHangman() {
    const parts = [
      `<circle cx="120" cy="42" r="13" fill="none" stroke="#ff6878" stroke-width="5"/>`,
      `<path d="M120 55 V83" stroke="#ff6878" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M120 64 L101 76" stroke="#ff6878" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M120 64 L139 76" stroke="#ff6878" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M120 83 L103 105" stroke="#ff6878" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M120 83 L137 105" stroke="#ff6878" stroke-width="5" stroke-linecap="round"/>`
    ];
    hangmanEl.innerHTML = `<svg viewBox="0 0 190 120" aria-hidden="true">
      <path d="M25 108 H160 M48 108 V12 H120 V28" fill="none" stroke="#71819a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${parts.slice(0, mistakes).join("")}
    </svg>`;
    livesLabel.textContent = `${max_Chances - mistakes} ${max_Chances - mistakes === 1 ? "chance" : "chances"} left`;
    mistakesEl.textContent = `${mistakes} / ${max_Chances}`;
  }

  function renderAnswer() {
    answerEl.innerHTML = "";
    [...current.word].forEach((letter, index) => {
      const slot = document.createElement("div");
      slot.className = "answer-slot" + (chosen[index] ? " filled" : "");
      slot.textContent = chosen[index] ? letter : "";
      slot.setAttribute("aria-label", chosen[index] ? `Letter ${index + 1} ${letter}` : `Blank ${index + 1}`);
      answerEl.appendChild(slot);
    });
    progressEl.textContent = `${chosen.length} / ${current.word.length}`;
  }

  function updateStats() {
    scoreEl.textContent = score;
    roundEl.textContent = `WORD ${Math.max(1, round)}`;
    imageCount.textContent = String(Math.max(1, round)).padStart(2, "0");
    drawHangman();
    renderAnswer();
  }

function makeLetters(word) {
    const required = word.toLowerCase().split("");

    const alphabet = "abcdefghijklmnopqrstuvwxyz".split("")
        .filter(ch => !required.includes(ch));

    const decoys = shuffle(alphabet).slice(
        0,
        Math.max(0, 12 - required.length)
    );

    const pool = shuffle([...required, ...decoys]);

    const width = field.clientWidth || 480;
    const height = field.clientHeight || 480;
    const tile = Math.min(47, Math.max(34, width * .105));

    const made = [];

    pool.forEach((letter, index) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 20 + Math.random() * 24;

        made.push({
            id: index,
            letter,
            required: required.includes(letter),
            chosen: false,
            x: Math.random() * Math.max(1, width - tile),
            y: Math.random() * Math.max(1, height - tile),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: tile,
            el: null
        });
    });

    return made;
}

  function buildField() {
    field.querySelectorAll(".moving-letter").forEach(el => el.remove());
    fieldWidth = field.clientWidth;
    fieldHeight = field.clientHeight;
    letters = makeLetters(current.word);
    letters.forEach(letter => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "moving-letter";
      button.textContent = letter.letter;
      button.setAttribute("aria-label", `Moving letter ${letter.letter}`);
      button.style.left = `${letter.x}px`;
      button.style.top = `${letter.y}px`;
      button.addEventListener("click", () => selectLetter(letter));
      letter.el = button;
      field.appendChild(button);
    });
    paused = false;
    lastTime = 0;
    if (!animationId) animationId = requestAnimationFrame(animate);
  }

  function animate(time) {
    animationId = requestAnimationFrame(animate);
    if (paused || gameOver) return;
    if (!lastTime) lastTime = time;
    const dt = Math.min((time - lastTime) / 1000, .04);
    lastTime = time;
    fieldWidth = field.clientWidth;
    fieldHeight = field.clientHeight;
    letters.forEach(letter => {
      if (letter.chosen || !letter.el) return;
      const size = letter.el.offsetWidth || letter.size;
      letter.x += letter.vx * dt;
      letter.y += letter.vy * dt;
      if (letter.x <= 5) { letter.x = 5; letter.vx = Math.abs(letter.vx); }
      if (letter.y <= 5) { letter.y = 5; letter.vy = Math.abs(letter.vy); }
      if (letter.x + size >= fieldWidth - 5) { letter.x = fieldWidth - size - 5; letter.vx = -Math.abs(letter.vx); }
      if (letter.y + size >= fieldHeight - 5) { letter.y = fieldHeight - size - 5; letter.vy = -Math.abs(letter.vy); }
      letter.el.style.left = `${letter.x}px`;
      letter.el.style.top = `${letter.y}px`;
    });
  }

  function selectLetter(letter) {
    if (gameOver || paused || letter.chosen) return;
    const expected = current.word[chosen.length];
    if (letter.letter !== expected) {
      mistakes++;
      letter.el.classList.add("wrong");
      letter.el.disabled = true;
      letter.el.style.opacity = ".35";
      setTimeout(() => { if (letter.el) letter.el.classList.remove("wrong"); }, 260);
      if (mistakes >= max_Chances) endGame();
      updateStats();
      return;
    }
    letter.chosen = true;
    chosen.push(letter.letter);
    letter.el.classList.add("correct");
    letter.el.disabled = true;
    letter.el.setAttribute("aria-label", `Correct letter ${letter.letter}`);
    updateStats();
    if (chosen.length === current.word.length) {
      score++;
      scoreEl.textContent = score;
      paused = true;
      setTimeout(() => { if (!gameOver) nextWord(); }, 900);
    }
  }

  function endGame() {
    gameOver = true;
    paused = true;
    letters.forEach(letter => { if (letter.el) letter.el.disabled = true; });
    restartButton.textContent = "Play again ↻";
  }

  function nextWord() {
    if (gameOver) return;
    if (orderIndex >= wordOrder.length) {
      wordOrder = shuffle(WORDS);
      orderIndex = 0;
    }
    current = wordOrder[orderIndex++];
    round++;
    chosen = [];
    clueImage.innerHTML = pictureSvg(current);
    clueImage.style.background = current.bg;
    clueTitle.textContent = ("Hint: " + current.clue);
    clueDescription.textContent = current.description;
    updateStats();
    buildField();
  }

  function startGame() {
    cancelAnimationFrame(animationId);
    animationId = 0;
    score = 0; mistakes = 0; round = 0; chosen = []; gameOver = false; paused = false;
    wordOrder = shuffle(WORDS);
    orderIndex = 0;
    restartButton.textContent = "Restart game ↻";
    nextWord();
  }

  restartButton.addEventListener("click", startGame);
  window.addEventListener("resize", () => {
    if (gameOver || !current) return;
    const oldWidth = fieldWidth || field.clientWidth;
    const oldHeight = fieldHeight || field.clientHeight;
    const sx = field.clientWidth / Math.max(1, oldWidth);
    const sy = field.clientHeight / Math.max(1, oldHeight);
    letters.forEach(letter => {
      letter.x *= sx; letter.y *= sy;
      if (letter.el) {
        letter.el.style.left = `${letter.x}px`;
        letter.el.style.top = `${letter.y}px`;
      }
    });
    fieldWidth = field.clientWidth; fieldHeight = field.clientHeight;
  });

  startGame();
})();