window.player = {
    x: 100, y: 450, width: 50, height: 50,
    vx: 0, vy: 0, hp: 3, speed: 7, jumpForce: -16,
    isGrounded: false, axCooldown: 0, invul: 0,

    update(dt) {
        if (keys["ArrowLeft"] || keys["KeyA"]) this.vx = -this.speed;
        else if (keys["ArrowRight"] || keys["KeyD"]) this.vx = this.speed;
        else this.vx *= 0.8;

        this.vy += 0.8; 
        this.x += this.vx;
        this.y += this.vy;

        if (this.y > 450) { this.y = 450; this.vy = 0; this.isGrounded = true; }
        if ((keys["Space"] || keys["ArrowUp"]) && this.isGrounded) { this.vy = this.jumpForce; this.isGrounded = false; }

        if (this.axCooldown > 0) this.axCooldown -= dt;
        if (this.invul > 0) this.invul -= dt;
    },

    attackAx() {
        if (this.axCooldown <= 0) {
            this.axCooldown = 0.5;
            window.cameraJitter.x = 8;
            let dist = Math.abs((this.x + this.width) - boss.x);
            if (dist < 100) {
                boss.hp -= 50;
                for(let i=0; i<10; i++) particles.push(new Particle(boss.x, boss.y + 75, "#fff"));
            }
        }
    },

    draw() {
        if (this.invul > 0 && Math.floor(Date.now()/100) % 2 === 0) return;
        ctx.fillStyle = "#2196f3";
        ctx.fillRect(this.x, this.y, this.width, this.height);
        if (this.axCooldown > 0.2) {
            ctx.fillStyle = "#9e9e9e";
            ctx.fillRect(this.x + this.width, this.y - 10, 15, 60);
        }
    }
};