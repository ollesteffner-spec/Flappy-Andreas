
//board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//bird
let birdWidth = 42.5; //width/height ratio = 408/228 = 17/12
let birdHeight = 30;
let birdX = boardWidth/8;
let birdY = boardHeight/2;
let birdImg;
let grattisImg;
let gameOverImg;

let bird = {
    x : birdX,
    y : birdY,
    width : birdWidth,
    height : birdHeight
}

//pipes
let pipeArray = [];
let pipesCreated = 0;
let pipeWidth = 64; //width/height ratio = 384/3072 = 1/8
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

//confetti
let confettiWidth = 34*360;
let confettiHeight = 640;
let confettiX = 0;
let confettiY = boardHeight-confettiHeight;
let confettiImg;
let confettiFrameWidth = 360;
let confettiFrameHight = 640;
let temp=1;

//physics
let velocityX = -2; //pipes moving left speed
let velocityY = 0; //bird jump speed
let gravity = 0.4;

let gameOver = false;
let score = 0;
let endTime = 0;
let firstPipeReached = false;

window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d"); //used for drawing on the board
    //draw flappy bird
    // context.fillStyle = "green";
    // context.fillRect(bird.x, bird.y, bird.width, bird.height);

    //load images
    birdImg = new Image();
    birdImg.src = "./flappybird.png";
    
    grattisImg = new Image();
    grattisImg.src = "./Grattis.png";
    
    gameOverImg = new Image();
    gameOverImg.src = "./Game Over.png";
    
    birdImg.onload = function() {
        context.drawImage(birdImg, bird.x, bird.y, bird.width*1.5, bird.height*1.5);
    }

    topPipeImg = new Image();
    topPipeImg.src = "./toppipe.png";

    bottomPipeImg = new Image();
    bottomPipeImg.src = "./bottompipe.png";

    context.fillText("confetti", 5, 160);
    confettiImg = new Image();
    confettiImg.src = "./confetti.png";
    
    
    requestAnimationFrame(update);
    setInterval(placePipes, 1500); //every 1.5 seconds
    document.addEventListener("click", moveBird);
}

function update() {
    requestAnimationFrame(update);
    if (gameOver) {
        return;
    }
    context.clearRect(0, 0, board.width, board.height);

    //bird
    //velocityY += gravity;
    // bird.y += velocityY;
    //bird.y = Math.max(bird.y + velocityY, 0); //apply gravity to current bird.y, limit the bird.y to top of the canvas
    if (score < 7) {
    velocityY += gravity;
    bird.y = Math.max(bird.y + velocityY, 0);
} else {
    velocityY = 0;
    pipeArray = [];
}
    context.drawImage(birdImg, bird.x-16.5, bird.y-11, bird.width*2, bird.height*2);

    if (bird.y > board.height) {
        gameOver = true;
        endTime = Date.now();
    }

    //pipes
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        if (pipe.x <= bird.x + bird.width) {
        firstPipeReached = true;
        }
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5; //0.5 because there are 2 pipes! so 0.5*2 = 1, 1 for each set of pipes
            if (score >= 7 && endTime === 0) {
            endTime = Date.now();
        }
            pipe.passed = true;
        }

        //if (detectCollision(bird, pipe)) {
        if (score < 7 && detectCollision(bird, pipe)) {
        gameOver = true;
        endTime = Date.now();
        }
    }

   
    

    //clear pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift(); //removes first element from the array
    }
    
        //confetti
    if (score>=7){
        if (confettiX<=-confettiWidth){confettiX = 0;} 
        else if (temp<0){confettiX = confettiX-confettiFrameWidth;}
        temp=-temp;
        context.drawImage(confettiImg, confettiX, confettiY, confettiWidth, confettiHeight);
    }
    
    //score
    context.fillStyle = "blue";
    //context.font="30px sans-serif";
    context.font="24px sans-serif";
    //let scoreText = `${score} år`;
    //context.fillText(scoreText, 5, 40);
    let stationer = [
        "Stoppade möbler",
        "Ris och Grenar",
        "Metall",
        "Tryckimpregnerat trä",
        "Brännbart",
        "Elektronik",
        "Farligt avfall",
        "Utfart"
    ];
