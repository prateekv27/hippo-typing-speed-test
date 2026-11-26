const words = 'in one good real one not school set they state high life consider on and not come what also for set point can want as with first look would go there back hand too need become here part over own must work time year people way day man thing woman child world life hand part eye place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education'.split(' ');

const wordsCount = words.length;
let gameTime = 30 * 1000; 

window.timer = null;
window.gameStart = null;

function addClass(el, name) {
    if (el) el.classList.add(name);
}

function removeClass(el, name) {
    if (el) el.classList.remove(name);
}

function randomWord() {
    const randomIndex = Math.floor(Math.random() * wordsCount);
    return words[randomIndex];
}

function formatWord(word) {
    return `<div class="word"><span class="letter">${word.split('').join('</span><span class="letter">')}</span></div>`;
}

function moveCursor() {
    const nextLetter = document.querySelector('.letter.current');
    const nextWord = document.querySelector('.word.current');
    const cursor = document.getElementById('cursor');
    const target = nextLetter || nextWord;

    if (!target) return;

    const rect = target.getBoundingClientRect();
    cursor.style.top = rect.top + 2 + 'px';
    cursor.style.left = rect[nextLetter ? 'left' : 'right'] + 'px';
}

function newGame() {
    clearInterval(window.timer);
    window.timer = null;
    window.gameStart = null;

    const gameEl = document.getElementById('game');
    const wordsEl = document.getElementById('words');

    removeClass(gameEl, 'over');
    wordsEl.innerHTML = '';
    wordsEl.style.marginTop = '0px';

    // Generate 300 words so 90s mode never runs out
    for (let i = 0; i < 300; i++) {
        wordsEl.innerHTML += formatWord(randomWord());
    }

    addClass(document.querySelector('.word'), 'current');
    addClass(document.querySelector('.letter'), 'current');
    document.getElementById('info').innerHTML = (gameTime / 1000) + '';

    gameEl.focus();
    moveCursor();
}

function getWpm() {
    const allWords = [...document.querySelectorAll('.word')];
    const lastTypedWord = document.querySelector('.word.current');
    const lastTypedWordIndex = allWords.indexOf(lastTypedWord);
    const typedWords = allWords.slice(0, lastTypedWordIndex + 1);

    const correctWords = typedWords.filter((word) => {
        const letters = [...word.children];
        const incorrectLetters = letters.filter((letter) => letter.classList.contains('incorrect'));
        const correctLetters = letters.filter((letter) => letter.classList.contains('correct'));
        return incorrectLetters.length === 0 && correctLetters.length === letters.length;
    });

    // Automatically scales WPM for 30s, 60s, or 90s
    return Math.round((correctWords.length / gameTime) * 60000);
}

function gameOver() {
    clearInterval(window.timer);
    addClass(document.getElementById('game'), 'over');
    const result = getWpm();
    document.getElementById('info').innerHTML = `WPM: ${result}`;
}

// Timer Mode Buttons (30s, 60s, 90s)
document.querySelectorAll('.time-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        gameTime = parseInt(btn.dataset.time, 10) * 1000;
        newGame();
    });
});

// Prevent Space from scrolling the page when focused on the game
document.getElementById('game').addEventListener('keydown', (ev) => {
    if (ev.key === ' ') {
        ev.preventDefault();
    }
});

document.getElementById('game').addEventListener('keyup', (ev) => {
    const key = ev.key;
    const currentWord = document.querySelector('.word.current');
    const currentLetter = document.querySelector('.letter.current');
    const expected = currentLetter?.innerHTML || ' ';
    const isLetter = key.length === 1 && key !== ' ';
    const isSpace = key === ' ';
    const isBackspace = key === 'Backspace';
    const isFirstLetter = currentLetter === currentWord?.firstChild;

    if (document.querySelector('#game.over')) {
        return;
    }

    if (!window.timer && isLetter) {
        window.timer = setInterval(() => {
            if (!window.gameStart) {
                window.gameStart = new Date().getTime();
            }
            const currentTime = new Date().getTime();
            const msPassed = currentTime - window.gameStart;
            const sPassed = Math.round(msPassed / 1000);
            const sLeft = Math.round(gameTime / 1000 - sPassed);

            if (sLeft <= 0) {
                gameOver();
                return;
            }
            document.getElementById('info').innerHTML = sLeft + '';
        }, 1000);
    }

    if (isLetter) {
        if (currentLetter) {
            addClass(currentLetter, key === expected ? 'correct' : 'incorrect');
            removeClass(currentLetter, 'current');
            if (currentLetter.nextSibling) {
                addClass(currentLetter.nextSibling, 'current');
            }
        } else {
            const incorrectLetter = document.createElement('span');
            incorrectLetter.innerHTML = key;
            incorrectLetter.className = 'letter incorrect extra';
            currentWord.appendChild(incorrectLetter);
        }
    }

    if (isSpace) {
        if (expected !== ' ') {
            const lettersToInvalidate = [...document.querySelectorAll('.word.current .letter:not(.correct)')];
            lettersToInvalidate.forEach((letter) => {
                addClass(letter, 'incorrect');
            });
        }
        if (currentWord.nextSibling) {
            removeClass(currentWord, 'current');
            addClass(currentWord.nextSibling, 'current');
            if (currentLetter) {
                removeClass(currentLetter, 'current');
            }
            addClass(currentWord.nextSibling.firstChild, 'current');
        }
    }

    if (isBackspace) {
        if (currentLetter && isFirstLetter) {
            if (currentWord.previousSibling) {
                removeClass(currentWord, 'current');
                addClass(currentWord.previousSibling, 'current');
                removeClass(currentLetter, 'current');
                addClass(currentWord.previousSibling.lastChild, 'current');
                removeClass(currentWord.previousSibling.lastChild, 'incorrect');
                removeClass(currentWord.previousSibling.lastChild, 'correct');
            }
        } else if (currentLetter && !isFirstLetter) {
            removeClass(currentLetter, 'current');
            addClass(currentLetter.previousSibling, 'current');
            removeClass(currentLetter.previousSibling, 'incorrect');
            removeClass(currentLetter.previousSibling, 'correct');
        } else if (!currentLetter) {
            const lastChild = currentWord.lastChild;
            if (lastChild && lastChild.classList.contains('extra')) {
                currentWord.removeChild(lastChild);
            } else if (lastChild) {
                addClass(lastChild, 'current');
                removeClass(lastChild, 'incorrect');
                removeClass(lastChild, 'correct');
            }
        }
    }

    const activeWord = document.querySelector('.word.current');
    const gameTop = document.getElementById('game').getBoundingClientRect().top;
    if (activeWord.getBoundingClientRect().top > gameTop + 60) {
        const wordsEl = document.getElementById('words');
        const margin = parseInt(wordsEl.style.marginTop || '0px', 10);
        wordsEl.style.marginTop = (margin - 35) + 'px';
    }

    moveCursor();
});

document.getElementById('newGameBtn').addEventListener('click', () => {
    newGame();
});

window.addEventListener('resize', moveCursor);