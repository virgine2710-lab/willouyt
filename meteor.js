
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

const canvas = document.getElementById("meteor-canvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("meteor-start");
const message = document.getElementById("meteor-message");
const timeDisplay = document.getElementById("meteor-time");
const bestDisplay = document.getElementById("meteor-best");
const leaderboard = document.getElementById("meteor-leaderboard-list");

// ===================================
// VARIABLES DU JEU
// ===================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let player = {
    x: WIDTH / 2,
    y: HEIGHT - 65,
    width: 34,
    height: 34,
    speed: 5
};

let meteors = [];
let stars = [];
let keys = {};

let running = false;
let animationId = null;

let startTime = 0;
let survivalTime = 0;
let lastMeteorTime = 0;

let meteorInterval = 850;
let difficulty = 1;

let bestTime = Number(localStorage.getItem("willouyt_meteor_best")) || 0;

// ===================================
// AFFICHAGE DU RECORD
// ===================================

bestDisplay.textContent = bestTime + " s";

// ===================================
// ÉTOILES
// ===================================

function createStars() {
    stars = [];

    for (let i = 0; i < 70; i++) {
        stars.push({
            x: Math.random() * WIDTH,
            y: Math.random() * HEIGHT,
            size: Math.random() * 2 + 0.5,
            speed: Math.random() * 0.7 + 0.2
        });
    }
}

function drawStars() {
    ctx.fillStyle = "white";

    stars.forEach(star => {
        ctx.globalAlpha = 0.3 + Math.random() * 0.5;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();

        star.y += star.speed;

        if (star.y > HEIGHT) {
            star.y = 0;
            star.x = Math.random() * WIDTH;
        }
    });

    ctx.globalAlpha = 1;
}

// ===================================
// DESSIN DU JOUEUR
// ===================================