let station = stationer[Math.min(Math.floor(score), stationer.length - 1)];

// Rita stationsskylten
context.fillStyle = "#17365D";
context.beginPath();
context.roundRect(35, 10, 290, 65, 10);
context.fill();
context.strokeStyle = "white";
context.lineWidth = 3;
context.stroke();
    
// Skriv stationsnamnet
context.fillStyle = "white";
context.font = "bold 22px sans-serif";
context.textAlign = "center";
context.fillText(station, 180, 40);
// Visa framsteg mot utfarten
for (let i = 0; i < 7; i++) {
    context.beginPath();
    context.arc(126 + i * 18, 61, 5, 0, 2 * Math.PI);
    context.fillStyle = i < Math.floor(score) ? "orange" : "white";
    context.fill();
}
    
// Återställ textinställningarna
context.textAlign = "left";
context.fillStyle = "blue";
context.font = "24px sans-serif";

    
if (gameOver && firstPipeReached && score < 7) {
    if (gameOverImg.complete && gameOverImg.naturalWidth > 0) {
        context.drawImage(gameOverImg, 20, 450, 320, 200);
    }
}
if (score >= 7) {
    if (grattisImg.complete && grattisImg.naturalWidth > 0) {
    // Pulserande GRATTIS-skylt
    let puls = 1 + 0.05 * Math.sin(Date.now() / 250);
 
    let bredd = 320 * puls;
    let hojd = 200 * puls;
 
    let x = 180 - bredd / 2;
    let y = 550 - hojd / 2;
 
    context.drawImage(grattisImg, x, y, bredd, hojd);
    }
}

}

function placePipes() {
    if (gameOver || pipesCreated >= 7) {
        return;
    }
    
    pipesCreated++;
    
    //(0-1) * pipeHeight/2.
    // 0 -> -128 (pipeHeight/4)
    // 1 -> -128 - 256 (pipeHeight/4 - pipeHeight/2) = -3/4 pipeHeight
    if(score<=4){
        let randomPipeY;
        let openingSpace;
        let rand =Math.random();
        if ( rand<= 0.7){
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/3;
        }
        else if (rand <= 0.95){
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/4; 
        }
        else {
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/4.5; 
        }
    
        let topPipe = {
            img : topPipeImg,
            x : pipeX,
            y : randomPipeY,
            width : pipeWidth,
            height : pipeHeight,
            passed : false
        }
        pipeArray.push(topPipe);
    
        let bottomPipe = {
            img : bottomPipeImg,
            x : pipeX,
            y : randomPipeY + pipeHeight + openingSpace,
            width : pipeWidth,
            height : pipeHeight,
            passed : false
        }
        pipeArray.push(bottomPipe);
    }
    else{
        let randomPipeY;
        let openingSpace;
        let rand =Math.random();
        if ( rand<= 0.1){
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/3;
        }
        else if (rand <= 0.6){
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/4; 
        }
        else {
            randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
            openingSpace = board.height/4.5; 
        }
    
        let topPipe = {
            img : topPipeImg,
            x : pipeX,
            y : randomPipeY,
            width : pipeWidth,
            height : pipeHeight,
            passed : false
        }
        pipeArray.push(topPipe);
    
        let bottomPipe = {
            img : bottomPipeImg,
            x : pipeX,
            y : randomPipeY + pipeHeight + openingSpace,
            width : pipeWidth,
            height : pipeHeight,
            passed : false
        }
        pipeArray.push(bottomPipe);
    }
}

function moveBird() {
    //jump
    velocityY = -6;

    //reset game
    if (gameOver || score >= 7) {
    if (gameOver && Date.now() - endTime < 2000) return; 
    if (score >= 7 && Date.now() - endTime < 5000) return;
        bird.y = birdY;
        pipeArray = [];
        pipesCreated = 0;
        score = 0;
        gameOver = false;
        endTime = 0;
        firstPipeReached = false;
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&   //a's top left corner doesn't reach b's top right corner
           a.x + a.width > b.x &&   //a's top right corner passes b's top left corner
           a.y < b.y + b.height &&  //a's top left corner doesn't reach b's bottom left corner
           a.y + a.height > b.y;    //a's bottom left corner passes b's top left corner

}







































