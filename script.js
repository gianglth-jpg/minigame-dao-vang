class GoldMinerGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.gameState = 'ready'; // ready, playing, paused, gameOver
        this.score = 0;
        this.target = 650;
        this.timeLeft = 60;
        this.level = 1;
        
        // Miner properties
        this.miner = {
            x: 400,
            y: 80,
            hookAngle: 0,
            hookSpeed: 0.02,
            hookDirection: 1
        };
        
        // Hook properties
        this.hook = {
            x: 400,
            y: 80,
            length: 50,
            maxLength: 500,
            angle: 0,
            speed: 2,
            state: 'swinging', // swinging, extending, retracting, pulling
            attachedObject: null
        };
        
        // Game objects
        this.objects = [];
        this.particles = [];
        
        // Initialize
        this.init();
        this.setupEventListeners();
        this.generateObjects();
        this.gameLoop();
    }
    
    init() {
        // Update UI
        this.updateUI();
        
        // Draw initial state
        this.draw();
    }
    
    setupEventListeners() {
        // Click to shoot hook
        this.canvas.addEventListener('click', () => this.shootHook());
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.shootHook();
            }
        });
        
        // Control buttons
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.resetGame());
    }
    
    generateObjects() {
        this.objects = [];
        
        // Generate gold nuggets
        for (let i = 0; i < 8; i++) {
            this.objects.push({
                type: 'gold_small',
                x: Math.random() * 700 + 50,
                y: Math.random() * 300 + 200,
                width: 25,
                height: 25,
                value: 50,
                weight: 1,
                color: '#FFD700'
            });
        }
        
        // Generate medium gold
        for (let i = 0; i < 4; i++) {
            this.objects.push({
                type: 'gold_medium',
                x: Math.random() * 700 + 50,
                y: Math.random() * 300 + 250,
                width: 35,
                height: 35,
                value: 100,
                weight: 2,
                color: '#FFA500'
            });
        }
        
        // Generate large gold
        for (let i = 0; i < 2; i++) {
            this.objects.push({
                type: 'gold_large',
                x: Math.random() * 600 + 100,
                y: Math.random() * 200 + 350,
                width: 50,
                height: 50,
                value: 250,
                weight: 4,
                color: '#FF8C00'
            });
        }
        
        // Generate diamonds
        for (let i = 0; i < 2; i++) {
            this.objects.push({
                type: 'diamond',
                x: Math.random() * 600 + 100,
                y: Math.random() * 150 + 400,
                width: 30,
                height: 30,
                value: 500,
                weight: 1,
                color: '#00FFFF'
            });
        }
        
        // Generate rocks
        for (let i = 0; i < 5; i++) {
            this.objects.push({
                type: 'rock',
                x: Math.random() * 700 + 50,
                y: Math.random() * 300 + 200,
                width: 40,
                height: 40,
                value: 10,
                weight: 8,
                color: '#696969'
            });
        }
        
        // Generate dynamite
        this.objects.push({
            type: 'dynamite',
            x: Math.random() * 400 + 200,
            y: Math.random() * 100 + 450,
            width: 25,
            height: 40,
            value: 0,
            weight: 1,
            color: '#FF4500'
        });
    }
    
    startGame() {
        if (this.gameState === 'ready' || this.gameState === 'gameOver') {
            this.gameState = 'playing';
            this.startTimer();
        }
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
        }
    }
    
    resetGame() {
        this.gameState = 'ready';
        this.score = 0;
        this.timeLeft = 60;
        this.hook.state = 'swinging';
        this.hook.length = 50;
        this.hook.attachedObject = null;
        this.hook.angle = 0;
        this.miner.hookAngle = 0;
        this.particles = [];
        
        document.getElementById('gameOverModal').classList.add('hidden');
        this.generateObjects();
        this.updateUI();
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            if (this.gameState === 'playing') {
                this.timeLeft--;
                this.updateUI();
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }
        }, 1000);
    }
    
    shootHook() {
        if (this.gameState === 'playing' && this.hook.state === 'swinging') {
            this.hook.state = 'extending';
            this.hook.angle = this.miner.hookAngle;
        }
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.updateHook();
        this.updateParticles();
        this.checkCollisions();
    }
    
    updateHook() {
        switch (this.hook.state) {
            case 'swinging':
                // Swing the hook
                this.miner.hookAngle += this.miner.hookSpeed * this.miner.hookDirection;
                if (this.miner.hookAngle > Math.PI / 3) {
                    this.miner.hookDirection = -1;
                } else if (this.miner.hookAngle < -Math.PI / 3) {
                    this.miner.hookDirection = 1;
                }
                
                // Update hook display position
                this.hook.x = this.miner.x + Math.sin(this.miner.hookAngle) * this.hook.length;
                this.hook.y = this.miner.y + Math.cos(this.miner.hookAngle) * this.hook.length;
                break;
                
            case 'extending':
                // Extend the hook
                this.hook.length += this.hook.speed * 2;
                this.hook.x = this.miner.x + Math.sin(this.hook.angle) * this.hook.length;
                this.hook.y = this.miner.y + Math.cos(this.hook.angle) * this.hook.length;
                
                // Check if hook hit bottom or max length
                if (this.hook.y >= this.canvas.height - 10 || this.hook.length >= this.hook.maxLength) {
                    this.hook.state = 'retracting';
                }
                break;
                
            case 'retracting':
            case 'pulling':
                // Retract the hook
                let speed = this.hook.state === 'pulling' && this.hook.attachedObject ? 
                           this.hook.speed / this.hook.attachedObject.weight : this.hook.speed;
                           
                this.hook.length -= speed;
                this.hook.x = this.miner.x + Math.sin(this.hook.angle) * this.hook.length;
                this.hook.y = this.miner.y + Math.cos(this.hook.angle) * this.hook.length;
                
                // Update attached object position
                if (this.hook.attachedObject) {
                    this.hook.attachedObject.x = this.hook.x - this.hook.attachedObject.width / 2;
                    this.hook.attachedObject.y = this.hook.y - this.hook.attachedObject.height / 2;
                }
                
                // Check if hook returned
                if (this.hook.length <= 50) {
                    if (this.hook.attachedObject) {
                        this.collectObject(this.hook.attachedObject);
                    }
                    this.hook.state = 'swinging';
                    this.hook.length = 50;
                    this.hook.attachedObject = null;
                    this.miner.hookAngle = 0;
                }
                break;
        }
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1; // gravity
            particle.life--;
            return particle.life > 0;
        });
    }
    
    checkCollisions() {
        if (this.hook.state !== 'extending') return;
        
        for (let obj of this.objects) {
            if (this.isColliding(this.hook, obj)) {
                this.hook.attachedObject = obj;
                this.hook.state = 'pulling';
                
                // Create particles for visual effect
                this.createParticles(obj.x + obj.width / 2, obj.y + obj.height / 2, obj.color);
                break;
            }
        }
    }
    
    isColliding(hook, obj) {
        return hook.x >= obj.x && 
               hook.x <= obj.x + obj.width && 
               hook.y >= obj.y && 
               hook.y <= obj.y + obj.height;
    }
    
    collectObject(obj) {
        // Remove from objects array
        this.objects = this.objects.filter(o => o !== obj);
        
        if (obj.type === 'dynamite') {
            // Dynamite destroys nearby objects
            this.explode(obj.x, obj.y);
        } else {
            this.score += obj.value;
            this.createParticles(this.miner.x, this.miner.y, obj.color);
        }
        
        this.updateUI();
        
        // Check win condition
        if (this.score >= this.target) {
            this.endGame(true);
        }
    }
    
    explode(x, y) {
        // Create explosion particles
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                color: '#FF4500'
            });
        }
        
        // Destroy nearby objects
        this.objects = this.objects.filter(obj => {
            const distance = Math.sqrt((obj.x - x) ** 2 + (obj.y - y) ** 2);
            if (distance < 100) {
                this.score += obj.value;
                return false;
            }
            return true;
        });
    }
    
    createParticles(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 20,
                color: color
            });
        }
    }
    
    endGame(won = false) {
        this.gameState = 'gameOver';
        clearInterval(this.timer);
        
        const modal = document.getElementById('gameOverModal');
        const title = document.getElementById('gameOverTitle');
        const message = document.getElementById('gameOverMessage');
        const result = document.getElementById('gameOverResult');
        const finalScore = document.getElementById('finalScore');
        
        finalScore.textContent = this.score;
        
        if (won) {
            title.textContent = 'Chúc Mừng!';
            message.innerHTML = `Bạn đã hoàn thành mục tiêu!<br>Thu thập được $${this.score}`;
            result.textContent = 'THẮNG!';
            result.className = 'result success';
        } else {
            title.textContent = 'Hết Giờ!';
            message.innerHTML = `Bạn cần $${this.target} nhưng chỉ thu thập được $${this.score}`;
            result.textContent = 'THUA!';
            result.className = 'result failure';
        }
        
        modal.classList.remove('hidden');
    }
    
    updateUI() {
        document.getElementById('money').textContent = `$${this.score}`;
        document.getElementById('target').textContent = `$${this.target}`;
        document.getElementById('time').textContent = `${this.timeLeft}s`;
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background layers
        this.drawBackground();
        
        // Draw miner
        this.drawMiner();
        
        // Draw hook and line
        this.drawHook();
        
        // Draw objects
        this.drawObjects();
        
        // Draw particles
        this.drawParticles();
        
        // Draw UI overlay
        this.drawUIOverlay();
    }
    
    drawBackground() {
        // Sky
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, 150);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#F4E4BC');
        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, 150);
        
        // Ground layers
        const groundGradient = this.ctx.createLinearGradient(0, 150, 0, this.canvas.height);
        groundGradient.addColorStop(0, '#F4E4BC');
        groundGradient.addColorStop(0.3, '#DEB887');
        groundGradient.addColorStop(0.6, '#CD853F');
        groundGradient.addColorStop(0.8, '#8B4513');
        groundGradient.addColorStop(1, '#654321');
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, 150, this.canvas.width, this.canvas.height - 150);
        
        // Draw some ground details
        this.ctx.fillStyle = 'rgba(101, 67, 33, 0.3)';
        for (let i = 0; i < 20; i++) {
            const x = (i * 40) % this.canvas.width;
            const y = 150 + (i * 23) % 300;
            this.ctx.fillRect(x, y, 30, 3);
        }
    }
    
    drawMiner() {
        // Miner platform
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(this.miner.x - 50, this.miner.y - 20, 100, 20);
        
        // Miner body
        this.ctx.fillStyle = '#4169E1';
        this.ctx.fillRect(this.miner.x - 15, this.miner.y - 60, 30, 40);
        
        // Miner head
        this.ctx.fillStyle = '#FDBCB4';
        this.ctx.beginPath();
        this.ctx.arc(this.miner.x, this.miner.y - 70, 15, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Miner hat
        this.ctx.fillStyle = '#B8860B';
        this.ctx.fillRect(this.miner.x - 18, this.miner.y - 85, 36, 15);
        
        // Hat lamp
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.miner.x, this.miner.y - 78, 5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawHook() {
        // Draw line from miner to hook
        this.ctx.strokeStyle = '#654321';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(this.miner.x, this.miner.y - 40);
        this.ctx.lineTo(this.hook.x, this.hook.y);
        this.ctx.stroke();
        
        // Draw hook
        this.ctx.fillStyle = '#C0C0C0';
        this.ctx.beginPath();
        this.ctx.arc(this.hook.x, this.hook.y, 8, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Hook claw
        this.ctx.strokeStyle = '#C0C0C0';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.arc(this.hook.x, this.hook.y + 5, 6, 0, Math.PI);
        this.ctx.stroke();
    }
    
    drawObjects() {
        for (let obj of this.objects) {
            if (obj === this.hook.attachedObject) continue; // Don't draw attached object separately
            
            this.ctx.fillStyle = obj.color;
            
            switch (obj.type) {
                case 'gold_small':
                case 'gold_medium':
                case 'gold_large':
                    // Draw gold nugget
                    this.ctx.beginPath();
                    this.ctx.arc(obj.x + obj.width/2, obj.y + obj.height/2, obj.width/2, 0, Math.PI * 2);
                    this.ctx.fill();
                    // Add shine
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    this.ctx.beginPath();
                    this.ctx.arc(obj.x + obj.width/3, obj.y + obj.height/3, obj.width/4, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
                    
                case 'diamond':
                    // Draw diamond shape
                    this.ctx.beginPath();
                    this.ctx.moveTo(obj.x + obj.width/2, obj.y);
                    this.ctx.lineTo(obj.x + obj.width, obj.y + obj.height/2);
                    this.ctx.lineTo(obj.x + obj.width/2, obj.y + obj.height);
                    this.ctx.lineTo(obj.x, obj.y + obj.height/2);
                    this.ctx.closePath();
                    this.ctx.fill();
                    // Add sparkle
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    this.ctx.beginPath();
                    this.ctx.arc(obj.x + obj.width/2, obj.y + obj.height/2, 3, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
                    
                case 'rock':
                    // Draw rock
                    this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
                    // Add texture
                    this.ctx.fillStyle = 'rgba(105, 105, 105, 0.5)';
                    this.ctx.fillRect(obj.x + 5, obj.y + 5, obj.width - 10, obj.height - 10);
                    break;
                    
                case 'dynamite':
                    // Draw dynamite
                    this.ctx.fillStyle = '#DC143C';
                    this.ctx.fillRect(obj.x, obj.y + 10, obj.width, obj.height - 10);
                    // Fuse
                    this.ctx.strokeStyle = '#8B4513';
                    this.ctx.lineWidth = 2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(obj.x + obj.width/2, obj.y + 10);
                    this.ctx.lineTo(obj.x + obj.width/2 - 5, obj.y);
                    this.ctx.stroke();
                    // Spark
                    this.ctx.fillStyle = '#FFD700';
                    this.ctx.beginPath();
                    this.ctx.arc(obj.x + obj.width/2 - 5, obj.y, 2, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
            }
            
            // Draw value text
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = 'black';
            this.ctx.lineWidth = 2;
            this.ctx.strokeText(`$${obj.value}`, obj.x + obj.width/2, obj.y - 5);
            this.ctx.fillText(`$${obj.value}`, obj.x + obj.width/2, obj.y - 5);
        }
        
        // Draw attached object
        if (this.hook.attachedObject) {
            const obj = this.hook.attachedObject;
            this.ctx.fillStyle = obj.color;
            
            switch (obj.type) {
                case 'gold_small':
                case 'gold_medium':
                case 'gold_large':
                    this.ctx.beginPath();
                    this.ctx.arc(obj.x + obj.width/2, obj.y + obj.height/2, obj.width/2, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
                case 'diamond':
                    this.ctx.beginPath();
                    this.ctx.moveTo(obj.x + obj.width/2, obj.y);
                    this.ctx.lineTo(obj.x + obj.width, obj.y + obj.height/2);
                    this.ctx.lineTo(obj.x + obj.width/2, obj.y + obj.height);
                    this.ctx.lineTo(obj.x, obj.y + obj.height/2);
                    this.ctx.closePath();
                    this.ctx.fill();
                    break;
                case 'rock':
                    this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
                    break;
                case 'dynamite':
                    this.ctx.fillStyle = '#DC143C';
                    this.ctx.fillRect(obj.x, obj.y + 10, obj.width, obj.height - 10);
                    break;
            }
        }
    }
    
    drawParticles() {
        for (let particle of this.particles) {
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.life / 20;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }
    
    drawUIOverlay() {
        if (this.gameState === 'ready') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 36px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME ĐÀO VÀNG', this.canvas.width/2, this.canvas.height/2 - 50);
            
            this.ctx.font = 'bold 20px Arial';
            this.ctx.fillText('Nhấn "Bắt Đầu" để chơi!', this.canvas.width/2, this.canvas.height/2 + 20);
        } else if (this.gameState === 'paused') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 36px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('TẠM DỪNG', this.canvas.width/2, this.canvas.height/2);
        }
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new GoldMinerGame();
});