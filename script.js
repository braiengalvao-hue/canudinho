// --- 1. CONFIGURAÇÕES E ESTADOS GLOBAIS ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = "MENU"; // MENU, OVERWORLD, BATTLE, END
let backgroundPhase = 1;
let cameraJitter = { x: 0, y: 0 };
let keys = {};
let particles = [];
let enemyProjectiles = [];

// Seleção de UI
const screens = {
    start: document.getElementById("start-screen"),
    settings: document.getElementById("settings-screen"),
    end: document.getElementById("end-screen"),
    ui: document.getElementById("ui-layer")
};

const ui = {
    hp: document.getElementById("player-hp"),
    bossHpBar: document.getElementById("boss-ui"),
    bossHpFill: document.getElementById("boss-hp-fill"),
    interact: document.getElementById("interact-prompt")
};

// --- 2. CLASSES DO SISTEMA ---

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.life = 1.0;
        this.color = color;
    }
    update(dt) {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= dt * 1.5;
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Boss {
    constructor(name, hp) {
        this.name = name;
        this.maxHp = hp;
        this.hp = hp;
        this.x = 600;
        this.y = 350;
        this.width = 120;
        this.height = 150;
        this.phase = 1;
        this.attackTimer = 0;
        this.color = "#5d4037"; // Cor inicial
    }

    onPhaseChange() {
        cameraJitter.x = 20;
        this.phase++;
        for(let i=0; i<30; i++) particles.push(new Particle(this.x + 60, this.y + 75, "#ffeb3b"));
        
        if(this.phase === 2) { this.color = "#ff9800"; backgroundPhase = 2; }
        else if(this.phase === 3) { this.color = "#d32f2f"; backgroundPhase = 3; }
    }

    update(dt) {
        if(this.hp <= 0) return;
        if(this.hp < this.maxHp * 0.6 && this.phase === 1) this.onPhaseChange();
        if(this.hp < this.maxHp * 0.3 && this.phase === 2) this.onPhaseChange();

        let cooldown = this.phase === 3 ? 0.4 : 1.2; 
        this.attackTimer += dt;
        if(this.attackTimer > cooldown) {
            this.shoot();
            this.attackTimer = 0;
        }
    }

    shoot() {
        enemyProjectiles.push({
            x: this.x,
            y: this.y + Math.random() * this.height,
            vx: this.phase === 3 ? -10 : -6,
            vy: (Math.random() - 0.5) * 2,
            radius: 8
        });
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ui.bossHpFill.style.width = (Math.max(0, this.hp) / this.maxHp * 100) + "%";
    }
}

// --- 3. OBJETO JOGADOR ---

const player = {
    x: 100, y: 450, width: 50, height: 50,
    vx: 0, vy: 0, hp: 3, speed: 7, jumpForce: -16,
    isGrounded: false, axCooldown: 0, invul: 0,

    update(dt) {
        if (keys["ArrowLeft"] || keys["KeyA"]) this.vx = -this.speed;
        else if (keys["ArrowRight"] || keys["KeyD"]) this.vx = this.speed;
        else this.vx *= 0.8;

        this.vy += 0.8; // Gravidade
        this.x += this.vx;
        this.y += this.vy;

        // Colisão com o chão
        if (this.y > 450) { this.y = 450; this.vy = 0; this.isGrounded = true; }

        if ((keys["Space"] || keys["ArrowUp"] || keys["KeyW"]) && this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
        }

        if (this.axCooldown > 0) this.axCooldown -= dt;
        if (this.invul > 0) this.invul -= dt;
    },

    attackAx() {
        if (this.axCooldown <= 0) {
            this.axCooldown = 0.5;
            cameraJitter.x = 8;
            let dist = Math.abs((this.x + this.width) - boss.x);
            if (dist < 100 && Math.abs(this.y - boss.y) < 150) {
                boss.hp -= 50; // Dano do Machado
                for(let i=0; i<15; i++) particles.push(new Particle(boss.x, boss.y + 75, "#fff"));
            }
        }
    },

    draw() {
        if (this.invul > 0 && Math.floor(Date.now()/100) % 2 === 0) return;
        ctx.fillStyle = "#2196f3"; // Cor Xicrinho
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Visual do Machado
        if (this.axCooldown > 0.2) {
            ctx.fillStyle = "#9e9e9e";
            ctx.fillRect(this.x + this.width, this.y - 10, 15, 60);
        }
    }
};

let boss = new Boss("Trio de Horta", 1000);

// --- 4. FUNÇÕES DE NAVEGAÇÃO (CONECTADAS AO HTML) ---

function startOverworld() {
    screens.start.classList.add("hidden");
    screens.settings.classList.add("hidden");
    screens.end.classList.add("hidden");
    gameState = "BATTLE"; // Indo direto para a batalha por enquanto
    ui.hp.innerText = "HP: " + player.hp;
    ui.bossHpBar.style.display = "block";
    screens.ui.classList.remove("hidden");
}

function returnToOverworld() {
    location.reload(); // Recarrega o jogo para resetar tudo com segurança
}

function restartBattle() {
    boss = new Boss("Trio de Horta", 1000);
    player.hp = 3;
    player.x = 100;
    enemyProjectiles = [];
    backgroundPhase = 1;
    startOverworld();
}

function openSettings() {
    screens.start.classList.add("hidden");
    screens.settings.classList.remove("hidden");
}

function closeSettings() {
    screens.settings.classList.add("hidden");
    screens.start.classList.remove("hidden");
}

function gameOver(win) {
    gameState = "END";
    screens.ui.classList.add("hidden");
    screens.end.classList.remove("hidden");
    document.getElementById("end-title").innerText = win ? "BRAVO!" : "FIM DE JOGO";
    document.getElementById("end-desc").innerText = win ? "Você venceu a batalha!" : "Você perdeu sua alma!";
}

// --- 5. LOOP PRINCIPAL ---

function gameLoop() {
    const dt = 0.016;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if(Math.abs(cameraJitter.x) > 0.1) {
        ctx.translate((Math.random()-0.5)*cameraJitter.x, (Math.random()-0.5)*cameraJitter.x);
        cameraJitter.x *= 0.9;
    }

    // Desenha Fundo
    let bgColors = ["#e8dcc4", "#ffecb3", "#2c2c2c"];
    ctx.fillStyle = bgColors[backgroundPhase - 1];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4e342e"; // Chão
    ctx.fillRect(0, 500, canvas.width, 100);

    if (gameState === "BATTLE") {
        player.update(dt);
        boss.update(dt);

        // Projéteis Inimigos
        for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
            let p = enemyProjectiles[i];
            p.x += p.vx;
            p.y += p.vy;

            // Colisão com Jogador
            if(p.x < player.x + player.width && p.x > player.x && p.y > player.y && p.y < player.y + player.height) {
                if(player.invul <= 0) {
                    player.hp--;
                    player.invul = 1.5;
                    cameraJitter.x = 12;
                    ui.hp.innerText = "HP: " + player.hp;
                    if(player.hp <= 0) gameOver(false);
                }
                enemyProjectiles.splice(i, 1);
                continue;
            }

            // Remove se sair da tela
            if(p.x < -20) enemyProjectiles.splice(i, 1);

            ctx.fillStyle = "#d32f2f";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2); ctx.fill();
        }

        // Partículas
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update(dt);
            particles[i].draw();
            if(particles[i].life <= 0) particles.splice(i, 1);
        }

        player.draw();
        boss.draw();
        if(boss.hp <= 0) gameOver(true);
    }

    ctx.restore();
    requestAnimationFrame(gameLoop);
}

// --- 6. EVENTOS ---

window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if(e.code === "KeyX") player.attackAx(); // Machado na Tecla X
});
window.addEventListener("keyup", (e) => keys[e.code] = false);

// Inicia o motor
gameLoop();