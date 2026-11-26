
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ===================================
// CONNEXION SUPABASE
// ===================================

const SUPABASE_URL = "https://wlqcpswgltlhwffwfcfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_s1EgpOezJzo12A4uFNLqGA_Z6-tEt4e";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ===================================
// ÉLÉMENTS DU MINI-JEU
// ===================================

const reflexButton = document.getElementById("reflex-button");
const reflexStatus = document.getElementById("reflex-status");
const reflexMessage = document.getElementById("reflex-message");
const reflexTime = document.getElementById("reflex-time");
const reflexBest = document.getElementById("reflex-best");

let reflexState = "ready";
let startTime = 0;
let waitingTimer = null;
let bestTime = localStorage.getItem("willouyt_best_reflex");

// ===================================
// CRÉER LE CLASSEMENT
// ===================================

function createReflexLeaderboard() {
    if (document.getElementById("reflex-leaderboard")) return;

    const results = document.querySelector(".reflex-results");
    if (!results) return;

    const section = document.createElement("div");
    section.id = "reflex-leaderboard";
    section.className = "portal-panel";

    section.innerHTML = `
        <h2>🏆 CLASSEMENT MONDIAL WILLouYT</h2>
        <p>Les 10 meilleurs temps de réaction des abonnés !</p>
        <div id="reflex-leaderboard-list">
            Chargement du classement...
        </div>
        <p id="reflex-online-message" class="portal-message"></p>
    `;

    results.insertAdjacentElement("afterend", section);
}

// ===================================
// CHARGER LE CLASSEMENT
// ===================================

async function loadReflexLeaderboard() {
    const container = document.getElementById("reflex-leaderboard-list");
    if (!container) return;

    container.textContent = "Chargement du classement...";

    const { data, error } = await supabase
        .from("reflex_scores")
        .select("username, best_time")
        .order("best_time", { ascending: true })
        .limit(10);

    if (error) {
        console.error("Erreur classement réflexes :", error);
        container.textContent = "Impossible de charger le classement.";
        return;
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.textContent = "Aucun record pour le moment. Sois le premier !";
        return;
    }

    data.forEach((player, index) => {
        const card = document.createElement("div");
        card.className = "leaderboard-card";

        const position = document.createElement("span");
        position.className = "leaderboard-position";
        position.textContent =
            index === 0 ? "🥇" :
            index === 1 ? "🥈" :
            index === 2 ? "🥉" :
            `#${index + 1}`;

        const username = document.createElement("strong");
        username.textContent = player.username;

        const time = document.createElement("span");
        time.className = "leaderboard-points";
        time.textContent = player.best_time + " ms";

        card.append(position, username, time);
        container.appendChild(card);
    });
}

// ===================================
// ENREGISTRER UN RECORD SUR SUPABASE
// ===================================

async function saveReflexRecord(reaction) {
    const message = document.getElementById("reflex-online-message");
    if (!message) return;

    try {
        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError) throw userError;

        const user = userData.user;

        if (!user) {
            message.textContent =
                "Connecte-toi pour enregistrer ton record dans le classement mondial !";
            return;
        }

        // Récupérer le pseudo du membre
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
            "Membre";

        // Vérifier si le joueur possède déjà un record
        const { data: existingRecord, error: recordError } = await supabase
            .from("reflex_scores")
            .select("best_time")
            .eq("user_id", user.id)
            .maybeSingle();

        if (recordError) throw recordError;

        if (existingRecord) {
            if (reaction >= existingRecord.best_time) {
                message.textContent =
                    `Ton record mondial est déjà de ${existingRecord.best_time} ms. Continue à t'entraîner !`;
                return;
            }

            const { error: updateError } = await supabase
                .from("reflex_scores")
                .update({
                    username: username,
                    best_time: reaction,
                    updated_at: new Date().toISOString()
                })
                .eq("user_id", user.id);

            if (updateError) throw updateError;

        } else {
            const { error: insertError } = await supabase
                .from("reflex_scores")
                .insert({
                    user_id: user.id,
                    username: username,
                    best_time: reaction
                });

            if (insertError) throw insertError;
        }

        message.textContent = "🏆 Ton record est enregistré dans le classement mondial !";
        message.style.color = "#a8ffb0";

        await loadReflexLeaderboard();

    } catch (error) {
        console.error("Erreur enregistrement record :", error);
        message.textContent =
            "Erreur d'enregistrement : " + error.message;
        message.style.color = "#ffb3b3";
    }
}

// ===================================
// AFFICHER LE MEILLEUR TEMPS LOCAL
// ===================================

if (bestTime !== null && reflexBest) {
    reflexBest.textContent = bestTime + " ms";
}

// ===================================
// FONCTIONNEMENT DU MINI-JEU
// ===================================

if (
    reflexButton &&
    reflexStatus &&
    reflexMessage &&
    reflexTime &&
    reflexBest
) {
    reflexButton.addEventListener("click", () => {

        // DÉMARRER
        if (reflexState === "ready" || reflexState === "finished") {

            clearTimeout(waitingTimer);

            reflexState = "waiting";

            reflexButton.className = "waiting";
            reflexButton.textContent = "ATTENDS LE VERT...";
            reflexStatus.textContent = "⏳ RESTE CONCENTRÉ !";
            reflexMessage.textContent = "Ne clique pas avant le signal vert !";
            reflexTime.textContent = "---";

            const randomDelay = Math.floor(Math.random() * 3000) + 2000;

            waitingTimer = setTimeout(() => {

                reflexState = "go";
                startTime = performance.now();

                reflexButton.className = "go";
                reflexButton.textContent = "CLIQUE MAINTENANT !";
                reflexStatus.textContent = "🟢 C'EST PARTI !";
                reflexMessage.textContent = "VITE ! VITE ! VITE !";

            }, randomDelay);

            return;
        }

        // CLIQUER TROP TÔT
        if (reflexState === "waiting") {

            clearTimeout(waitingTimer);

            reflexState = "finished";

            reflexButton.className = "";
            reflexButton.textContent = "RÉESSAYER";
            reflexStatus.textContent = "🔴 TROP TÔT !";
            reflexMessage.textContent = "Tu as cliqué avant le signal vert !";
            reflexTime.textContent = "---";

            return;
        }

        // RÉACTION
        if (reflexState === "go") {

            const reaction = Math.round(performance.now() - startTime);

            reflexState = "finished";

            reflexButton.className = "";
            reflexButton.textContent = "REJOUER";
            reflexStatus.textContent = "⚡ BIEN JOUÉ !";
            reflexMessage.textContent =
                "Ton temps de réaction : " + reaction + " ms";

            reflexTime.textContent = reaction + " ms";

            if (bestTime === null || reaction < Number(bestTime)) {

                bestTime = reaction;

                localStorage.setItem("willouyt_best_reflex", bestTime);

                reflexBest.textContent = bestTime + " ms";

                reflexMessage.textContent =
                    "🏆 NOUVEAU RECORD ! " + reaction + " ms";

            }

            // Enregistrement du record mondial
            saveReflexRecord(reaction);
        }
    });
}

// ===================================
// DÉMARRAGE
// ===================================

createReflexLeaderboard();
loadReflexLeaderboard();

// Actualiser le classement lors d'une connexion
supabase.auth.onAuthStateChange(() => {
    setTimeout(loadReflexLeaderboard, 0);
});

console.log("Mini-jeu Test de réflexes WILLouYT activé !");
console.log("Classement mondial des réflexes activé !");

