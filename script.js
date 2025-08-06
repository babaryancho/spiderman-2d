const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverContainer = document.getElementById('game-over-container');
const restartButton = document.getElementById('restart-button');
const root = document.documentElement;

const canvasWidth = canvas.width = window.innerWidth;
const canvasHeight = canvas.height = window.innerHeight;

let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let gameOver = false;
let gameSpeed = 4;
let obstacles = [];
let webs = [];
let birds = [];
let frameCount = 0;
let scoreInterval;
let isDay = true;

highScoreElement.textContent = highScore;

const jumpSound = new Audio('https://cdn.freesound.org/previews/242/242730_4284968-lq.mp3');
const gameOverSound = new Audio('https://cdn.freesound.org/previews/219/219243_4062622-lq.mp3');

const player = {
    x: 100,
    y: canvasHeight / 2,
    width: 40,
    height: 30,
    velocityY: 0,
    jumpPower: 9,
    gravity: 0.5
};

function drawPlayer() {
    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.width / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'blue';
    ctx.fillRect(player.x - player.width / 2, player.y, player.width, player.height / 2);

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x + 5, player.y - 5, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x - 5, player.y - 5, 3, 0, Math.PI * 2);
    ctx.fill();
}

function jump() {
    player.velocityY = -player.jumpPower;
    jumpSound.play();
    webs.push({ x: player.x, y: player.y, toX: player.x + 100, toY: 0 });
}

function updatePlayer() {
    player.y += player.velocityY;
    player.velocityY += player.gravity;

    if (player.y > canvasHeight - player.height / 2 || player.y < player.height / 2) {
        gameOver = true;
        gameOverSound.play();
        clearInterval(scoreInterval);
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('highScore', highScore);
            highScoreElement.textContent = highScore;
        }
        gameOverContainer.classList.remove('hidden');
    }
}

function drawWebs() {
    for (const web of webs) {
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(player.x, player.y);
        ctx.lineTo(web.toX, web.toY);
        ctx.stroke();
    }
}

function updateWebs() {
    for (let i = webs.length - 1; i >= 0; i--) {
        const web = webs[i];
        web.toX -= gameSpeed;
        if (web.toX < 0) {
            webs.splice(i, 1);
        }
    }
}

function createObstacle() {
    const gapHeight = 200;
    const minHeight = 50;
    const topPipeHeight = Math.random() * (canvasHeight - gapHeight - minHeight * 2) + minHeight;
    const bottomPipeHeight = canvasHeight - topPipeHeight - gapHeight;

    const topPipe = {
        x: canvasWidth,
        y: 0,
        width: 50,
        height: topPipeHeight,
        type: 'pipe'
    };

    const bottomPipe = {
        x: canvasWidth,
        y: canvasHeight - bottomPipeHeight,
        width: 50,
        height: bottomPipeHeight,
        type: 'pipe'
    };

    obstacles.push(topPipe, bottomPipe);
}

function createBird() {
    const birdY = Math.random() * (canvasHeight - 200) + 100;
    const bird = {
        x: canvasWidth,
        y: birdY,
        width: 30,
        height: 20
    };
    birds.push(bird);
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        obstacle.x -= gameSpeed;

        if (obstacle.x + obstacle.width < 0) {
            obstacles.splice(i, 1);
        }
    }

    if (frameCount % 100 === 0) {
        createObstacle();
        if (frameCount % 500 === 0) {
            gameSpeed += 0.1;
        }
    }

    if (score > 100 && frameCount % 150 === 0) {
        createBird();
    }
}

function drawPipe(obstacle) {
    ctx.fillStyle = getComputedStyle(root).getPropertyValue('--obstacle-color');
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
}

function drawObstacles() {
    for (const obstacle of obstacles) {
        drawPipe(obstacle);
    }
}

function drawBirds() {
    ctx.fillStyle = 'black';
    for (const bird of birds) {
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.width / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

function updateBirds() {
    for (let i = birds.length - 1; i >= 0; i--) {
        const bird = birds[i];
        bird.x -= gameSpeed + 2;

        if (bird.x + bird.width < 0) {
            birds.splice(i, 1);
        }
    }
}

function checkCollision() {
    for (const obstacle of obstacles) {
        if (
            player.x - player.width / 2 < obstacle.x + obstacle.width &&
            player.x + player.width / 2 > obstacle.x &&
            player.y - player.height / 2 < obstacle.y + obstacle.height &&
            player.y + player.height / 2 > obstacle.y
        ) {
            endGame();
        }
    }

    for (const bird of birds) {
        if (
            player.x - player.width / 2 < bird.x + bird.width &&
            player.x + player.width / 2 > bird.x &&
            player.y - player.height / 2 < bird.y + bird.height &&
            player.y + player.height / 2 > bird.y
        ) {
            endGame();
        }
    }
}

function endGame() {
    gameOver = true;
    gameOverSound.play();
    clearInterval(scoreInterval);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
        highScoreElement.textContent = highScore;
    }
    gameOverContainer.classList.remove('hidden');
}

function updateTheme() {
    if (frameCount % 1000 === 0) {
        isDay = !isDay;
        root.style.setProperty('--background-color', isDay ? '#87CEEB' : '#2c3e50');
        root.style.setProperty('--text-color', isDay ? '#333' : '#f0f0f0');
        root.style.setProperty('--player-color', isDay ? '#FFD700' : '#f1c40f');
        root.style.setProperty('--obstacle-color', isDay ? '#FFFFFF' : '#BDC3C7');
    }
}

function gameLoop() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    updatePlayer();
    drawPlayer();

    updateWebs();
    drawWebs();

    updateObstacles();
    drawObstacles();

    updateBirds();
    drawBirds();

    checkCollision();
    updateTheme();

    frameCount++;
    requestAnimationFrame(gameLoop);
}

function startScore() {
    scoreInterval = setInterval(() => {
        score++;
        scoreElement.textContent = score;
    }, 1000);
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        jump();
    }
});

canvas.addEventListener('touchstart', () => {
    jump();
});

restartButton.addEventListener('click', () => {
    gameOver = false;
    score = 0;
    gameSpeed = 4;
    obstacles = [];
    birds = [];
    player.y = canvasHeight / 2;
    player.velocityY = 0;
    isDay = true;
    updateTheme();
    scoreElement.textContent = score;
    gameOverContainer.classList.add('hidden');
    startScore();
    gameLoop();
});

updateTheme();
startScore();
gameLoop();

