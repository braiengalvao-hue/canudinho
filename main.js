// main.js - O Coração do Jogo

function gameLoop() {
    const dt = 0.016;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Tremor de tela
    if(Math.abs(window.cameraJitter.x) > 0.1) {
        ctx.translate((Math.random()-0.5)*window.cameraJitter.x, (Math.random()-0.5)*window.cameraJitter.x);
        window.cameraJitter.x *= 0.9;
    }

    // --- LÓGICA DE ESTADOS ---
    if (window.gameState === "OVERWORLD") {
        window.overworld.update();
        window.overworld.draw();
    } 
    else if (window.gameState === "BATTLE") {
        // Fundo da Batalha
        let bgColors = ["#e8dcc4", "#ffecb3", "#2c2c2c"];
        ctx.fillStyle = bgColors[window.backgroundPhase - 1];
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Chão
        ctx.fillStyle = "#4e342e"; 
        ctx.fillRect(0, 500, canvas.width, 100);

        // Atualiza Jogador e Boss
        window.player.update(dt);
        if(window.boss) window.boss.update(dt);

        // Atualiza Projéteis do Inimigo
        window.enemyProjectiles.forEach((p, i) => {
            p.x += p.vx; 
            p.y += p.vy;
            
            // Colisão com o Jogador
            if(p.x < window.player.x + window.player.width && p.x > window.player.x && p.y > window.player.y && p.y < window.player.y + window.player.height) {
                if(window.player.invul <= 0) {
                    window.player.hp--; 
                    window.player.invul = 1.5;
                    window.ui.hp.innerText = "HP: " + window.player.hp;
                    
                    if(window.player.hp <= 0) window.gameOver(false);
                }
                window.enemyProjectiles.splice(i, 1);
            }
            // Desenha projétil
            ctx.fillStyle = "red"; 
            ctx.beginPath(); 
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI*2); 
            ctx.fill();
        });

        // Atualiza e Desenha Partículas
        window.particles.forEach((p, i) => {
            p.update(dt); 
            p.draw();
            if(p.life <= 0) window.particles.splice(i, 1);
        });

        // Desenha Jogador e Boss
        window.player.draw();
        if(window.boss) window.boss.draw();
        
        // Verifica se o Boss morreu
        if(window.boss && window.boss.hp <= 0) window.gameOver(true);
    }
    
    ctx.restore();
    
    // Pede ao navegador para rodar o próximo frame
    requestAnimationFrame(gameLoop);
}

// --- CONTROLES DO TECLADO ---
window.addEventListener("keydown", (e) => {
    window.keys[e.code] = true;
    
    // Se apertar X, o Copinho ataca com o machado
    if(e.code === "KeyX" && window.gameState === "BATTLE") {
        window.player.attackAx();
    }
});

window.addEventListener("keyup", (e) => {
    window.keys[e.code] = false;
});

// --- DÁ A PARTIDA NO MOTOR DO JOGO ---
gameLoop();