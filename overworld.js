window.overworld = {
    copinhoX: 400,
    copinhoY: 300,
    speed: 5,
    
    // Pontos no mapa onde as batalhas acontecem
    nodes: [
        { id: 'batata', x: 200, y: 200, color: '#5d4037', name: "A Batata" },
        { id: 'cenoura', x: 600, y: 150, color: '#ff9800', name: "A Cenoura" },
        { id: 'diabo', x: 400, y: 50, color: '#d32f2f', name: "O Diabo (Final)" }
    ],

    update() {
        // Movimento no mapa visto de cima (Top-Down)
        if (keys["ArrowLeft"] || keys["KeyA"]) this.copinhoX -= this.speed;
        if (keys["ArrowRight"] || keys["KeyD"]) this.copinhoX += this.speed;
        if (keys["ArrowUp"] || keys["KeyW"]) this.copinhoY -= this.speed;
        if (keys["ArrowDown"] || keys["KeyS"]) this.copinhoY += this.speed;

        // Verifica se o Copinho está em cima de um Boss e apertou Enter
        for (let node of this.nodes) {
            let dist = Math.hypot(this.copinhoX - node.x, this.copinhoY - node.y);
            if (dist < 40 && keys["Enter"]) {
                keys["Enter"] = false; // Evita clique duplo
                window.startBattle(node.id);
            }
        }
    },

    draw() {
        // Desenha o fundo do mapa (Ilha)
        ctx.fillStyle = "#8bc34a"; // Verde grama
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Caminhos (estético)
        ctx.strokeStyle = "#deb887";
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.moveTo(200, 200); ctx.lineTo(600, 150); ctx.lineTo(400, 50);
        ctx.stroke();

        // Desenha as fases (Nodes)
        for (let node of this.nodes) {
            ctx.fillStyle = node.color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // Verifica se está perto para mostrar aviso
            let dist = Math.hypot(this.copinhoX - node.x, this.copinhoY - node.y);
            if (dist < 40) {
                ctx.fillStyle = "white";
                ctx.fillText("Pressione ENTER para lutar", node.x - 60, node.y - 30);
            }
        }

        // Desenha o Copinho no Mapa (visto de cima)
        ctx.fillStyle = "#2196f3"; // Cor do Copinho
        ctx.beginPath();
        ctx.arc(this.copinhoX, this.copinhoY, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white"; // "Alça" da xícara
        ctx.fillRect(this.copinhoX + 10, this.copinhoY - 5, 10, 10);
    }
};