function drawPlayer() {
    ctx.save();

    ctx.translate(player.x, player.y);

    ctx.shadowColor = "#a477ff";
    ctx.shadowBlur = 20;

    ctx.fillStyle = "#a477ff";
    ctx.beginPath();
    ctx.roundRect(-17, -17, 34, 34, 10);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(-7, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(7, -5, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 3, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.restore();
}

// ===================================
// CRÉATION DES MÉTÉORITES
// ===================================

function createMeteor() {
    const radius = Math.random() * 13 + 12;

    meteors.push({
        x: Math.random() * (WIDTH - radius * 2) + radius,
        y: -radius,
        radius,
        speed: (Math.random() * 2 + 2) * difficulty,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.08
    });
}

// ===================================
// DESSIN DES MÉTÉORITES
// ===================================

function drawMeteors() {
    meteors.forEach(meteor => {
        ctx.save();

        ctx.translate(meteor.x, meteor.y);
        ctx.rotate(meteor.rotation);

        ctx.shadowColor = "#ff713b";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#a64b32";
        ctx.strokeStyle = "#ff9b61";
        ctx.lineWidth = 2;

        ctx.beginPath();

        for (let i = 0; i < 9; i++) {
            const angle = (Math.PI * 2 / 9) * i;
            const size = meteor.radius * (i % 2 === 0 ? 1 : 0.78);

            const x = Math.cos(angle) * size;
            const y = Math.sin(angle) * size;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;

        ctx.fillStyle = "#e47b42";
        ctx.beginPath();
        ctx.arc(-4, -3, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        meteor.y += meteor.speed;
        meteor.rotation += meteor.rotationSpeed;
    });

    meteors = meteors.filter(meteor => meteor.y < HEIGHT + meteor.radius);
}

// ===================================
// DÉPLACEMENT DU JOUEUR
// ===================================

function movePlayer() {
    if (
        keys["ArrowLeft"] ||
        keys["q"] || keys["Q"] ||
        keys["a"] || keys["A"]
    ) {
        player.x -= player.speed;
    }

    if (
        keys["ArrowRight"] ||
        keys["d"] || keys["D"]
    ) {
        player.x += player.speed;
    }

    if (
        keys["ArrowUp"] ||
        keys["z"] || keys["Z"] ||
        keys["w"] || keys["W"]
    ) {
        player.y -= player.speed;
    }

    if (
        keys["ArrowDown"] ||
        keys["s"] || keys["S"]
    ) {
        player.y += player.speed;
    }

    player.x = Math.max(20, Math.min(WIDTH - 20, player.x));
    player.y = Math.max(20, Math.min(HEIGHT - 20, player.y));
}

// ===================================
// COLLISIONS
// ===================================

function checkCollision(meteor) {
    const closestX = Math.max(
        player.x - player.width / 2,
        Math.min(meteor.x, player.x + player.width / 2)
    );

    const closestY = Math.max(
        player.y - player.height / 2,
        Math.min(meteor.y, player.y + player.height / 2)
    );

    const dx = meteor.x - closestX;
    const dy = meteor.y - closestY;

    return dx * dx + dy * dy < meteor.radius * meteor.radius;
}

// ===================================
// DESSIN DU FOND
// ===================================

function drawBackground() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "#080b18";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawStars();
}

// ===================================
// ÉCRAN DE DÉPART
// ===================================

function drawStartScreen() {
    drawBackground();

    ctx.textAlign = "center";

    ctx.fillStyle = "#b994ff";
    ctx.font = "bold 30px Arial";
    ctx.fillText("SURVIE AUX", WIDTH / 2, HEIGHT / 2 - 35);
    ctx.fillText("MÉTÉORITES", WIDTH / 2, HEIGHT / 2 + 5);

    ctx.fillStyle = "#c0b8ce";
    ctx.font = "15px Arial";
    ctx.fillText(
        "Évite les météorites pour survivre !",
        WIDTH / 2,
        HEIGHT / 2 + 45
    );

    drawPlayer();
}

// ===================================
// NOMBRE DE MÉTÉORITES PAR VAGUE
// ===================================

function getMeteorCount() {
    if (survivalTime >= 60) return 5;
    if (survivalTime >= 45) return 4;
    if (survivalTime >= 30) return 3;
    if (survivalTime >= 15) return 2;

    return 1;
}

// ===================================
// BOUCLE DU JEU
// ===================================

function gameLoop(timestamp) {
    if (!running) return;

    drawBackground();

    survivalTime = Math.floor((Date.now() - startTime) / 1000);

    timeDisplay.textContent = survivalTime + " s";

    // Difficulté progressive
    difficulty = 1 + survivalTime / 35;

    // Les vagues arrivent de plus en plus vite
    meteorInterval = Math.max(100, 850 - survivalTime * 15);

    // Création des vagues de météorites
    if (timestamp - lastMeteorTime > meteorInterval) {
        const meteorCount = getMeteorCount();

        for (let i = 0; i < meteorCount; i++) {
            createMeteor();
        }

        lastMeteorTime = timestamp;
    }

    movePlayer();

    drawMeteors();
    drawPlayer();

    // Vérification des collisions
    for (const meteor of meteors) {
        if (checkCollision(meteor)) {
            endGame();
            return;
        }
    }

    // Affichage du temps
    ctx.fillStyle = "#c5a5ff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Temps : " + survivalTime + " s", 15, 25);

    animationId = requestAnimationFrame(gameLoop);
}

// ===================================
// DÉMARRER LE JEU
// ===================================

function startGame() {
    if (running) return;

    running = true;

    cancelAnimationFrame(animationId);

    player.x = WIDTH / 2;
    player.y = HEIGHT - 65;

    meteors = [];

    difficulty = 1;
    meteorInterval = 850;

    survivalTime = 0;
    startTime = Date.now();
    lastMeteorTime = 0;

    timeDisplay.textContent = "0 s";

    message.textContent = "Bonne chance ! Évite les météorites !";

    startButton.disabled = true;
    startButton.textContent = "PARTIE EN COURS...";

    animationId = requestAnimationFrame(gameLoop);
}

// ===================================
// FIN DU JEU
// ===================================

async function endGame() {
    if (!running) return;

    running = false;

    cancelAnimationFrame(animationId);

    startButton.disabled = false;
    startButton.textContent = "REJOUER";

    message.textContent =
        "☄️ Partie terminée ! Temps : " + survivalTime + " secondes.";

    if (survivalTime > bestTime) {
        bestTime = survivalTime;

        localStorage.setItem("willouyt_meteor_best", bestTime);

        bestDisplay.textContent = bestTime + " s";

        message.textContent += " Nouveau record personnel ! 🏆";
    }

    await saveScore(survivalTime);
    await loadLeaderboard();
}

// ===================================
// RÉCUPÉRER LE PSEUDO
// ===================================

async function getUsername(user) {
    const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle();

    return profile?.username ||
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "Joueur";
}

// ===================================
// ENREGISTRER LE RECORD
// ===================================

async function saveScore(score) {
    if (score <= 0) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        message.textContent +=
            " Connecte-toi pour enregistrer ton record mondial.";
        return;
    }

    const username = await getUsername(user);

    const { data: existing, error: readError } = await supabase
        .from("meteor_scores")
        .select("best_time")
        .eq("user_id", user.id)
        .maybeSingle();

    if (readError) {
        console.error("Erreur lecture record :", readError);
        message.textContent += " Erreur de lecture du record.";
        return;
    }

    if (!existing || score > existing.best_time) {
        const { error } = await supabase
            .from("meteor_scores")
            .upsert({
                user_id: user.id,
                username: username,
                best_time: score,
                updated_at: new Date().toISOString()
            }, {
                onConflict: "user_id"
            });

        if (error) {
            console.error("Erreur sauvegarde :", error);
            message.textContent += " Erreur pendant la sauvegarde.";
        }
    }
}

// ===================================
// CLASSEMENT MONDIAL
// ===================================

async function loadLeaderboard() {
    leaderboard.innerHTML = "<p>Chargement du classement...</p>";

    const { data, error } = await supabase
        .from("meteor_scores")
        .select("username, best_time")
        .order("best_time", { ascending: false })
        .limit(10);

    if (error) {
        console.error("Erreur classement :", error);
        leaderboard.innerHTML =
            "<p>Impossible de charger le classement.</p>";
        return;
    }

    if (!data || data.length === 0) {
        leaderboard.innerHTML =
            "<p>Aucun record pour le moment. Sois le premier !</p>";
        return;
    }

    leaderboard.innerHTML = "";

    data.forEach((player, index) => {
        const row = document.createElement("div");

        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.padding = "12px 15px";
        row.style.background = "#211832";
        row.style.borderRadius = "10px";
        row.style.border = "1px solid #49336b";

        const rank = document.createElement("strong");
        rank.textContent = (index + 1) + ". " + player.username;

        const score = document.createElement("span");
        score.textContent = player.best_time + " s";
        score.style.color = "#b994ff";
        score.style.fontWeight = "bold";

        row.appendChild(rank);
        row.appendChild(score);

        leaderboard.appendChild(row);
    });
}

// ===================================
// TOUCHES DU CLAVIER
// ===================================

window.addEventListener("keydown", event => {
    const key = event.key;

    if ([
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

window.addEventListener("keyup", event => {
    keys[event.key] = false;
});

window.addEventListener("blur", () => {
    keys = {};
});

// ===================================
// BOUTON DÉMARRER
// ===================================

startButton.addEventListener("click", startGame);

// ===================================
// INITIALISATION
// ===================================

createStars();
drawStartScreen();
loadLeaderboard();

