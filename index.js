let difficulty = null;
let mode = "time";
let incorrectCount = 0;
let correctCount = 0;
let accuracy = 0;
let wordsPerMinute = 0;
let lastWord = false;
let time = 0;
let wpm = 0;
//Retrieve history from local storage
const history = JSON.parse(localStorage.getItem("history"));
if (history){
    const actual = (history[history.length -1]);
    wpm = actual["WPM"];
    if (wpm){
    document.querySelector(".header .personal_best").textContent = "Personal Best: "+ wpm + " WPM";
    }

}
    

function setDifficulty(difficultyInput) {
    difficulty = difficultyInput;
    //Remove selected class from all buttons
    document.querySelectorAll(".difficulty-select button").forEach(btn => btn.classList.remove("button-selected"));
    //Add selected class to the clicked button
    document.querySelector(".btn-" + difficultyInput).classList.add("button-selected");
    //Call choosePassage to update passage
    choosePassage();

}

//function to set mode
function setMode(modeInput) {
    mode = modeInput;
    document.querySelectorAll(".mode-select button").forEach(btn => btn.classList.remove("button-selected"));
    document.querySelector("." + modeInput + "-mode").classList.add("button-selected");
}

let passage = "";
//function to choose a random passage based on difficulty
function choosePassage(){
    // Restarts timer if it is running
    if (timer !== null) {
        restartTime(timer);
    }
    //Restart current Index
    currentIndex = 0;
    //Random selection of passage
    let random = Math.floor(Math.random() * 10 + 1);
    let settings = {};
    //Fetch data from JSON file
    fetch('./data.json')
        .then(response => response.json())
        .then(data => {
            settings = data;
            passage = settings[difficulty][random - 1].text;
            document.querySelector(".passage-text").textContent = passage;
            document.querySelector(".passage-text").classList.add("blurry");
            document.querySelector(".overlay").classList.remove("hidden");
            document.querySelector(".restart").classList.add("hidden");
            renderPassage();
            enableStartListener();
        })
    
        
    

}
//Function to start the test with by clicking on button
function startWithButton(){
    start();
}

//Function to enable start listener by clicking on main page
function enableStartListener(){
    const mainPage = document.querySelector(".main-page");
    if (!mainPage) return;
    mainPage.addEventListener("click", start, {once: true});
}

document.addEventListener("keydown",checkLetter);

//Initialize start Listener
enableStartListener();


let timer;
//Function to start the timer and remove overlay button
function start(){
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
    document.querySelector(".overlay").classList.add("hidden");
    document.querySelector(".passage-text").classList.remove("blurry");
    document.querySelector(".restart").classList.remove("hidden");
    //Highlight first letter
    spans[0].classList.add("currentLetter");
    //Code to start timer based on mode
    if (mode === "time"){
        let elapsedTime = 0;
        time = 60;
        timer = setInterval(() => {
            time--;
            elapsedTime++;
            document.querySelector(".time").textContent = "Time: 0:"+ (time < 10 ? "0" : "") + time + "";
            checkRealTimeStats(elapsedTime);
            

            if (time < 1 || lastWord){
                clearInterval(timer);
                enableStartListener();
                checkStats(elapsedTime);
                window.location.replace("results.html");
                time = 60;
                



            } }, 1000);
    }
    //Passage Mode
    else {
        time = 0;
        timer = setInterval(() => {
            time++;
            const mins = Math.floor(time / 60);
            const secs = time % 60;
            document.querySelector(".time").textContent = "Time: " + mins + ":" + (secs < 10 ? "0" : "") + secs;
            checkRealTimeStats(time);
            if (lastWord){
                clearInterval(timer);
                enableStartListener();
                checkStats();
                window.location.replace("results.html");
                
            } }, 1000);
    }
    
}
let currentIndex = 0;
let container = document.querySelector(".passage-text");
let spans = [];
let span = null;

//Function to render passage with spans
function renderPassage(){
    container = document.querySelector(".passage-text");
    container.innerHTML = "";
    spans = [];
    passage.split("").forEach(char =>{
        span = document.createElement("span");
        span.textContent = char;
        spans.push(span);
        container.appendChild(span);
    })
    
    
}

//Function to check correct letter in word
function checkLetter(e){
    if (!document.querySelector(".overlay").classList.contains("hidden") || e.key ==="CapsLock" || e.key ==="Shift"
    ||e.key ==="Alt" ){
        return;
    }
    const letter = e.key;

    //Handling case when backspace is pressed
    if (letter === "Backspace"){
        if (currentIndex === 0){
            return;
        }
        spans[currentIndex].classList.remove("currentLetter");
        currentIndex--;
        spans[currentIndex].classList.remove("correctLetter","incorrectLetter");
        spans[currentIndex].classList.add("currentLetter");
        return; 
    }
    spans[currentIndex].classList.remove("currentLetter");

    if (letter === passage[currentIndex]){
       spans[currentIndex].classList.add("correctLetter");
       spans[currentIndex].classList.add("correctCounter");
       //Check space to count words
       if (letter === " ") {
        spans[currentIndex].classList.add("spaceCounter");
       }
       currentIndex++;
    }
    else {
        spans[currentIndex].classList.add("incorrectLetter");
        spans[currentIndex].classList.add("errorCounter");
        currentIndex++;
    }
    //Counting correct and incorrect letters to display WPM and accuracy
       incorrectCount = document.querySelectorAll(".errorCounter").length;
       correctCount = document.querySelectorAll(".correctCounter").length;
    if (currentIndex >= spans.length){
        lastWord = true;
        return;
    }
    CurrentLetter();

}

function CurrentLetter(){
    spans[currentIndex].classList.add("currentLetter");
}

//Function to restart time display
function restartTime(){
    clearInterval(timer);
    
    if (mode === "time"){
        document.querySelector(".time").textContent = "Time: 1:00";
    }
    else{
        document.querySelector(".time").textContent = "Time: 0:00";
}
}

//Function to restart the test
function restartTest(){
    choosePassage();
    
}
//Function to display stats after the test is finished
function checkStats(elapsedTime){
    incorrectCount = document.querySelectorAll(".errorCounter").length;
    correctCount = document.querySelectorAll(".correctCounter").length;
    accuracy = ((correctCount / (correctCount + incorrectCount)) * 100).toFixed(2);
    wordsPerMinute = (((document.querySelectorAll(".correctCounter").length )/5 )/elapsedTime)*60;
    let finalWordsPerMinute = Math.round(wordsPerMinute);
    //Store stats in local storage
    const history = JSON.parse(localStorage.getItem("history")) || [];
    history.push({
        WPM: finalWordsPerMinute,
        accuracy: accuracy,
        correctCount: correctCount,
        incorrectCount: incorrectCount,
        date : Date.now()
    });
    localStorage.setItem("history", JSON.stringify(history));
    
}

//Function to display stats in real time
function checkRealTimeStats(elapsedTime){
    if (correctCount + incorrectCount > 0){
        accuracy = ((correctCount / (correctCount + incorrectCount)) * 100).toFixed(2);
        if (elapsedTime <= 0) {
            wordsPerMinute = 0;
            return;
        }
        wordsPerMinute = (((document.querySelectorAll(".correctCounter").length )/5 )/elapsedTime)*60; 
        let finalWordsPerMinute = Math.floor(wordsPerMinute);
        
        document.querySelector(".stats .wpm").textContent = "WPM: " + finalWordsPerMinute;
        document.querySelector(".stats .accuracy").textContent = "Accuracy: " + accuracy + "%";
    }
}

