const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Estados Globais
window.gameState = "START"; 
window.backgroundPhase = 1;
window.cameraJitter = { x: 0, y: 0 };
window.keys = {};
window.particles = [];
window.enemyProjectiles = [];

// Atalhos para as Telas (O erro estava aqui, faltava a 'story')
window.ui = {
    start: document.getElementById("start-screen"),
    settings: document.getElementById("settings-screen"),
    story: document.getElementById("story-screen"), // <-- ADICIONADO
    end: document.getElementById("end-screen"),
    layer: document.getElementById("ui-layer"),
    hp: document.getElementById("player-hp"),
    bossBar: document.getElementById("boss-ui"),
    bossFill: document.getElementById("boss-hp-fill")
};