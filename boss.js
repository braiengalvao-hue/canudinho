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
        this.color = "#5d4037";
    }

    onPhaseChange() {
        window.cameraJitter.x = 20;
        this.phase++;
        for(let i=0; i<30; i++) window.particles.push(new Particle(this.x + 60, this.y + 75, "#ffeb3b"));
        
        if(this.phase === 2) { this.color = "#ff9800"; window.backgroundPhase = 2; }
        else if(this.phase === 3) { this.color = "#d32f2f"; window.backgroundPhase = 3; }
    }

    update(dt) {
        if(this.hp <= 0) return;
        if(this.hp < this.maxHp * 0.6 && this.phase === 1) this.onPhaseChange();
        if(this.hp < this.maxHp * 0.3 && this.phase === 2) this.onPhaseChange();

        let cooldown = this.phase === 3 ? 0.4 : 1.2; 
        this.attackTimer += dt;
        if(this.attackTimer > cooldown) {
            window.enemyProjectiles.push({
                x: this.x,
                y: this.y + Math.random() * this.height,
                vx: this.phase === 3 ? -10 : -6,
                vy: (Math.random() - 0.5) * 2,
                radius: 8
            });
            this.attackTimer = 0;
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        window.ui.bossFill.style.width = (Math.max(0, this.hp) / this.maxHp * 100) + "%";
    }
}
window.boss = new Boss("Trio de Horta", 1000);