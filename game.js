// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const bgMusic = document.getElementById('bgMusic');

// Set initial volume
bgMusic.volume = 0.3;

// Game variables
let gameStarted = false;
let gameActive = false;
let birdY = canvas.height / 2;
let birdX = 50;
let birdVelocity = 0;
const birdRadius = 15;
const gravity = 0.4;
const flapPower = -9;
let score = 0;
let gameTime = 0;
let milestoneShown = false;
let candlesBlown = false;

// Pipes and obstacles
let pipes = [];
const pipeGap = 190;      // trước 120, giờ gap to hơn cho dễ chui
const pipeWidth = 50;
const pipeDistance = 220; // dùng làm khoảng cách ngang “mềm”
let frameCount = 0;

// Decoration elements
let balloons = [];
let confetti = [];
let cakes = [];

// Bird particle system
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.color = color;
        this.life = 255;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 8;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life / 255;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Balloon class for decoration
class Balloon {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vy = Math.random() * 0.5 + 0.2;
        this.radius = Math.random() * 5 + 5;
        this.color = ['#FF69B4', '#FFB6C1', '#FF1493', '#FF00FF'][Math.floor(Math.random() * 4)];
    }

    update() {
        this.y -= this.vy;
        if (this.y < -20) this.y = canvas.height + 20;
    }

    draw(ctx) {
        // Balloon
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // String
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.radius);
        ctx.lineTo(this.x, this.y + this.radius + 20);
        ctx.stroke();
    }
}

