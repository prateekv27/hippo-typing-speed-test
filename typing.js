const info = document.querySelector("#info");
const words = document.querySelector("#words");
const cursor = document.querySelector("#cursor");
const game = document.querySelector("#game");
const accuracy = document.querySelector("#accuracy");
const customText = document.querySelector("#customText");
const customBtn = document.querySelector("#customBtn");
const quoteText = document.querySelector("#quote-text");
const quoteBtn = document.querySelector("#quoteBtn");

const timeButtons = document.querySelectorAll(".time-btn");

let testTime = 30;
let time = 30;
let timer = null;
let startTime = null;
let customWords = null;
let isOver = false;

const wordList = [
    "the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog",
    "javascript", "html", "css", "programming", "developer", "keyboard",
    "computer", "website", "function", "variable", "array", "object",
    "random", "simple", "beautiful", "coding", "practice", "typing",
    "speed", "accuracy", "challenge", "project", "learning", "student",
    "college", "university", "future", "technology", "internet", "design",
    "create", "build", "write", "read", "think", "solve", "problem",
    "solution", "logic", "algorithm", "data", "structure", "system"
];

function generateWords() {
    let selectedWords = [];

    for (let i = 0; i < 300; i++) {
        let random = Math.floor(Math.random() * wordList.length);
        selectedWords.push(wordList[random]);
    }

    return selectedWords;
}

function newGame() {
    clearInterval(timer);

    time = testTime;
    startTime = null;
    isOver = false;

    info.textContent = time;
    accuracy.textContent = "Accuracy: 100%";

    game.classList.remove("over");
    words.innerHTML = "";
    words.style.marginTop = "0px";

    let selectedWords = customWords || generateWords();

    selectedWords.forEach(word => {
        let wordDiv = document.createElement("div");
        wordDiv.classList.add("word");

        word.split("").forEach(letter => {
            let letterDiv = document.createElement("span");
            letterDiv.classList.add("letter");
            letterDiv.textContent = letter;
            wordDiv.append(letterDiv);
        });

        words.append(wordDiv);
    });

    words.firstElementChild.classList.add("current");
    words.firstElementChild.firstElementChild.classList.add("current");

    game.focus();
    moveCursor();
}

function getCurrentLetter() {
    return document.querySelector(".letter.current");
}

function getCurrentWord() {
    return document.querySelector(".word.current");
}

function moveCursor() {
    let currentWord = getCurrentWord();

    if (!currentWord) {
        return;
    }

    let currentLetter = getCurrentLetter();
    let wordsRect = words.getBoundingClientRect();
    let wordRect = currentWord.getBoundingClientRect();

    let relativeTop = wordRect.top - wordsRect.top;
    let line = Math.round(relativeTop / 35);
    let scroll = line > 1 ? (line - 1) * 35 : 0;

    words.style.marginTop = -scroll + "px";

    let left;

    if (currentLetter) {
        left = currentLetter.getBoundingClientRect().left - wordsRect.left;
    }
    else {
        left = currentWord.lastElementChild.getBoundingClientRect().right - wordsRect.left;
    }

    cursor.style.left = left + "px";
    cursor.style.top = (relativeTop - scroll + 5) + "px";
}

function startTimer() {
    startTime = Date.now();

    timer = setInterval(() => {
        time--;

        info.textContent = time;

        if (time <= 0) {
            gameOver();
        }
    }, 1000);
}

function getAccuracy() {
    let correct = document.querySelectorAll(".letter.correct").length;
    let incorrect = document.querySelectorAll(".letter.incorrect").length;

    let total = correct + incorrect;

    if (total === 0) {
        return 100;
    }

    return Math.round((correct / total) * 100);
}

function gameOver() {
    if (isOver) {
        return;
    }

    isOver = true;
    clearInterval(timer);

    let correctLetters = document.querySelectorAll(".letter.correct").length;
    let finalAccuracy = getAccuracy();
    let elapsed = startTime ? Math.min((Date.now() - startTime) / 1000, testTime) : testTime;
    let wpm = Math.round(correctLetters / 5 / (Math.max(elapsed, 1) / 60));

    info.textContent = wpm + " WPM";
    accuracy.textContent = "Accuracy: " + finalAccuracy + "%";
    game.classList.add("over");
}

document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea")) {
        return;
    }

    if (game.offsetParent === null) {
        return;
    }

    if (e.key === "Tab") {
        e.preventDefault();
        customWords = null;
        newGame();
        return;
    }

    if (isOver) {
        return;
    }

    let currentWord = getCurrentWord();
    let currentLetter = getCurrentLetter();

    if (!currentWord) {
        return;
    }

    if (e.key === " ") {
        e.preventDefault();

        if (!currentLetter || currentLetter === currentWord.firstElementChild) {
            if (!currentLetter) {
                currentWord.classList.remove("current");

                let nextWord = currentWord.nextElementSibling;

                if (nextWord) {
                    nextWord.classList.add("current");
                    nextWord.firstElementChild.classList.add("current");
                    moveCursor();
                }
                else {
                    gameOver();
                }
            }
            return;
        }

        currentLetter.classList.remove("current");
        currentWord.classList.remove("current");

        let nextWord = currentWord.nextElementSibling;

        if (nextWord) {
            nextWord.classList.add("current");
            nextWord.firstElementChild.classList.add("current");
            moveCursor();
        }
        else {
            gameOver();
        }

        return;
    }

    if (e.key === "Backspace") {
        e.preventDefault();

        let previousLetter = currentLetter
            ? currentLetter.previousElementSibling
            : currentWord.lastElementChild;

        if (previousLetter) {
            if (currentLetter) {
                currentLetter.classList.remove("current");
            }

            previousLetter.classList.remove("correct", "incorrect");
            previousLetter.classList.add("current");
        }

        moveCursor();
        accuracy.textContent = "Accuracy: " + getAccuracy() + "%";
        return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (!currentLetter) {
            return;
        }

        if (!startTime) {
            startTimer();
        }

        if (e.key === currentLetter.textContent) {
            currentLetter.classList.add("correct");
        }
        else {
            currentLetter.classList.add("incorrect");
        }

        currentLetter.classList.remove("current");

        let nextLetter = currentLetter.nextElementSibling;

        if (nextLetter) {
            nextLetter.classList.add("current");
        }

        moveCursor();
        accuracy.textContent = "Accuracy: " + getAccuracy() + "%";
    }
});

timeButtons.forEach(button => {
    button.addEventListener("click", () => {
        timeButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        testTime = Number(button.dataset.time);

        customWords = null;
        newGame();
    });
});

document.querySelector("#newGameBtn").addEventListener("click", () => {
    customWords = null;
    newGame();
});

customBtn.addEventListener("click", () => {
    let text = customText.value.trim();

    if (text === "") {
        alert("Enter some text first!");
        return;
    }

    customWords = text.split(/\s+/);
    newGame();
});

async function getQuote() {
    try {
        let response = await fetch("https://dummyjson.com/quotes/random");
        let data = await response.json();

        quoteText.textContent = `"${data.quote}" — ${data.author}`;
    }
    catch (error) {
        quoteText.textContent = "Couldn't load quote. Try again!";
    }
}

quoteBtn.addEventListener("click", getQuote);
getQuote();
newGame();