function getStats(){
    const history = JSON.parse(localStorage.getItem("history"));
    console.log(history);
    const actual = (history[history.length -1]);
    
    let best = true;
    history.forEach(element => {
        if (( element["accuracy"] > actual["accuracy"]) || (element["WPM"] > actual["WPM"]))
         { 
            
            console.log(element);
           
            console.log(actual);
            
            best = false;

    }
    });
    if (best && history.length >1){
        console.log("New Personal Best!");
        document.querySelector(".img-result").innerHTML = "<img src='./assets/images/icon-new-pb.svg' alt='Trophy Image'>";
        document.querySelector(".text-motivational h1").textContent = "New Personal Best!";
        document.querySelector(".text-motivational p").textContent = "You're improving your typing skills!";
    }
    else if (history.length === 1){
        document.querySelector(".text-motivational h1").textContent = "Baseline established!";
        document.querySelector(".text-motivational p").textContent = "You've set the bar. Now the real challenge begins- time to beat it!";
    }
    
    
    
    let wpm = actual["WPM"];
    let accuracy = actual["accuracy"];
    let correctCount = actual["correctCount"];
    let incorrectCount = actual["incorrectCount"];

    document.querySelector(".header .personal_best").textContent = "Personal Best: "+ wpm + " WPM";
    document.querySelector(".final-wpm .var").textContent =  wpm;
    document.querySelector(".final-accuracy .var").textContent = accuracy+ "%";
    if (accuracy > 99.99){
        document.querySelector(".final-accuracy .var").classList.add("perfectScore");
    }
    else{
        document.querySelector(".final-accuracy .var").classList.add("imperfectScore");
    }
    document.querySelector(".final-correct .correct").textContent = correctCount;
    document.querySelector(".final-correct .incorrect").textContent = incorrectCount;
    

}
getStats();