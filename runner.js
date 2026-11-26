
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ===================================
// CONNEXION SUPABASE
// ===================================

const SUPABASE_URL = "https://wlqcpswgltlhwffwfcfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_s1EgpOezJzo12A4uFNLqGA_Z6-tEt4e";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ===================================
// ÉLÉMENTS HTML
// ===================================

const canvas = document.getElementById("runner-canvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("runner-time");
const bestElement = document.getElementById("runner-best");
const startButton = document.getElementById("runner-start");
const messageElement = document.getElementById("runner-message");
const leaderboardElement = document.getElementById("runner-leaderboard-list");

// ===================================
// VARIABLES
// ===================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const groundY = 285;

let running = false;
let gameOver = false;

let score = 0;
let bestScore = Number(localStorage.getItem("willouyt_runner_best")) || 0;

let speed = 5;
let frame = 0;
let spawnTimer = 0;
let lastTime = 0;

let obstacles = [];
let particles = [];
let animationId = null;

let player = {
    x: 95,
    y: groundY - 55,
    width: 42,
    height: 55,
    velocityY: 0,
    jumping: false,
    rotation: 0
};

const gravity = 0.65;
const jumpForce = -13;

bestElement.textContent = bestScore;
scoreElement.textContent = "0";

// ===================================
// DIFFICULTÉ
// ===================================

function getDifficulty() {
    if (score >= 75) return 5;
    if (score >= 50) return 4;
    if (score >= 30) return 3;
    if (score >= 15) return 2;
    return 1;
}

function getSpawnDelay() {
    const difficulty = getDifficulty();

    const delays = {
        1: 105,
        2: 90,
        3: 78,
        4: 67,
        5: 58
    };

    return delays[difficulty] + Math.random() * 25;
}

// ===================================
// DÉCOR
// ===================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, "#10152e");
    gradient.addColorStop(1, "#25163e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Étoiles
    for (let i = 0; i < 35; i++) {
        const x = (i * 97 - frame * 0.3) % WIDTH;
        const y = 25 + (i * 43) % 180;

        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.35 + Math.sin(frame * 0.04 + i) * 0.2;

        ctx.beginPath();
        ctx.arc(x < 0 ? x + WIDTH : x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Lune
    ctx.fillStyle = "#c5a5ff";
    ctx.beginPath();
    ctx.arc(690, 65, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#10152e";
    ctx.beginPath();
    ctx.arc(702, 55, 23, 0, Math.PI * 2);
    ctx.fill();

    // Sol
    ctx.fillStyle = "#24163d";
    ctx.fillRect(0, groundY, WIDTH, HEIGHT - groundY);

    ctx.fillStyle = "#a477ff";
    ctx.fillRect(0, groundY, WIDTH, 5);

    // Lignes du sol
    ctx.strokeStyle = "#6740a3";
    ctx.lineWidth = 2;

    for (let i = 0; i < 15; i++) {
        const x = (i * 80 - frame * speed) % WIDTH;

        ctx.beginPath();
        ctx.moveTo(x < 0 ? x + WIDTH : x, groundY + 20);
        ctx.lineTo((x + 35) % WIDTH, groundY + 20);
        ctx.stroke();
    }
}

// ===================================
// PERSONNAGE
// ===================================

function drawPlayer() {
    ctx.save();

    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;

    ctx.translate(centerX, centerY);

    if (!player.jumping && running) {
        player.rotation = Math.sin(frame * 0.25) * 0.04;
    }

    ctx.rotate(player.rotation);

    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 32, 27, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a477ff";
    ctx.beginPath();
    ctx.roundRect(-21, -26, 42, 50, 10);
    ctx.fill();

    ctx.strokeStyle = "#d8c1ff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Yeux
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(-8, -10, 5, 0, Math.PI * 2);
    ctx.arc(8, -10, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#24163d";
    ctx.beginPath();
    ctx.arc(-7, -10, 2, 0, Math.PI * 2);
    ctx.arc(9, -10, 2, 0, Math.PI * 2);
    ctx.fill();

    // Sourire
    ctx.strokeStyle = "#24163d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -3, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Jambes
    ctx.strokeStyle = "#a477ff";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    const movement = running && !player.jumping
        ? Math.sin(frame * 0.3) * 8
        : 0;

    ctx.beginPath();
    ctx.moveTo(-10, 20);
    ctx.lineTo(-12 + movement, 30);
    ctx.moveTo(10, 20);
    ctx.lineTo(12 - movement, 30);
    ctx.stroke();

    ctx.restore();
}

// ===================================
// CRÉATION DES OBSTACLES
// ===================================

function createObstacle() {
    const difficulty = getDifficulty();

    // Plus on avance, plus les obstacles difficiles apparaissent
    const choices = ["rock", "spike", "crystal"];

    if (difficulty >= 2) {
        choices.push("doubleSpike");
    }

    if (difficulty >= 3) {
        choices.push("orb");
        choices.push("bigRock");
    }

    if (difficulty >= 4) {
        choices.push("bigCrystal");
        choices.push("doubleSpike");
    }

    if (difficulty >= 5) {
        choices.push("orb", "bigRock", "bigCrystal");
    }

    const type = choices[Math.floor(Math.random() * choices.length)];

    let obstacle = {
        x: WIDTH + 30,
        type: type,
        y: groundY,
        width: 40,
        height: 40
    };

    switch (type) {
        case "rock":
            obstacle.width = 38;
            obstacle.height = 35;
            break;

        case "spike":
            obstacle.width = 35;
            obstacle.height = 45;
            break;

        case "doubleSpike":
            obstacle.width = 68;
            obstacle.height = 45;
            break;

        case "crystal":
            obstacle.width = 30;
            obstacle.height = 65;
            break;

        case "bigCrystal":
            obstacle.width = 45;
            obstacle.height = 85;
            break;

        case "bigRock":
            obstacle.width = 55;
            obstacle.height = 55;
            break;

        case "orb":
            obstacle.width = 38;
            obstacle.height = 38;
            obstacle.y = groundY - 65;
            break;
    }

    obstacle.y = type === "orb"
        ? groundY - 65
        : groundY - obstacle.height;

    obstacles.push(obstacle);
}

// ===================================
// DESSIN DES OBSTACLES
// ===================================

function drawObstacles() {
    obstacles.forEach(obstacle => {
        const x = obstacle.x;
        const y = obstacle.y;
        const w = obstacle.width;
        const h = obstacle.height;

        if (obstacle.type === "rock" || obstacle.type === "bigRock") {
            ctx.fillStyle = "#ff9f43";

            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 8);
            ctx.fill();

            ctx.strokeStyle = "#ffd19b";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "#ffe0b8";
            ctx.beginPath();
            ctx.arc(x + w * 0.3, y + h * 0.3, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        if (obstacle.type === "spike" || obstacle.type === "doubleSpike") {
            ctx.fillStyle = "#ff4f91";

            const spikeCount = obstacle.type === "doubleSpike" ? 2 : 1;

            for (let i = 0; i < spikeCount; i++) {
                const spikeX = x + i * (w / spikeCount);
                const spikeWidth = w / spikeCount;

                ctx.beginPath();
                ctx.moveTo(spikeX + spikeWidth / 2, y);
                ctx.lineTo(spikeX + spikeWidth, groundY);
                ctx.lineTo(spikeX, groundY);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = "#ffc0d9";
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }

        if (obstacle.type === "crystal" || obstacle.type === "bigCrystal") {
            ctx.fillStyle = "#48d9ff";

            ctx.beginPath();
            ctx.moveTo(x + w / 2, y);
            ctx.lineTo(x + w, groundY);
            ctx.lineTo(x, groundY);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#c2f5ff";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (obstacle.type === "orb") {
            ctx.save();

            ctx.shadowColor = "#ff4f91";
            ctx.shadowBlur = 15;

            ctx.fillStyle = "#ff4f91";
            ctx.beginPath();
            ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0;

            ctx.fillStyle = "white";
            ctx.beginPath();
            ctx.arc(x + w / 2 - 6, y + h / 2 - 5, 4, 0, Math.PI * 2);
            ctx.arc(x + w / 2 + 6, y + h / 2 - 5, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    });
}

// ===================================
// PARTICULES
// ===================================

function createParticles(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 25
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / 25);
        ctx.fillStyle = "#b994ff";

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    particles = particles.filter(p => p.life > 0);
}

// ===================================
// SAUT
// ===================================

function jump() {
    if (!running || player.jumping) return;

    player.velocityY = jumpForce;
    player.jumping = true;

    createParticles(player.x + 20, groundY);
}

function updatePlayer(delta) {
    player.y += player.velocityY * delta;
    player.velocityY += gravity * delta;

    if (player.y + player.height >= groundY) {
        player.y = groundY - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }
}

// ===================================
// COLLISIONS
// ===================================

function checkCollision(obstacle) {
    const margin = 7;

    return (
        player.x + margin < obstacle.x + obstacle.width &&
        player.x + player.width - margin > obstacle.x &&
        player.y + margin < obstacle.y + obstacle.height &&
        player.y + player.height > obstacle.y + 5
    );
}

// ===================================
// DESSIN DU JEU
// ===================================

function drawGame() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawBackground();
    drawObstacles();
    drawPlayer();
    updateParticles();

    if (!running && !gameOver) {
        ctx.fillStyle = "rgba(8, 8, 20, 0.45)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 30px Arial";
        ctx.fillText("RUNNER WILLouYT", WIDTH / 2, 145);

        ctx.fillStyle = "#c5a5ff";
        ctx.font = "18px Arial";
        ctx.fillText("Prêt à courir ?", WIDTH / 2, 185);

        ctx.font = "15px Arial";
        ctx.fillText("Évite les obstacles !", WIDTH / 2, 215);
    }

    if (gameOver) {
        ctx.fillStyle = "rgba(8, 8, 20, 0.7)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ff6b9c";
        ctx.font = "bold 42px Arial";
        ctx.fillText("PERDU !", WIDTH / 2, 145);

        ctx.fillStyle = "white";
        ctx.font = "bold 24px Arial";
        ctx.fillText("Score : " + Math.floor(score), WIDTH / 2, 190);

        ctx.fillStyle = "#c5a5ff";
        ctx.font = "18px Arial";
        ctx.fillText("Clique sur recommencer !", WIDTH / 2, 235);
    }
}

// ===================================
// MISE À JOUR DU JEU
// ===================================

function updateGame(delta) {
    if (!running) return;

    frame += delta;

    score += delta * 0.12;
    const currentScore = Math.floor(score);

    scoreElement.textContent = currentScore;

    // Vitesse progressive
    speed = Math.min(5 + score / 12, 16);

    updatePlayer(delta);

    // Apparition des obstacles
    spawnTimer += delta;

    if (spawnTimer >= getSpawnDelay()) {
        createObstacle();
        spawnTimer = 0;
    }

    // Déplacement et collisions
    obstacles.forEach(obstacle => {
        obstacle.x -= speed * delta;

        if (checkCollision(obstacle)) {
            endGame();
        }
    });

    obstacles = obstacles.filter(
        obstacle => obstacle.x + obstacle.width > 0
    );
}

// ===================================
// BOUCLE PRINCIPALE
// ===================================

function gameLoop(timestamp) {
    if (!running) return;

    const delta = Math.min((timestamp - lastTime) / 16.67, 2);
    lastTime = timestamp;

    updateGame(delta);
    drawGame();

    if (running) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// ===================================
// DÉMARRER
// ===================================

function startGame() {
    if (running) return;

    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    score = 0;
    speed = 5;
    frame = 0;
    spawnTimer = 0;

    obstacles = [];
    particles = [];

    player.y = groundY - player.height;
    player.velocityY = 0;
    player.jumping = false;
    player.rotation = 0;

    running = true;
    gameOver = false;

    scoreElement.textContent = "0";
    messageElement.textContent = "Attention, la difficulté augmente !";

    startButton.textContent = "EN COURS...";
    startButton.disabled = true;

    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);
}

// ===================================
// FIN DU JEU
// ===================================

async function endGame() {
    if (!running) return;

    running = false;
    gameOver = true;

    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    const finalScore = Math.floor(score);

    if (finalScore > bestScore) {
        bestScore = finalScore;

        localStorage.setItem(
            "willouyt_runner_best",
            String(bestScore)
        );

        bestElement.textContent = bestScore;
        messageElement.textContent = "🎉 NOUVEAU RECORD PERSONNEL !";
    } else {
        messageElement.textContent = "Partie terminée ! Score : " + finalScore;
    }

    startButton.textContent = "RECOMMENCER";
    startButton.disabled = false;

    drawGame();

    if (finalScore > 0) {
        await saveScore(finalScore);
    }
}

// ===================================
// PSEUDO DU JOUEUR
// ===================================

async function getUsername(user) {
    const { data } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle();

    return data?.username ||
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "Joueur";
}

// ===================================
// SAUVEGARDE DU RECORD
// ===================================

async function saveScore(finalScore) {
    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        messageElement.textContent += " Connecte-toi pour rejoindre le classement mondial.";
        return;
    }

    const { data: existing } = await supabase
        .from("runner_scores")
        .select("best_score")
        .eq("user_id", user.id)
        .maybeSingle();

    if (existing && existing.best_score >= finalScore) {
        await loadLeaderboard();
        return;
    }

    const username = await getUsername(user);

    const { error: saveError } = await supabase
        .from("runner_scores")
        .upsert({
            user_id: user.id,
            username: username,
            best_score: finalScore,
            updated_at: new Date().toISOString()
        }, {
            onConflict: "user_id"
        });

    if (saveError) {
        console.error("Erreur sauvegarde Runner :", saveError);
        messageElement.textContent += " Erreur lors de la sauvegarde du record.";
    } else {
        messageElement.textContent += " Record envoyé au classement mondial !";
    }

    await loadLeaderboard();
}

// ===================================
// CLASSEMENT MONDIAL
// ===================================

async function loadLeaderboard() {
    leaderboardElement.textContent = "Chargement du classement...";

    const { data, error } = await supabase
        .from("runner_scores")
        .select("username, best_score")
        .order("best_score", { ascending: false })
        .limit(10);

    if (error) {
        console.error("Erreur classement Runner :", error);
        leaderboardElement.textContent = "Impossible de charger le classement.";
        return;
    }

    if (!data || data.length === 0) {
        leaderboardElement.textContent = "Aucun record pour le moment. Sois le premier !";
        return;
    }

    leaderboardElement.innerHTML = "";

    data.forEach((player, index) => {
        const row = document.createElement("div");

        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.padding = "12px 15px";
        row.style.background = "#211832";
        row.style.borderRadius = "10px";
        row.style.border = "1px solid #49336b";

        const position = document.createElement("strong");
        position.textContent = `${index + 1}. ${player.username}`;

        const scoreText = document.createElement("span");
        scoreText.textContent = `${player.best_score} points`;
        scoreText.style.color = "#bd91ff";
        scoreText.style.fontWeight = "bold";

        row.append(position, scoreText);
        leaderboardElement.appendChild(row);
    });
}

// ===================================
// COMMANDES
// ===================================

startButton.addEventListener("click", startGame);

canvas.addEventListener("pointerdown", jump);

document.addEventListener("keydown", event => {
    if (
        event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "KeyW" ||
        event.code === "KeyZ"
    ) {
        if (document.activeElement === startButton) return;

        event.preventDefault();

        if (!running && !gameOver) {
            startGame();
        } else {
            jump();
        }
    }
});

// ===================================
// INITIALISATION
// ===================================

drawGame();
loadLeaderboard();

