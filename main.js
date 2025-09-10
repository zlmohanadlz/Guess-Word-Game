// setting Game Name
let gameName = "Guess The Word";
document.title = gameName;
document.querySelector("h1").innerHTML = gameName;
document.querySelector(
    "footer"
).innerHTML = `${gameName} Game Created By Mohanad Ayoub`;

// Setting Game Configurations

let numberOfAttempts = 5;
let numberOfLetters = 6;
let currentAttempt = 1;
let message = document.querySelector(".message");
let hints = 2;

// accessibility
function announceResult(message) {
    document.getElementById("announcement").textContent = message;
}

// Manage Words

let word = "";

async function loadWords() {
    try {
        let data = await fetch("./words.json");
        let allWords = await data.json();
        allWords = allWords.words;
        word = allWords[Math.floor(Math.random() * allWords.length)];
    } catch (reason) {
        console.log("Data Isn't Loaded Properly");
    }
}

loadWords();

// Manage Hints
let hintSpan = document.querySelector(".hint span");
hintSpan.innerHTML = hints;
const hintBtn = document.querySelector(".hint");
hintBtn.addEventListener("click", getHint);

function getHint() {
    if (hints > 0) {
        hints--;
        hintSpan.innerHTML = hints;
    }
    if (hints === 0) {
        hintBtn.disabled = true;
    }

    const enabledInputs = document.querySelectorAll("input:not([disabled])");

    const emptyEnabledInputs = Array.from(enabledInputs).filter(
        (input) => input.value === ""
    );

    if (emptyEnabledInputs.length > 0) {
        const randomIndex = Math.floor(
            Math.random() * emptyEnabledInputs.length
        );
        const randomInput = emptyEnabledInputs[randomIndex];
        const indexFill = Array.from(enabledInputs).indexOf(randomInput);
        // console.log(randomIndex);
        // console.log(randomInput);
        // console.log(indexFill);
        randomInput.value = word[indexFill].toUpperCase();
    }
}

function genInputs() {
    const inputContainer = document.querySelector(".inputs");
    // Create Try Div
    for (let i = 1; i <= numberOfAttempts; i++) {
        const div = document.createElement("div");
        div.classList.add(`try-${i}`);
        div.innerHTML = `<span>Try ${i}</span>`;

        // disable all input but the first one initially
        if (i !== 1) div.classList.add("disabled-inputs");

        // Create Input Field Per Try
        for (let j = 1; j <= numberOfLetters; j++) {
            const input = document.createElement("input");
            input.setAttribute("aria-label", `Letter ${j} of guess`);
            input.type = "text";
            input.id = `guess-${i}-letter-${j}`;
            input.setAttribute("maxlength", "1");
            div.append(input);
        }

        inputContainer.append(div);
    }
    // Disable Other Inputs
    const disabledInput = document.querySelectorAll(".disabled-inputs input");
    disabledInput.forEach((input) => (input.disabled = true));
    // focus on first input field
    inputContainer.children[0].children[1].focus();
    // add Click Listener
    const inputs = document.querySelectorAll("input");
    inputs.forEach((input, index) => {
        input.addEventListener("input", function () {
            // Input To Upper Case
            this.value = this.value.toUpperCase();
            // next one
            const nextInput = inputs[index + 1];
            if (nextInput) nextInput.focus();
        });
        // Arrows Manage, Backspace And Enter
        input.addEventListener("keydown", (event) => {
            const currentIndex = Array.from(inputs).indexOf(event.target);
            if (event.key === "ArrowRight") {
                const nextInput = inputs[currentIndex + 1];
                if (nextInput) nextInput.focus();
            } else if (event.key === "ArrowLeft") {
                const nextInput = inputs[currentIndex - 1];
                if (nextInput) nextInput.focus();
            } else if (event.key === "Backspace") {
                event.preventDefault(); // without it the browser will delete the previous text also with default backspace behavior
                event.target.value = "";
                const previousInput = inputs[currentIndex - 1];
                if (previousInput) previousInput.focus();
            } else if (event.key === "Enter") {
                checkButton.click();
            }
        });
    });
}

// Guess Start

const checkButton = document.querySelector(".check");
checkButton.addEventListener("click", handleGuess);

function handleGuess() {
    let successGuess = true;
    for (let i = 1; i <= numberOfLetters; i++) {
        const inputField = document.querySelector(
            `#guess-${currentAttempt}-letter-${i}`
        );
        const letter = inputField.value.toLowerCase();
        const letterFromWord = word[i - 1];

        // Game Logic
        if (letter === letterFromWord) {
            inputField.classList.add("in-place");
        } else if (word.includes(letter) & (letter !== "")) {
            inputField.classList.add("not-in-place");
            successGuess = false;
        } else {
            inputField.classList.add("no");
            successGuess = false;
        }
    }
    // Check User If win Or Lose
    if (successGuess) {
        message.innerHTML = `Congrats You Win After ${currentAttempt} Attempt And The Word Is <span>${word}</span>`;
        if (hints === 2) {
            message.innerHTML += `<p>You Didn't Use Any Hint!</p>`;
        }
        // Accesibility
        announceResult(message.innerHTML);
        // Add Disable Class To Divs
        endGame();
    } else {
        // check If there left Tries
        // Disable Lost Try Input
        const lostTry = document.querySelector(`.try-${currentAttempt}`);
        document
            .querySelectorAll(`.try-${currentAttempt} input`)
            .forEach((input) => (input.disabled = true));
        lostTry.classList.add("disabled-inputs");
        // Enable And Focus On next try
        currentAttempt++;
        if (currentAttempt !== 6) {
            const nextTry = document.querySelector(`.try-${currentAttempt}`);
            nextTry.classList.remove("disabled-inputs");
            const nextInputs = document.querySelectorAll(
                `.try-${currentAttempt} input`
            );
            nextInputs.forEach((input) => (input.disabled = false));
            document.querySelector(`.try-${currentAttempt} input`).focus();
        } else {
            message.innerHTML = `You Failed. The Word Is <span>${word}</span> good Luck Next Time.`;
            announceResult(message.innerHTML);
            endGame();
        }
    }
}

function endGame() {
    let allGuess = document.querySelectorAll(".inputs > div");
    allGuess.forEach((Try) => Try.classList.add("disabled-inputs"));
    checkButton.disabled = true;
    hintBtn.disabled = true;
}

window.onload = function () {
    genInputs();
};