// Cake class for pipe decoration
class Cake {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 30;
    }

    draw(ctx) {
        // Cake body (light blue)
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Cake layers
        ctx.fillStyle = '#4DB8FF';
        ctx.fillRect(this.x, this.y + 10, this.width, 5);
        
        // Frosting
        ctx.fillStyle = '#FFB6C1';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y - 10);
        ctx.lineTo(this.x, this.y + 5);
        ctx.lineTo(this.x + this.width, this.y + 5);
        ctx.fill();
        
        // Candles
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + 10 + i * 10, this.y - 8, 2, 8);
            ctx.fillStyle = '#FF6347';
            ctx.beginPath();
            ctx.arc(this.x + 11 + i * 10, this.y - 8, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Initialize balloons
function initializeBalloons() {
    balloons = [];
    for (let i = 0; i < 5; i++) {
        balloons.push(new Balloon());
    }
}

// Draw bird with blue birthday theme
function drawBird() {
    ctx.save();
    
    // Bird body (light blue)
    ctx.fillStyle = '#1E90FF';
    ctx.beginPath();
    ctx.arc(birdX, birdY, birdRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Blue party hat
    ctx.fillStyle = '#4169E1';
    ctx.beginPath();
    ctx.moveTo(birdX - 12, birdY - 12);
    ctx.lineTo(birdX - 5, birdY - 25);
    ctx.lineTo(birdX + 12, birdY - 12);
    ctx.fill();
    
    // Hat pom-pom
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(birdX - 5, birdY - 27, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye white
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(birdX + 5, birdY - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye pupil
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(birdX + 6, birdY - 4, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Smile
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(birdX + 2, birdY + 2, 4, 0, Math.PI);
    ctx.stroke();
    
    // Beak
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(birdX + 12, birdY);
    ctx.lineTo(birdX + 18, birdY - 2);
    ctx.lineTo(birdX + 12, birdY + 2);
    ctx.fill();
    
    ctx.restore();
}

// Draw pipes with cake decorations
function drawPipes() {
    pipes.forEach(pipe => {
        // Top pipe (blue)
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        
        // Bottom pipe (blue)
        ctx.fillRect(pipe.x, pipe.topHeight + pipeGap, pipeWidth, canvas.height - pipe.topHeight - pipeGap);
        
        // Pipe decorations (borders)
        ctx.strokeStyle = '#1E90FF';
        ctx.lineWidth = 3;
        ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        ctx.strokeRect(pipe.x, pipe.topHeight + pipeGap, pipeWidth, canvas.height - pipe.topHeight - pipeGap);
        
        // Cake decorations on pipes
        if (pipe.cake) {
            pipe.cake.draw(ctx);
        }
    });
}

// Draw background decorations
function drawDecorations() {
    // Draw balloons
    balloons.forEach(balloon => {
        balloon.update();
        balloon.draw(ctx);
    });
    
    // Draw confetti/particles
    confetti = confetti.filter(p => p.life > 0);
    confetti.forEach(p => {
        p.update();
        p.draw(ctx);
    });
    
    // Draw birthday text occasionally
    if (frameCount % 60 === 0) {
        ctx.save();
        ctx.font = 'bold 20px Arial';
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.textAlign = 'center';
        const texts = ['🎂', '🎉', '🎈', '🎊'];
        ctx.fillText(texts[frameCount % 4], Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.restore();
    }
}

// Create pipes
function createPipe() {
    const minHeight = 50;
    const maxHeight = canvas.height - pipeGap - 50;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    const pipe = {
        x: canvas.width,
        topHeight: topHeight,
        passed: false
    };
    
    // Add cake decoration randomly
    if (Math.random() > 0.5) {
        const cakeY = topHeight - 30;
        pipe.cake = new Cake(pipe.x + 5, cakeY);
    }
    
    pipes.push(pipe);
}

// Draw ground and sky
function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw clouds
    drawClouds();
}

// Draw decorative clouds
function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(100, 80, 25, 0, Math.PI * 2);
    ctx.arc(130, 70, 30, 0, Math.PI * 2);
    ctx.arc(160, 80, 25, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(300, 150, 20, 0, Math.PI * 2);
    ctx.arc(330, 140, 25, 0, Math.PI * 2);
    ctx.arc(360, 150, 20, 0, Math.PI * 2);
    ctx.fill();
}

// Update game
function update() {
    if (!gameActive) return;
    
    // Update game time
    gameTime++;
    
    // Bird physics
    birdVelocity += gravity;
    birdY += birdVelocity;
    
    // Game over if bird hits ground or ceiling
    if (birdY + birdRadius >= canvas.height || birdY - birdRadius <= 0) {
        endGame();
        return;
    }
    
    // Pipe movement (1.0x normal speed)
    pipes.forEach(pipe => {
        pipe.x -= 2.4;
        
        // Check collision with pipe
        if (birdX + birdRadius > pipe.x && birdX - birdRadius < pipe.x + pipeWidth) {
            if (birdY - birdRadius < pipe.topHeight || birdY + birdRadius > pipe.topHeight + pipeGap) {
                endGame();
                return;
            }
        }
        
        // Score point when passing pipe
        if (pipe.x + pipeWidth < birdX && !pipe.passed) {
            pipe.passed = true;
            score++;
            createParticles(birdX, birdY, '#FFD700');
            document.getElementById('scoreDisplay').textContent = 'Score: ' + score;
        }
    });
    
    // Remove off-screen pipes
    pipes = pipes.filter(pipe => pipe.x > -pipeWidth);
    
    // Create new pipes
    if (frameCount % 150 === 0) {   // trước 100, giờ 150 → thưa hơn
    createPipe();
    }
    
    frameCount++;
    
    // Check if player survived 34 seconds to trigger victory milestone
    if (gameTime === 2040 && !milestoneShown) { // 2040 frames ≈ 34 seconds at 60fps
        showMilestoneCard();
    }
}

// Create particle effects
function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        confetti.push(new Particle(x, y, color));
    }
}

function draw() {
    drawBackground();
    drawDecorations();
    drawPipes();
    drawBird();

    // Chỉ update game khi đang chơi
    if (gameActive) {
        update();
    }

    // Lúc nào cũng lặp 1 vòng duy nhất
    requestAnimationFrame(draw);
}


// Cake candles drawing for milestone card
let candleStates = [false, false, false]; // Track if each candle is blown out

function drawCakesWithCandles(canvasElement) {
    const cakeCtx = canvasElement.getContext('2d');
    const width = canvasElement.width;
    const height = canvasElement.height;
    
    cakeCtx.clearRect(0, 0, width, height);
    
    // Draw one large fancy birthday cake
    const cakeX = width / 2 - 60;
    const cakeY = height - 120;
    const cakeWidth = 120;
    const cakeHeight = 100;
    
    // Cake shadow
    cakeCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    cakeCtx.beginPath();
    cakeCtx.ellipse(width / 2, cakeY + cakeHeight + 10, 70, 15, 0, 0, Math.PI * 2);
    cakeCtx.fill();
    
    // Bottom cake layer (chocolate)
    cakeCtx.fillStyle = '#8B6F47';
    cakeCtx.fillRect(cakeX, cakeY + 40, cakeWidth, 30);
    cakeCtx.strokeStyle = '#654321';
    cakeCtx.lineWidth = 2;
    cakeCtx.strokeRect(cakeX, cakeY + 40, cakeWidth, 30);
    
    // Middle cake layer (vanilla)
    cakeCtx.fillStyle = '#F5DEB3';
    cakeCtx.fillRect(cakeX + 5, cakeY + 20, cakeWidth - 10, 25);
    cakeCtx.strokeStyle = '#D2B48C';
    cakeCtx.lineWidth = 2;
    cakeCtx.strokeRect(cakeX + 5, cakeY + 20, cakeWidth - 10, 25);
    
    // Top cake layer (pink)
    cakeCtx.fillStyle = '#FFB6D9';
    cakeCtx.fillRect(cakeX + 10, cakeY, cakeWidth - 20, 25);
    cakeCtx.strokeStyle = '#FF69B4';
    cakeCtx.lineWidth = 2;
    cakeCtx.strokeRect(cakeX + 10, cakeY, cakeWidth - 20, 25);
    
    // Frosting decoration on top
    cakeCtx.fillStyle = '#FFD9E8';
    cakeCtx.beginPath();
    cakeCtx.moveTo(cakeX + cakeWidth / 2, cakeY - 20);
    cakeCtx.lineTo(cakeX + 5, cakeY + 5);
    cakeCtx.lineTo(cakeX + cakeWidth - 5, cakeY + 5);
    cakeCtx.fill();
    
    // Cream swirls on sides
    cakeCtx.fillStyle = '#FFE4F0';
    for (let i = 0; i < 3; i++) {
        cakeCtx.beginPath();
        cakeCtx.arc(cakeX + 15 + i * 45, cakeY + 30, 8, 0, Math.PI * 2);
        cakeCtx.fill();
    }
    
    // Draw candles
    const candlePositions = [
        { x: width / 2 - 30, label: 0 },
        { x: width / 2, label: 1 },
        { x: width / 2 + 30, label: 2 }
    ];
    
    candlePositions.forEach(pos => {
        const candleX = pos.x;
        const candleY = cakeY - 25;
        const idx = pos.label;
        
        if (!candleStates[idx]) {
            // Candle stick
            cakeCtx.fillStyle = '#FFD700';
            cakeCtx.fillRect(candleX - 2, candleY, 4, 25);
            
            // Flame - orange base
            cakeCtx.fillStyle = '#FF4500';
            cakeCtx.beginPath();
            cakeCtx.arc(candleX, candleY - 3, 4, 0, Math.PI * 2);
            cakeCtx.fill();
            
            // Flame - yellow highlight
            cakeCtx.fillStyle = '#FFD700';
            cakeCtx.beginPath();
            cakeCtx.arc(candleX, candleY - 4, 2, 0, Math.PI * 2);
            cakeCtx.fill();
            
            // Inner yellow
            cakeCtx.fillStyle = '#FFFF00';
            cakeCtx.beginPath();
            cakeCtx.arc(candleX, candleY - 5, 1, 0, Math.PI * 2);
            cakeCtx.fill();
        } else {
            // Blown out candle
            cakeCtx.fillStyle = '#808080';
            cakeCtx.fillRect(candleX - 2, candleY, 4, 25);
            
            // Smoke
            cakeCtx.fillStyle = 'rgba(150, 150, 150, 0.3)';
            cakeCtx.beginPath();
            cakeCtx.arc(candleX - 3, candleY - 8, 3, 0, Math.PI * 2);
            cakeCtx.fill();
            cakeCtx.beginPath();
            cakeCtx.arc(candleX + 3, candleY - 6, 2.5, 0, Math.PI * 2);
            cakeCtx.fill();
        }
    });
}

// Show milestone card
function showMilestoneCard() {
    milestoneShown = true;
    gameActive = false; // Pause the game
    bgMusic.pause();
    document.getElementById('milestoneCard').style.display = 'block';
    document.getElementById('overlay').style.display = 'block';
    
    const cakeCanvas = document.getElementById('blowCakesCanvas');
    drawCakesWithCandles(cakeCanvas);
    
    // Handle candle clicking
    cakeCanvas.addEventListener('click', (e) => {
        const rect = cakeCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Candle positions (same as drawing)
        const width = cakeCanvas.width;
        const height = cakeCanvas.height;
        const cakeY = height - 120;
        
        const candlePositions = [
            { x: width / 2 - 30, label: 0 },
            { x: width / 2, label: 1 },
            { x: width / 2 + 30, label: 2 }
        ];
        
        candlePositions.forEach(pos => {
            const candleX = pos.x;
            const candleY = cakeY - 25;
            const idx = pos.label;
            
            // Check if click is near candle (larger click area for easier interaction)
            if (Math.abs(x - candleX) < 12 && Math.abs(y - candleY) < 18 && !candleStates[idx]) {
                candleStates[idx] = true;
                drawCakesWithCandles(cakeCanvas);
                createBlowEffect(candleX + rect.left, candleY + rect.top);
                
                // Check if all candles are blown
                if (candleStates.every(state => state)) {
                    setTimeout(() => {
                        closeMilestoneCard();
                    }, 1500);
                }
            }
        });
    });
}

// Create blow effect particles
function createBlowEffect(x, y) {
    // Create wind/smoke particles
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = '6px';
        particle.style.height = '6px';
        particle.style.backgroundColor = '#FFD700';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '1002';
        particle.style.opacity = '1';
        document.body.appendChild(particle);
        
        const angle = (Math.PI * 2 * i) / 15;
        const velocity = 2 + Math.random() * 3;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 1;
        
        let posX = x;
        let posY = y;
        const duration = 800;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < duration) {
                posX += vx;
                posY += vy;
                particle.style.left = posX + 'px';
                particle.style.top = posY + 'px';
                particle.style.opacity = 1 - elapsed / duration;
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        animate();
    }
}

// Close milestone card and show victory screen
function closeMilestoneCard() {
    document.getElementById('milestoneCard').style.display = 'none';
    candleStates = [false, false, false];
    // Show victory modal
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverModal').style.display = 'block';
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.key === ' ') && gameActive) {
        e.preventDefault();
        birdVelocity = flapPower;
        createParticles(birdX, birdY, '#1E90FF');
    }
});

