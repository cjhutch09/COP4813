(() => {
  const words = ["PLANET","GARDEN","CASTLE","WINDOW","FOREST","SILVER","ORANGE","BRIDGE","ROCKET","THUNDER","BLANKET","JOURNEY","DIAMOND","PICTURE","VILLAGE","MONSTER","RAINBOW","LIBRARY","SUNSET","MARKET","POCKET","STREAM","FLIGHT","CHIMES","GUITAR"];
  const extra_Letters = 15, starting_Lives = 3, min_Speed = 0.2, max_Speed = 0.28, letter_Size = 30;
  const playArea = document.getElementById("playArea"), wordDisplay = document.getElementById("wordDisplay");
  const scoreElement = document.getElementById("score"), livesElement = document.getElementById("lives");
  const restartButton = document.getElementById("restartButton"), statusMessage = document.getElementById("statusMessage");
  let score = 0, lives = starting_Lives, currentWord = "", foundLetters = [], movingLetters = [];
  let animationId = null, gameOver = false, wordAdvanceTimeout = null;
  const randomBetween = (min,max) => Math.random() * (max-min) + min;

  function chooseWord() {
    currentWord = words[Math.floor(Math.random() * words.length)];
    foundLetters = new Array(currentWord.length).fill(false);
  }
  function renderWord() {
    wordDisplay.replaceChildren();
    [...currentWord].forEach((character,index) => {
      const span = document.createElement("span");
      span.className = "word-letter" + (foundLetters[index] ? " found" : "");
      span.textContent = foundLetters[index] ? character : " ";
      span.setAttribute("aria-label", foundLetters[index] ? character : "Unfound letter");
      wordDisplay.appendChild(span);
    });
  }
  function createLetter(character,isTarget) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "letter" + (isTarget ? " target-letter" : "");
    element.textContent = character;
    element.setAttribute("aria-label",`Select letter ${character}`);
    const width = Math.max(0,playArea.clientWidth-letter_Size), height = Math.max(0,playArea.clientHeight-letter_Size);
    const letter = {element,character,isTarget,x:randomBetween(0,width),y:randomBetween(0,height),
      vx:randomBetween(min_Speed,max_Speed)*(Math.random()<.5?-1:1),vy:randomBetween(min_Speed,max_Speed)*(Math.random()<.5?-1:1)};
    element.style.left = `${letter.x}px`; element.style.top = `${letter.y}px`;
    element.addEventListener("click",() => selectLetter(letter));
    playArea.appendChild(element); movingLetters.push(letter);
  }
  function buildLetterField() {
    movingLetters.forEach(letter => letter.element.remove()); movingLetters = [];
    const required = new Set([...currentWord]);
    for (const character of currentWord) createLetter(character,true);
    const distractors = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter(ch => !required.has(ch));
    for (let i=0;i<extra_Letters && distractors.length;i++) {
      const index = Math.floor(Math.random()*distractors.length);
      createLetter(distractors.splice(index,1)[0],false);
    }
  }
  function selectLetter(letter) {
    if (gameOver || !movingLetters.includes(letter)) return;
    if (letter.isTarget) {
      const index = foundLetters.findIndex((found,i) => !found && currentWord[i] === letter.character);
      if (index === -1) return;
      foundLetters[index] = true; renderWord(); removeLetter(letter);
      statusMessage.textContent = "Correct! Keep going.";
      if (foundLetters.every(Boolean)) {
        score++; scoreElement.textContent = score;
        statusMessage.textContent = "Word complete! Loading the next word…";
        wordAdvanceTimeout = setTimeout(() => {
          if (!gameOver) { chooseWord(); renderWord(); buildLetterField(); statusMessage.textContent = "New word — find its letters."; }
        },650);
      }
    } else {
      lives--; livesElement.textContent = lives; removeLetter(letter);
      statusMessage.textContent = lives > 0 ? "Not that one — you lost a life." : "No lives left.";
      if (lives <= 0) endGame();
    }
  }
  function removeLetter(letter) {
    const index = movingLetters.indexOf(letter);
    if (index !== -1) movingLetters.splice(index,1);
    letter.element.remove();
  }
  function updateLetters() {
    if (gameOver) return;
    const width = Math.max(0,playArea.clientWidth-letter_Size), height = Math.max(0,playArea.clientHeight-letter_Size);
    for (const letter of movingLetters) {
      letter.x += letter.vx; letter.y += letter.vy;
      if (letter.x <= 0 || letter.x >= width) { letter.x = Math.max(0,Math.min(width,letter.x)); letter.vx *= -1; }
      if (letter.y <= 0 || letter.y >= height) { letter.y = Math.max(0,Math.min(height,letter.y)); letter.vy *= -1; }
      letter.element.style.left = `${letter.x}px`; letter.element.style.top = `${letter.y}px`;
    }
    animationId = requestAnimationFrame(updateLetters);
  }
  function endGame() {
    gameOver = true; playArea.classList.add("game-over");
    statusMessage.textContent = `Game over — final score: ${score}. Restart to play again.`;
    restartButton.style.display = "inline-flex";
    if (animationId !== null) { cancelAnimationFrame(animationId); animationId = null; }
    if (wordAdvanceTimeout !== null) { clearTimeout(wordAdvanceTimeout); wordAdvanceTimeout = null; }
  }
  function startGame() {
    if (animationId !== null) cancelAnimationFrame(animationId);
    if (wordAdvanceTimeout !== null) clearTimeout(wordAdvanceTimeout);
    score = 0; lives = starting_Lives; gameOver = false;
    scoreElement.textContent = score; livesElement.textContent = lives;
    restartButton.style.display = "none"; playArea.classList.remove("game-over");
    statusMessage.textContent = "Tap the letters in the word to find them.";
    chooseWord(); renderWord(); buildLetterField();
    animationId = requestAnimationFrame(updateLetters);
  }
  restartButton.addEventListener("click",startGame);
  startGame();
})();
