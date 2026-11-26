
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ===================================
// CONNEXION SUPABASE
// ===================================

const SUPABASE_URL = "https://wlqcpswgltlhwffwfcfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_s1EgpOezJzo12A4uFNLqGA_Z6-tEt4e";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ===================================
// ÉLÉMENTS DU JEU
// ===================================

const memoryButtons = document.querySelectorAll(".memory-button");
const memoryStart = document.getElementById("memory-start");
const memoryStatus = document.getElementById("memory-status");
const memoryScore = document.getElementById("memory-score");
const memoryMessage = document.getElementById("memory-message");
const memoryCurrent = document.getElementById("memory-current");
const memoryBest = document.getElementById("memory-best");

if (
    !memoryStart ||
    !memoryStatus ||
    !memoryScore ||
    !memoryMessage ||
    !memoryCurrent ||
    !memoryBest ||
    memoryButtons.length !== 4
) {
    console.error("Les éléments du jeu mémoire sont introuvables.");
} else {

// ===================================
// VARIABLES
// ===================================

let sequence = [];
let playerSequence = [];
let round = 0;
let isPlaying = false;
let isShowingSequence = false;
let bestScore = Number(
    localStorage.getItem("willouyt_memory_best") || 0
);

memoryBest.textContent = bestScore;

// ===================================
// CRÉATION DU CLASSEMENT
// ===================================

const leaderboard = document.createElement("div");
leaderboard.id = "memory-leaderboard";

leaderboard.innerHTML = `
    <div class="memory-leaderboard-header">
        <h2>🏆 CLASSEMENT MONDIAL WILLouYT</h2>
        <p>Les 10 meilleurs joueurs du jeu mémoire</p>
    </div>
    <div id="memory-leaderboard-list">
        <p>Chargement du classement...</p>
    </div>
    <p id="memory-online-message"></p>
`;

const results = document.querySelector("#jeu-memoire .reflex-results");

if (results) {
    results.insertAdjacentElement("afterend", leaderboard);
}

// ===================================
// STYLE DU CLASSEMENT
// ===================================

const leaderboardStyle = document.createElement("style");

leaderboardStyle.textContent = `
    #memory-leaderboard {
        margin-top: 30px;
        padding: 25px;
        background: #171326;
        border: 1px solid #7546d8;
        border-radius: 16px;
        text-align: center;
    }

    .memory-leaderboard-header h2 {
        color: #b994ff;
        font-size: 22px;
        margin-bottom: 10px;
    }

    .memory-leaderboard-header p {
        color: #c0b8ce;
        margin-bottom: 20px;
    }

    .memory-ranking-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 14px;
        margin-top: 10px;
        background: #211832;
        border: 1px solid #49336b;
        border-radius: 10px;
    }

    .memory-ranking-player {
        color: white;
        font-weight: bold;
        text-align: left;
        overflow-wrap: anywhere;
    }

    .memory-ranking-score {
        color: #b994ff;
        font-weight: bold;
        white-space: nowrap;
    }

    #memory-online-message {
        margin-top: 18px;
        color: #c084fc;
        font-size: 14px;
    }
`;

document.head.appendChild(leaderboardStyle);

// ===================================
// CHARGER LE CLASSEMENT
// ===================================

async function loadMemoryLeaderboard() {
    const list = document.getElementById("memory-leaderboard-list");

    if (!list) return;

    list.textContent = "Chargement du classement...";

    try {
        const { data, error } = await supabase
            .from("memory_scores")
            .select("username, best_score")
            .order("best_score", { ascending: false })
            .limit(10);

        if (error) throw error;

        list.innerHTML = "";

        if (!data || data.length === 0) {
            list.textContent = "Aucun record pour le moment. Sois le premier !";
            return;
        }

        data.forEach((player, index) => {
            const row = document.createElement("div");
            row.className = "memory-ranking-row";

            const name = document.createElement("span");
            name.className = "memory-ranking-player";

            const medals = ["🥇", "🥈", "🥉"];
            name.textContent =
                (medals[index] || `#${index + 1}`) + " " + player.username;

            const score = document.createElement("span");
            score.className = "memory-ranking-score";
            score.textContent = player.best_score + " manches";

            row.append(name, score);
            list.appendChild(row);
        });

    } catch (error) {
        console.error("Erreur classement mémoire :", error);
        list.textContent = "Impossible de charger le classement.";
    }
}

// ===================================
// ENREGISTRER UN RECORD
// ===================================

async function saveMemoryRecord(score) {
    const message = document.getElementById("memory-online-message");

    try {
        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError) throw userError;

        const user = userData.user;

        if (!user) {
            if (message) {
                message.textContent =
                    "Connecte-toi pour apparaître dans le classement mondial !";
            }
            return;
        }

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("username")
            .eq("user_id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        const username =
            profile?.username ||
            user.user_metadata?.username ||
            user.email?.split("@")[0] ||
            "Joueur";

        const { data: existing, error: existingError } = await supabase
            .from("memory_scores")
            .select("best_score")
            .eq("user_id", user.id)
            .maybeSingle();

        if (existingError) throw existingError;

        if (existing && score <= existing.best_score) {
            if (message) {
                message.textContent =
                    "Ton record mondial est toujours de " +
                    existing.best_score + " manches.";
            }
            return;
        }

        const { error: saveError } = await supabase
            .from("memory_scores")
            .upsert({
                user_id: user.id,
                username: username,
                best_score: score,
                updated_at: new Date().toISOString()
            }, {
                onConflict: "user_id"
            });

        if (saveError) throw saveError;

        if (message) {
            message.textContent =
                "🏆 Ton nouveau record est enregistré dans le classement mondial !";
        }

        await loadMemoryLeaderboard();

    } catch (error) {
        console.error("Erreur enregistrement record mémoire :", error);

        if (message) {
            message.textContent =
                "Erreur lors de l'enregistrement : " + error.message;
        }
    }
}

// ===================================
// OUTILS DU JEU
// ===================================

function sleep(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function activateButton(index) {
    const button = document.querySelector(
        `.memory-button[data-color="${index}"]`
    );

    if (!button) return;

    button.classList.add("active");

    setTimeout(() => {
        button.classList.remove("active");
    }, 350);
}

// ===================================
// AFFICHER LA SÉQUENCE
// ===================================

async function showSequence() {
    isShowingSequence = true;

    memoryStatus.textContent = "👀 OBSERVE BIEN !";
    memoryMessage.textContent =
        "Mémorise les couleurs dans le bon ordre.";

    memoryButtons.forEach(button => {
        button.disabled = true;
    });

    await sleep(600);

    for (const color of sequence) {
        activateButton(color);
        await sleep(650);
    }

    memoryButtons.forEach(button => {
        button.disabled = false;
    });

    isShowingSequence = false;

    memoryStatus.textContent = "🎮 À TON TOUR !";
    memoryMessage.textContent = "Reproduis la séquence !";
}

// ===================================
// SCORE
// ===================================

function updateScore() {
    memoryScore.textContent = "Manche : " + round;
    memoryCurrent.textContent = round;
}

// ===================================
// DÉMARRER
// ===================================

function startGame() {
    sequence = [];
    playerSequence = [];
    round = 0;
    isPlaying = true;

    memoryStart.disabled = true;
    memoryStart.textContent = "JEU EN COURS";

    memoryMessage.textContent = "Prépare-toi...";
    memoryStatus.textContent = "🧠 CONCENTRATION !";

    updateScore();
    nextRound();
}

// ===================================
// MANCHE SUIVANTE
// ===================================

async function nextRound() {
    if (!isPlaying) return;

    round++;
    playerSequence = [];

    updateScore();

    const randomColor = Math.floor(Math.random() * 4);
    sequence.push(randomColor);

    await sleep(500);

    if (isPlaying) {
        await showSequence();
    }
}

// ===================================
// FIN DU JEU
// ===================================

function endGame() {
    isPlaying = false;
    isShowingSequence = false;

    memoryButtons.forEach(button => {
        button.disabled = true;
        button.classList.remove("active");
    });

    const completedRounds = round - 1;

    memoryStatus.textContent = "❌ PERDU !";
    memoryMessage.textContent =
        "Tu as réussi " + completedRounds + " manches. Essaie encore !";

    if (completedRounds > bestScore) {
        bestScore = completedRounds;

        localStorage.setItem(
            "willouyt_memory_best",
            bestScore
        );

        memoryBest.textContent = bestScore;

        memoryMessage.textContent =
            "🏆 NOUVEAU RECORD PERSONNEL ! " +
            bestScore + " manches !";
    }

    memoryStart.disabled = false;
    memoryStart.textContent = "REJOUER";
}

// ===================================
// CLICS SUR LES COULEURS
// ===================================

memoryButtons.forEach(button => {

    button.disabled = true;

    button.addEventListener("click", async () => {

        if (!isPlaying || isShowingSequence) return;

        const color = Number(button.dataset.color);

        activateButton(color);

        playerSequence.push(color);

        const currentPosition = playerSequence.length - 1;

        if (playerSequence[currentPosition] !== sequence[currentPosition]) {
            endGame();
            return;
        }

        if (playerSequence.length === sequence.length) {
            memoryStatus.textContent = "✅ BIEN JOUÉ !";
            memoryMessage.textContent =
                "Tu as réussi la manche " + round + " !";

            memoryButtons.forEach(button => {
                button.disabled = true;
            });

            // Sauvegarde du record à chaque manche réussie
            if (round > bestScore) {
                bestScore = round;

                localStorage.setItem(
                    "willouyt_memory_best",
                    bestScore
                );

                memoryBest.textContent = bestScore;
            }

            await saveMemoryRecord(round);

            await sleep(900);

            if (isPlaying) {
                nextRound();
            }
        }

    });

});

// ===================================
// BOUTON COMMENCER
// ===================================

memoryStart.addEventListener("click", startGame);

// ===================================
// CONNEXION / CLASSEMENT
// ===================================

supabase.auth.onAuthStateChange(() => {
    setTimeout(() => {
        loadMemoryLeaderboard();
    }, 0);
});

// ===================================
// INITIALISATION
// ===================================

loadMemoryLeaderboard();

}