canvas.addEventListener('click', () => {
    if (gameActive) {
        birdVelocity = flapPower;
        createParticles(birdX, birdY, '#1E90FF');
    }
});

// Touch support for mobile
document.addEventListener('touchstart', () => {
    if (gameActive) {
        birdVelocity = flapPower;
        createParticles(birdX, birdY, '#1E90FF');
    }
});

// Start game function
function startGame() {
    document.getElementById('birthdayCard').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
    gameStarted = true;
    gameActive = true;
    birdY = canvas.height / 2;
    birdVelocity = 0;
    score = 0;
    pipes = [];
    frameCount = 0;
    gameTime = 0;
    milestoneShown = false;
    candlesBlown = false;
    document.getElementById('scoreDisplay').textContent = 'Score: 0';
    initializeBalloons();
    
        // Play background music
    bgMusic.currentTime = 0;
    bgMusic.play().catch(err => console.log('Audio playback failed:', err));
}

// End game function
function endGame() {
    gameActive = false;
    bgMusic.pause();
    document.getElementById('lossScore').textContent = score;
    document.getElementById('lossModal').style.display = 'block';
    document.getElementById('overlay').style.display = 'block';
}

// Restart game function
function restartGame() {
    document.getElementById('gameOverModal').style.display = 'none';
    document.getElementById('lossModal').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
    startGame();
}

// Initial draw
initializeBalloons();
draw();
