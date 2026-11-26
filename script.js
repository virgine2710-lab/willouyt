
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ===================================
// CONNEXION SUPABASE
// ===================================

const SUPABASE_URL = "https://wlqcpswgltlhwffwfcfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_s1EgpOezJzo12A4uFNLqGA_Z6-tEt4e";

const ADMIN_UID = "b066deff-2dde-46a1-9a43-4dff8db12da5";
const BUCKET_NAME = "challenge-proofs";
const NEWS_BUCKET = "news-images";
const PROFILE_BUCKET = "profile-photos";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let currentSession = null;

// ===================================
// COMPTEUR YOUTUBE
// ===================================

async function updateYouTubeSubscribers() {
    const counter = document.getElementById("subscriber-count");
    if (!counter) return;

    try {
        const { data, error } = await supabase.functions.invoke("youtube-subscribers");

        if (error) throw error;
        if (!data || data.success !== true) {
            throw new Error(data?.error || "Réponse YouTube invalide.");
        }

        counter.textContent = Number(data.subscribers).toLocaleString("fr-FR");
    } catch (error) {
        console.error("Erreur compteur YouTube :", error);
        counter.textContent = "Indisponible";
    }
}

updateYouTubeSubscribers();
setInterval(updateYouTubeSubscribers, 5 * 60 * 1000);

// ===================================
// LES 6 DÉFIS
// ===================================

const challenges = [
    {
        id: "subscribe_youtube",
        name: "S'abonner à la chaîne YouTube",
        description: "Abonne-toi à la chaîne WILLouYT.",
        details: "Envoie une capture d'écran montrant ton abonnement à la chaîne.",
        points: 10,
        icon: "🔔"
    },
    {
        id: "like_video",
        name: "Mettre un like à une vidéo récente",
        description: "Like une vidéo récente de WILLouYT.",
        details: "Envoie une capture d'écran montrant ton like.",
        points: 10,
        icon: "👍"
    },
    {
        id: "comment_video",
        name: "Écrire un commentaire sous une vidéo",
        description: "Laisse un commentaire sous une vidéo.",
        details: "Envoie une capture d'écran de ton commentaire.",
        points: 20,
        icon: "💬"
    },
    {
        id: "join_discord",
        name: "Rejoindre le serveur Discord",
        description: "Rejoins le serveur Discord WILLouYT.",
        details: "Envoie une capture d'écran montrant que tu as rejoint le serveur.",
        points: 20,
        icon: "🎮"
    },
    {
        id: "participate_event",
        name: "Participer à un événement avec WillouYT",
        description: "Participe à un événement avec moi.",
        details: "Envoie une capture d'écran de ta participation.",
        points: 30,
        icon: "🎉"
    },
    {
        id: "suggest_video",
        name: "Proposer une idée de vidéo",
        description: "Propose une idée de vidéo pour la chaîne.",
        details: "Écris ton idée dans la zone de texte.",
        points: 15,
        icon: "💡"
    }
];

// ===================================
// RÉCOMPENSES
// ===================================

const rewards = [
    {
        name: "Fan WILLouYT",
        description: "Une récompense pour les premiers participants.",
        points: 50,
        icon: "💜"
    },
    {
        name: "Super fan",
        description: "Une récompense pour les abonnés actifs.",
        points: 150,
        icon: "🌟"
    },
    {
        name: "Légende",
        description: "La récompense ultime !",
        points: 500,
        icon: "👑"
    }
];

// ===================================
// NIVEAUX WILLouYT
// ===================================

const levelThresholds = [
    0,
    100,
    250,
    500,
    1000,
    2000,
    3500,
    5000,
    7500,
    10000
];

const levelTitles = [
    "Débutant WILLouYT",
    "Fan WILLouYT",
    "Super fan",
    "Abonné fidèle",
    "Expert WILLouYT",
    "Élite WILLouYT",
    "Champion WILLouYT",
    "Légende WILLouYT",
    "Maître WILLouYT",
    "ULTIME LÉGENDE"
];

function updateMemberLevel(points) {
    const levelElement = document.getElementById("member-level");
    const titleElement = document.getElementById("level-title");
    const progressBar = document.getElementById("level-progress-bar");
    const progressText = document.getElementById("level-progress-text");
    const nextElement = document.getElementById("level-next");

    if (!levelElement || !titleElement || !progressBar || !progressText || !nextElement) {
        return;
    }

    points = Math.max(0, Number(points) || 0);

    let levelIndex = 0;

    for (let i = 0; i < levelThresholds.length; i++) {
        if (points >= levelThresholds[i]) {
            levelIndex = i;
        }
    }

    const level = levelIndex + 1;
    const currentThreshold = levelThresholds[levelIndex];
    const nextThreshold = levelThresholds[levelIndex + 1];

    levelElement.textContent = level;
    titleElement.textContent = levelTitles[levelIndex];

    if (nextThreshold === undefined) {
        progressBar.style.width = "100%";
        progressText.textContent = `${points.toLocaleString("fr-FR")} XP`;
        nextElement.textContent = "🏆 Tu as atteint le niveau maximum !";
        return;
    }

    const progress = points - currentThreshold;
    const needed = nextThreshold - currentThreshold;
    const percentage = Math.min(100, (progress / needed) * 100);

    progressBar.style.width = percentage + "%";
    progressText.textContent = `${progress} / ${needed} XP`;
    nextElement.textContent =
        `Encore ${nextThreshold - points} XP pour passer au niveau ${level + 1} !`;
}

// ===================================
// STYLES SUPPLÉMENTAIRES
// ===================================

const extraStyles = document.createElement("style");

extraStyles.textContent = `
.proof-modal {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,.85);
    justify-content: center;
    align-items: center;
    padding: 15px;
}
.proof-modal.active { display: flex; }

.proof-box {
    background: #211b35;
    color: white;
    padding: 25px;
    border-radius: 18px;
    width: 100%;
    max-width: 480px;
    max-height: 90vh;
    overflow-y: auto;
}
.proof-box textarea, .proof-box input {
    box-sizing: border-box;
    width: 100%;
    margin: 10px 0;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid #76649e;
}
.proof-box textarea { min-height: 110px; resize: vertical; }
.proof-box button { margin-top: 10px; }

.portal-panel {
    margin: 25px 0;
    padding: 20px;
    border-radius: 15px;
    background: rgba(120, 80, 180, .15);
    color: white;
}
.submission-card {
    background: rgba(0,0,0,.2);
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 12px;
    padding: 15px;
    margin: 12px 0;
    overflow-wrap: anywhere;
}
.submission-card button, .submission-card a { margin: 6px; }
.proof-status { font-weight: bold; margin-top: 8px; }
.portal-message { margin-top: 12px; color: #cfc2ff; }

.profile-input {
    box-sizing: border-box;
    width: 100%;
    max-width: 350px;
    padding: 12px;
    margin: 10px 0;
    border-radius: 8px;
    border: 1px solid #76649e;
}
.leaderboard-card {
    background: rgba(120, 80, 180, .15);
    border: 1px solid rgba(255,255,255,.12);
    border-radius: 12px;
    padding: 15px;
    margin: 12px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    color: white;
}
.leaderboard-position { font-size: 22px; font-weight: bold; }
.leaderboard-points { font-weight: bold; color: #c9a7ff; }
.profile-name { font-size: 20px; font-weight: bold; color: #d7bdff; }

/* PHOTOS DE PROFIL DANS LE CLASSEMENT */

.leaderboard-avatar {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #a477ff;
    flex-shrink: 0;
}

.leaderboard-avatar-placeholder {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    background: #211b35;
    border: 2px solid #a477ff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 23px;
    flex-shrink: 0;
}

.leaderboard-member {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
}

/* ACTUALITÉS */

.news-card {
    background: rgba(120, 80, 180, .15);
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 15px;
    padding: 20px;
    margin: 15px 0;
    color: white;
    overflow-wrap: anywhere;
}
.news-card.featured {
    border: 2px solid #c9a7ff;
    background: rgba(120, 80, 180, .28);
}
.news-featured-label {
    display: inline-block;
    background: #8b5cf6;
    color: white;
    padding: 6px 12px;
    border-radius: 20px;
    margin-bottom: 12px;
    font-weight: bold;
}
.news-image {
    width: 100%;
    max-height: 320px;
    object-fit: cover;
    border-radius: 12px;
    margin: 12px 0;
}
.news-category {
    display: inline-block;
    background: rgba(180, 130, 255, .2);
    color: #d7bdff;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 13px;
    margin-bottom: 10px;
}
.news-date { color: #c5b9df; font-size: 13px; }
.news-content { white-space: pre-wrap; line-height: 1.6; }
.news-link {
    display: inline-block;
    margin-top: 12px;
    color: #d7bdff;
    font-weight: bold;
}
.news-admin-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 15px;
}
.news-admin-form input,
.news-admin-form textarea,
.news-admin-form select {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid #76649e;
    background: #fff;
    color: #222;
    font: inherit;
}
.news-admin-form textarea { min-height: 130px; resize: vertical; }
.news-admin-form label { font-weight: bold; }
.news-admin-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
}
.news-admin-actions button { margin: 4px; }
.news-draft-label { color: #ffd27d; font-weight: bold; margin-top: 8px; }

/* NIVEAUX WILLouYT */

.level-card {
    background: linear-gradient(135deg, #30204d, #171126);
    border: 1px solid #a477ff;
    border-radius: 15px;
    padding: 20px;
    margin: 20px 0;
    color: white;
}

.level-card h2 {
    color: #d7bdff;
    margin-bottom: 8px;
}

.level-progress-background {
    width: 100%;
    height: 16px;
    background: #171126;
    border-radius: 20px;
    overflow: hidden;
    margin: 15px 0;
}

#level-progress-bar {
    width: 0%;
    height: 100%;
    background: linear-gradient(90deg, #8b5cf6, #d7bdff);
    border-radius: 20px;
    transition: width 0.5s ease;
}

#level-progress-text {
    font-weight: bold;
    color: #d7bdff;
}

#level-next {
    color: #c5b9df;
    margin-top: 8px;
}
`;

document.head.appendChild(extraStyles);

// ===================================
// FENÊTRE D'ENVOI DE PREUVE
// ===================================

let selectedChallenge = null;

function createProofModal() {
    if (document.getElementById("proof-modal")) return;

    const modal = document.createElement("div");
    modal.id = "proof-modal";
    modal.className = "proof-modal";

    modal.innerHTML = `
        <div class="proof-box">
            <button class="proof-close" id="proof-close">✕</button>
            <h2 id="proof-title">Envoyer ma preuve</h2>
            <p id="proof-description"></p>
            <label for="proof-text">Message ou explication :</label>
            <textarea id="proof-text" placeholder="Écris ici ton message ou ton idée..."></textarea>
            <label for="proof-file">Capture d'écran :</label>
            <input type="file" id="proof-file" accept="image/png,image/jpeg,image/webp">
            <p class="portal-message">Image acceptée : PNG, JPG ou WEBP. Taille maximale : 5 MB.</p>
            <p id="proof-message" class="portal-message"></p>
            <button class="main-button" id="send-proof-button">Envoyer ma preuve</button>
        </div>
    `;

    document.body.appendChild(modal);
    document.getElementById("proof-close").onclick = closeProofModal;

    modal.addEventListener("click", event => {
        if (event.target === modal) closeProofModal();
    });

    document.getElementById("send-proof-button").onclick = sendProof;
}

function openProofModal(challenge) {
    if (!currentSession) {
        alert("Tu dois être connecté pour envoyer une preuve !");
        openAuth();
        return;
    }

    selectedChallenge = challenge;
    document.getElementById("proof-title").textContent = challenge.name;
    document.getElementById("proof-description").textContent = challenge.details;
    document.getElementById("proof-text").value = "";
    document.getElementById("proof-file").value = "";
    document.getElementById("proof-message").textContent = "";

    const button = document.getElementById("send-proof-button");
    button.disabled = false;
    button.textContent = "Envoyer ma preuve";

    document.getElementById("proof-modal").classList.add("active");
}

function closeProofModal() {
    document.getElementById("proof-modal").classList.remove("active");
    selectedChallenge = null;
}

// ===================================
// ENVOYER UNE PREUVE
// ===================================

async function sendProof() {
    if (!currentSession || !selectedChallenge) {
        alert("Connecte-toi pour envoyer une preuve.");
        openAuth();
        return;
    }

    const button = document.getElementById("send-proof-button");
    const message = document.getElementById("proof-message");
    const proofText = document.getElementById("proof-text").value.trim();
    const file = document.getElementById("proof-file").files[0];

    if (!proofText && !file) {
        message.textContent = "Ajoute un message ou une capture d'écran.";
        return;
    }

    if (file) {
        const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            message.textContent = "Format non accepté. Utilise PNG, JPG ou WEBP.";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            message.textContent = "Ton image dépasse la limite de 5 MB.";
            return;
        }
    }

    button.disabled = true;
    button.textContent = "Envoi en cours...";
    message.textContent = "";

    let uploadedPath = null;

    try {
        if (file) {
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            uploadedPath = `${currentSession.user.id}/${crypto.randomUUID()}-${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(uploadedPath, file, {
                    contentType: file.type,
                    upsert: false
                });

            if (uploadError) throw uploadError;
        }

        const { error } = await supabase.from("challenge_submissions").insert({
            user_id: currentSession.user.id,
            challenge_id: selectedChallenge.id,
            proof_text: proofText || null,
            proof_url: uploadedPath,
            status: "pending"
        });

        if (error) {
            if (uploadedPath) {
                await supabase.storage.from(BUCKET_NAME).remove([uploadedPath]);
            }
            throw error;
        }

        message.textContent = "Preuve envoyée ! Elle attend ta validation.";
        message.style.color = "#a8ffb0";
        button.textContent = "Preuve envoyée !";

        await refreshMemberArea();
        setTimeout(closeProofModal, 1400);

    } catch (error) {
        console.error("Erreur envoi preuve :", error);
        message.textContent = error.message || "Impossible d'envoyer la preuve.";
        message.style.color = "#ffb3b3";
        button.disabled = false;
        button.textContent = "Envoyer ma preuve";
    }
}

// ===================================
// AFFICHAGE DES DÉFIS
// ===================================

function displayChallenges() {
    const container = document.getElementById("challenges-list");
    if (!container) return;

    container.innerHTML = "";

    challenges.forEach(challenge => {
        const card = document.createElement("div");
        card.className = "game-card";

        const icon = document.createElement("div");
        icon.className = "card-icon";
        icon.textContent = challenge.icon;

        const title = document.createElement("h3");
        title.textContent = challenge.name;

        const description = document.createElement("p");
        description.textContent = challenge.description;

        const points = document.createElement("strong");
        points.textContent = `+${challenge.points} points`;

        const button = document.createElement("button");
        button.className = "main-button";
        button.textContent = "Envoyer ma preuve";
        button.addEventListener("click", () => openProofModal(challenge));

        card.append(icon, title, description, points, button);
        container.appendChild(card);
    });
}

// ===================================
// AFFICHAGE DES RÉCOMPENSES
// ===================================

function displayRewards() {
    const container = document.getElementById("rewards-list");
    if (!container) return;

    container.innerHTML = "";

    rewards.forEach(reward => {
        const card = document.createElement("div");
        card.className = "game-card";

        const icon = document.createElement("div");
        icon.className = "card-icon";
        icon.textContent = reward.icon;

        const title = document.createElement("h3");
        title.textContent = reward.name;

        const description = document.createElement("p");
        description.textContent = reward.description;

        const points = document.createElement("strong");
        points.textContent = `${reward.points} points`;

        card.append(icon, title, description, points);
        container.appendChild(card);
    });
}

// ===================================
// ESPACE MEMBRE ET ADMINISTRATEUR
// ===================================

function createMemberPanels() {
    const challengesContainer = document.getElementById("challenges-list");
    if (!challengesContainer) return;

    if (!document.getElementById("member-dashboard")) {
        const panel = document.createElement("div");
        panel.id = "member-dashboard";
        panel.className = "portal-panel";

        panel.innerHTML = `
            <h2>👤 Mon profil</h2>
            <p id="my-username-display" class="profile-name">Chargement du profil...</p>
            <label for="profile-username">Modifier mon pseudo :</label>
            <input type="text" id="profile-username" class="profile-input" maxlength="20" placeholder="Ton nouveau pseudo">
            <br>
            <button class="main-button" id="save-username-button">Enregistrer mon pseudo</button>
            <p id="profile-message" class="portal-message"></p>
            <hr>
            <h2>⭐ Mes points</h2>
            <p id="my-points">Connecte-toi pour voir tes points.</p>

            <div id="level-card" class="level-card">
                <h2>⭐ NIVEAU <span id="member-level">1</span></h2>
                <p id="level-title">Débutant WILLouYT</p>

                <div class="level-progress-background">
                    <div id="level-progress-bar"></div>
                </div>

                <p id="level-progress-text">0 / 100 XP</p>
                <p id="level-next">Encore 100 XP pour passer au niveau 2 !</p>
            </div>

            <h3>Mes preuves envoyées</h3>
            <div id="my-submissions"></div>
        `;

        challengesContainer.insertAdjacentElement("afterend", panel);
        document.getElementById("save-username-button").addEventListener("click", updateMyUsername);
    }

    if (!document.getElementById("admin-dashboard")) {
        const panel = document.createElement("div");
        panel.id = "admin-dashboard";
        panel.className = "portal-panel";
        panel.hidden = true;

        panel.innerHTML = `
            <h2>🔐 Administration WILLouYT</h2>
            <p>Demandes de validation des abonnés</p>
            <div id="admin-submissions">Chargement...</div>
            <hr>
            <h2>📢 Gestion des actualités</h2>
            <p>Crée et publie les nouvelles de WILLouYT.</p>

            <form id="news-admin-form" class="news-admin-form">
                <label for="news-title">Titre de l'actualité</label>
                <input type="text" id="news-title" maxlength="100" placeholder="Exemple : Nouveau live samedi !" required>

                <label for="news-category">Catégorie</label>
                <select id="news-category">
                    <option value="Annonce">📢 Annonce</option>
                    <option value="Vidéo">🎬 Vidéo</option>
                    <option value="Live">🔴 Live</option>
                    <option value="Événement">🎮 Événement</option>
                    <option value="Concours">🎁 Concours</option>
                </select>

                <label for="news-content">Contenu de l'actualité</label>
                <textarea id="news-content" maxlength="5000" placeholder="Écris ton actualité ici..." required></textarea>

                <label for="news-image">Image de l'actualité (facultatif)</label>
                <input type="file" id="news-image" accept="image/png,image/jpeg,image/webp">
                <small>PNG, JPG ou WEBP — maximum 5 MB.</small>

                <label for="news-link">Lien (facultatif)</label>
                <input type="url" id="news-link" placeholder="https://www.youtube.com/...">

                <label>
                    <input type="checkbox" id="news-featured">
                    📌 Mettre cette actualité à la une
                </label>

                <label>
                    <input type="checkbox" id="news-publish-now" checked>
                    Publier immédiatement
                </label>

                <button type="submit" class="main-button" id="news-submit-button">Publier l'actualité</button>
                <p id="news-admin-message" class="portal-message"></p>
            </form>

            <hr>
            <h3>🗂️ Mes actualités publiées et brouillons</h3>
            <div id="admin-news-list">Chargement...</div>
        `;

        document.getElementById("member-dashboard").insertAdjacentElement("afterend", panel);
        document.getElementById("news-admin-form").addEventListener("submit", createNewsPost);
    }
}

// ===================================
// CRÉER / RÉCUPÉRER MON PROFIL
// ===================================

async function loadMyProfile() {
    if (!currentSession) return;

    const user = currentSession.user;

    let { data: profile, error } = await supabase
        .from("profiles")
        .select("user_id, username")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Erreur profil :", error);
        document.getElementById("my-username-display").textContent = "Impossible de charger le profil.";
        return;
    }

    if (!profile) {
        const username = user.user_metadata?.username || user.email?.split("@")[0] || "Membre";

        const { data: newProfile, error: insertError } = await supabase
            .from("profiles")
            .insert({ user_id: user.id, username })
            .select("user_id, username")
            .single();

        if (insertError) {
            console.error("Erreur création profil :", insertError);
            document.getElementById("my-username-display").textContent = "Erreur lors de la création du profil.";
            return;
        }

        profile = newProfile;
    }

    document.getElementById("my-username-display").textContent = "@" + profile.username;
    document.getElementById("profile-username").value = profile.username;
}

// ===================================
// MODIFIER MON PSEUDO
// ===================================

async function updateMyUsername() {
    if (!currentSession) return;

    const input = document.getElementById("profile-username");
    const message = document.getElementById("profile-message");
    const button = document.getElementById("save-username-button");
    const username = input.value.trim();

    if (username.length < 3 || username.length > 20) {
        message.textContent = "Le pseudo doit contenir entre 3 et 20 caractères.";
        message.style.color = "#ffb3b3";
        return;
    }

    button.disabled = true;
    button.textContent = "Enregistrement...";

    try {
        const { error } = await supabase.rpc("update_my_username", { new_username: username });
        if (error) throw error;

        message.textContent = "Ton pseudo a bien été modifié !";
        message.style.color = "#a8ffb0";
        document.getElementById("my-username-display").textContent = "@" + username;
        await loadLeaderboard();

    } catch (error) {
        console.error("Erreur modification pseudo :", error);
        message.textContent = error.message || "Impossible de modifier le pseudo.";
        message.style.color = "#ffb3b3";
    } finally {
        button.disabled = false;
        button.textContent = "Enregistrer mon pseudo";
    }
}

// ===================================
// CHARGER LE CLASSEMENT AVEC LES PHOTOS
// ===================================

async function loadLeaderboard() {
    const container = document.getElementById("leaderboard-list");
    if (!container) return;

    if (!currentSession) {
        container.textContent = "Connecte-toi pour découvrir le classement des abonnés.";
        return;
    }

    container.textContent = "Chargement du classement...";

    const { data, error } = await supabase
        .from("subscriber_leaderboard")
        .select("username, points")
        .order("points", { ascending: false })
        .order("username", { ascending: true });

    if (error) {
        console.error("Erreur classement :", error);
        container.textContent = "Impossible de charger le classement.";
        return;
    }

    const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("username, avatar_url");

    if (profilesError) {
        console.error("Erreur chargement des photos :", profilesError);
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.textContent = "Aucun membre dans le classement pour le moment.";
        return;
    }

    data.forEach((member, index) => {
        const card = document.createElement("div");
        card.className = "leaderboard-card";

        const left = document.createElement("div");
        left.className = "leaderboard-member";

        const position = document.createElement("span");
        position.className = "leaderboard-position";

        position.textContent =
            index === 0 ? "🥇" :
            index === 1 ? "🥈" :
            index === 2 ? "🥉" :
            `#${index + 1}`;

        const profile = profiles?.find(
            item => item.username === member.username
        );

        if (profile?.avatar_url) {
            const avatar = document.createElement("img");
            avatar.className = "leaderboard-avatar";

            const { data: imageData } = supabase.storage
                .from(PROFILE_BUCKET)
                .getPublicUrl(profile.avatar_url);

            avatar.src = imageData.publicUrl;
            avatar.alt = "Photo de " + member.username;
            avatar.loading = "lazy";

            avatar.onerror = () => {
                const placeholder = document.createElement("div");
                placeholder.className = "leaderboard-avatar-placeholder";
                placeholder.textContent = "👤";
                avatar.replaceWith(placeholder);
            };

            left.appendChild(avatar);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "leaderboard-avatar-placeholder";
            placeholder.textContent = "👤";
            left.appendChild(placeholder);
        }

        const username = document.createElement("strong");
        username.textContent = member.username;

        left.append(position, username);

        const points = document.createElement("span");
        points.className = "leaderboard-points";
        points.textContent = `${member.points} points`;

        card.append(left, points);
        container.appendChild(card);
    });
}

// ===================================
// AFFICHER LES PREUVES
// ===================================

function addSubmissionCard(container, submission, adminMode = false) {
    const card = document.createElement("div");
    card.className = "submission-card";

    const challenge = challenges.find(item => item.id === submission.challenge_id);
    const title = document.createElement("h3");
    title.textContent = challenge ? challenge.name : "Défi inconnu";
    card.appendChild(title);

    if (adminMode) {
        const user = document.createElement("p");
        user.textContent = `Identifiant du membre : ${submission.user_id}`;
        card.appendChild(user);
    }

    if (submission.proof_text) {
        const text = document.createElement("p");
        text.textContent = submission.proof_text;
        card.appendChild(text);
    }

    if (submission.proof_url) {
        const imageLink = document.createElement("a");
        imageLink.textContent = "Chargement de la capture...";
        imageLink.href = "#";
        imageLink.target = "_blank";
        imageLink.rel = "noopener noreferrer";
        card.appendChild(imageLink);

        supabase.storage.from(BUCKET_NAME)
            .createSignedUrl(submission.proof_url, 3600)
            .then(({ data, error }) => {
                if (!error && data?.signedUrl) {
                    imageLink.href = data.signedUrl;
                    imageLink.textContent = "Voir la capture d'écran";
                } else {
                    imageLink.textContent = "Image indisponible";
                }
            });
    }

    const status = document.createElement("p");
    status.className = "proof-status";
    const statusNames = {
        pending: "⏳ En attente",
        approved: "✅ Acceptée",
        rejected: "❌ Refusée"
    };
    status.textContent = statusNames[submission.status] || submission.status;
    card.appendChild(status);

    if (adminMode && submission.status === "pending") {
        const approveButton = document.createElement("button");
        approveButton.className = "main-button";
        approveButton.textContent = "✅ Accepter";
        approveButton.onclick = () => reviewSubmission(submission.id, true);

        const rejectButton = document.createElement("button");
        rejectButton.className = "main-button";
        rejectButton.textContent = "❌ Refuser";
        rejectButton.onclick = () => reviewSubmission(submission.id, false);

        card.append(approveButton, rejectButton);
    }

    container.appendChild(card);
}

// ===================================
// ACTUALITÉS : OUTILS
// ===================================

function formatNewsDate(dateValue) {
    return new Date(dateValue).toLocaleString("fr-FR", {
        dateStyle: "long",
        timeStyle: "short"
    });
}

function getNewsImageUrl(imagePath) {
    if (!imagePath) return null;

    const { data } = supabase.storage
        .from(NEWS_BUCKET)
        .getPublicUrl(imagePath);

    return data?.publicUrl || null;
}

// ===================================
// ACTUALITÉS : AFFICHAGE
// ===================================

function createNewsCard(post, adminMode = false) {
    const card = document.createElement("article");
    card.className = post.is_featured ? "news-card featured" : "news-card";

    if (post.is_featured) {
        const featuredLabel = document.createElement("div");
        featuredLabel.className = "news-featured-label";
        featuredLabel.textContent = "📌 À LA UNE";
        card.appendChild(featuredLabel);
    }

    const category = document.createElement("span");
    category.className = "news-category";
    category.textContent = post.category || "Annonce";

    const title = document.createElement("h3");
    title.textContent = post.title;

    const date = document.createElement("p");
    date.className = "news-date";
    date.textContent = formatNewsDate(post.created_at);

    card.append(category, title, date);

    if (post.image_path) {
        const imageUrl = getNewsImageUrl(post.image_path);

        if (imageUrl) {
            const image = document.createElement("img");
            image.className = "news-image";
            image.src = imageUrl;
            image.alt = post.title || "Image de l'actualité";
            image.loading = "lazy";
            card.appendChild(image);
        }
    }

    const content = document.createElement("p");
    content.className = "news-content";
    content.textContent = post.content;
    card.appendChild(content);

    if (post.link_url) {
        const link = document.createElement("a");
        link.className = "news-link";
        link.href = post.link_url;
        link.textContent = "🔗 En savoir plus";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
    }

    if (adminMode) {
        const status = document.createElement("p");
        status.className = "news-draft-label";
        status.textContent = post.published ? "✅ Publiée" : "📝 Brouillon";

        const actions = document.createElement("div");
        actions.className = "news-admin-actions";

        const publishButton = document.createElement("button");
        publishButton.className = "main-button";
        publishButton.textContent = post.published ? "Masquer l'actualité" : "Publier l'actualité";
        publishButton.addEventListener("click", () => toggleNewsPublication(post.id, post.published));

        const featuredButton = document.createElement("button");
        featuredButton.className = "main-button";
        featuredButton.textContent = post.is_featured ? "Retirer de la une" : "📌 Mettre à la une";
        featuredButton.addEventListener("click", () => toggleNewsFeatured(post.id, post.is_featured));

        const deleteButton = document.createElement("button");
        deleteButton.className = "main-button";
        deleteButton.textContent = "🗑️ Supprimer";
        deleteButton.addEventListener("click", () => deleteNewsPost(post.id));

        actions.append(publishButton, featuredButton, deleteButton);
        card.append(status, actions);
    }

    return card;
}

// ===================================
// ACTUALITÉS : CHARGEMENT
// ===================================

async function loadNews() {
    const publicContainer = document.getElementById("news-list");
    const adminContainer = document.getElementById("admin-news-list");

    if (!publicContainer) return;

    publicContainer.textContent = "Chargement des actualités...";

    const isAdmin = currentSession && currentSession.user.id === ADMIN_UID;

    let query = supabase
        .from("news_posts")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

    if (!isAdmin) query = query.eq("published", true);

    const { data, error } = await query;

    if (error) {
        console.error("Erreur chargement actualités :", error);
        publicContainer.textContent = "Impossible de charger les actualités pour le moment.";
        if (adminContainer) adminContainer.textContent = "Erreur de chargement.";
        return;
    }

    publicContainer.innerHTML = "";

    const publishedPosts = (data || []).filter(post => post.published);

    if (publishedPosts.length === 0) {
        publicContainer.textContent = "Aucune actualité pour le moment. Reviens bientôt !";
    } else {
        publishedPosts.forEach(post => publicContainer.appendChild(createNewsCard(post)));
    }

    if (isAdmin && adminContainer) {
        adminContainer.innerHTML = "";

        if (!data || data.length === 0) {
            adminContainer.textContent = "Tu n'as pas encore créé d'actualité.";
        } else {
            data.forEach(post => adminContainer.appendChild(createNewsCard(post, true)));
        }
    } else if (adminContainer) {
        adminContainer.innerHTML = "";
    }
}

// ===================================
// ACTUALITÉS : CRÉER
// ===================================

async function createNewsPost(event) {
    event.preventDefault();

    if (!currentSession || currentSession.user.id !== ADMIN_UID) {
        alert("Tu n'as pas l'autorisation de publier une actualité.");
        return;
    }

    const titleInput = document.getElementById("news-title");
    const categoryInput = document.getElementById("news-category");
    const contentInput = document.getElementById("news-content");
    const imageInput = document.getElementById("news-image");
    const linkInput = document.getElementById("news-link");
    const featuredInput = document.getElementById("news-featured");
    const publishInput = document.getElementById("news-publish-now");
    const button = document.getElementById("news-submit-button");
    const message = document.getElementById("news-admin-message");

    const title = titleInput.value.trim();
    const category = categoryInput.value;
    const content = contentInput.value.trim();
    const linkUrl = linkInput.value.trim();
    const imageFile = imageInput.files[0];
    const isFeatured = featuredInput.checked;
    const published = publishInput.checked;

    if (!title || !content) {
        message.textContent = "Remplis le titre et le contenu.";
        return;
    }

    if (linkUrl) {
        try {
            const parsedUrl = new URL(linkUrl);
            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Lien invalide.");
            }
        } catch {
            message.textContent = "Entre un lien valide commençant par https://";
            return;
        }
    }

    if (imageFile) {
        const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

        if (!allowedTypes.includes(imageFile.type)) {
            message.textContent = "Format d'image non accepté. Utilise PNG, JPG ou WEBP.";
            return;
        }

        if (imageFile.size > 5 * 1024 * 1024) {
            message.textContent = "Ton image dépasse la limite de 5 MB.";
            return;
        }
    }

    button.disabled = true;
    button.textContent = "Enregistrement...";
    message.textContent = "";

    let uploadedPath = null;

    try {
        if (imageFile) {
            const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            uploadedPath = `news/${crypto.randomUUID()}-${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from(NEWS_BUCKET)
                .upload(uploadedPath, imageFile, {
                    contentType: imageFile.type,
                    upsert: false
                });

            if (uploadError) throw uploadError;
        }

        if (isFeatured) {
            const { error: clearFeaturedError } = await supabase
                .from("news_posts")
                .update({ is_featured: false })
                .eq("is_featured", true);

            if (clearFeaturedError) throw clearFeaturedError;
        }

        const { error } = await supabase.from("news_posts").insert({
            title,
            category,
            content,
            published,
            image_path: uploadedPath,
            link_url: linkUrl || null,
            is_featured: isFeatured
        });

        if (error) throw error;

        message.textContent = published
            ? "🎉 Actualité publiée avec succès !"
            : "📝 Brouillon enregistré avec succès !";

        message.style.color = "#a8ffb0";

        titleInput.value = "";
        contentInput.value = "";
        imageInput.value = "";
        linkInput.value = "";
        featuredInput.checked = false;
        publishInput.checked = true;

        await loadNews();

    } catch (error) {
        console.error("Erreur création actualité :", error);

        if (uploadedPath) {
            await supabase.storage.from(NEWS_BUCKET).remove([uploadedPath]);
        }

        message.textContent = error.message || "Impossible de créer l'actualité.";
        message.style.color = "#ffb3b3";

    } finally {
        button.disabled = false;
        button.textContent = "Publier l'actualité";
    }
}

// ===================================
// ACTUALITÉS : PUBLIER / MASQUER
// ===================================

async function toggleNewsPublication(postId, currentlyPublished) {
    if (!currentSession || currentSession.user.id !== ADMIN_UID) {
        alert("Action réservée à l'administrateur.");
        return;
    }

    const newStatus = !currentlyPublished;

    if (!confirm(newStatus ? "Veux-tu publier cette actualité ?" : "Veux-tu masquer cette actualité ?")) {
        return;
    }

    const { error } = await supabase
        .from("news_posts")
        .update({ published: newStatus })
        .eq("id", postId);

    if (error) {
        console.error("Erreur modification actualité :", error);
        alert("Impossible de modifier cette actualité : " + error.message);
        return;
    }

    await loadNews();
}

// ===================================
// ACTUALITÉS : À LA UNE
// ===================================

async function toggleNewsFeatured(postId, currentlyFeatured) {
    if (!currentSession || currentSession.user.id !== ADMIN_UID) {
        alert("Action réservée à l'administrateur.");
        return;
    }

    try {
        if (currentlyFeatured) {
            const { error } = await supabase
                .from("news_posts")
                .update({ is_featured: false })
                .eq("id", postId);

            if (error) throw error;
        } else {
            const { error: clearError } = await supabase
                .from("news_posts")
                .update({ is_featured: false })
                .eq("is_featured", true);

            if (clearError) throw clearError;

            const { error: featureError } = await supabase
                .from("news_posts")
                .update({ is_featured: true })
                .eq("id", postId);

            if (featureError) throw featureError;
        }

        await loadNews();

    } catch (error) {
        console.error("Erreur mise à la une :", error);
        alert("Impossible de modifier l'actualité à la une : " + error.message);
    }
}

// ===================================
// ACTUALITÉS : SUPPRIMER
// ===================================

async function deleteNewsPost(postId) {
    if (!currentSession || currentSession.user.id !== ADMIN_UID) {
        alert("Action réservée à l'administrateur.");
        return;
    }

    if (!confirm("Veux-tu vraiment supprimer définitivement cette actualité ?")) {
        return;
    }

    try {
        const { data: post, error: fetchError } = await supabase
            .from("news_posts")
            .select("image_path")
            .eq("id", postId)
            .single();

        if (fetchError) throw fetchError;

        const { error: deleteError } = await supabase
            .from("news_posts")
            .delete()
            .eq("id", postId);

        if (deleteError) throw deleteError;

        if (post?.image_path) {
            const { error: imageError } = await supabase.storage
                .from(NEWS_BUCKET)
                .remove([post.image_path]);

            if (imageError) {
                console.error("L'actualité est supprimée, mais l'image n'a pas pu être supprimée :", imageError);
            }
        }

        await loadNews();

    } catch (error) {
        console.error("Erreur suppression actualité :", error);
        alert("Impossible de supprimer cette actualité : " + error.message);
    }
}

// ===================================
// ACTUALISER L'ESPACE MEMBRE
// ===================================

async function refreshMemberArea() {
    createMemberPanels();

    const pointsElement = document.getElementById("my-points");
    const submissionsElement = document.getElementById("my-submissions");
    const adminPanel = document.getElementById("admin-dashboard");

    if (!pointsElement || !submissionsElement || !adminPanel) return;

    if (!currentSession) {
        document.getElementById("my-username-display").textContent = "Connecte-toi pour voir ton profil.";
        document.getElementById("profile-username").value = "";
        document.getElementById("profile-message").textContent = "";

        pointsElement.textContent = "Connecte-toi pour voir tes points.";

        // Afficher le niveau de départ quand le membre est déconnecté.
        updateMemberLevel(0);

        submissionsElement.textContent = "Aucune connexion.";
        adminPanel.hidden = true;

        await loadLeaderboard();
        await loadNews();
        return;
    }

    const userId = currentSession.user.id;
    await loadMyProfile();

    const { data: pointsData, error: pointsError } = await supabase
        .from("user_points")
        .select("points")
        .eq("user_id", userId)
        .maybeSingle();

    if (pointsError) {
        console.error("Erreur points :", pointsError);
        pointsElement.textContent = "Impossible de charger les points.";
        updateMemberLevel(0);
    } else {
        const totalPoints = pointsData?.points || 0;

        pointsElement.textContent = `${totalPoints} points`;

        // Mettre à jour le niveau selon les points gagnés.
        updateMemberLevel(totalPoints);
    }

    const { data: mySubmissions, error: submissionsError } = await supabase
        .from("challenge_submissions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    submissionsElement.innerHTML = "";

    if (submissionsError) {
        submissionsElement.textContent = "Erreur de chargement.";
        console.error(submissionsError);
    } else if (!mySubmissions || mySubmissions.length === 0) {
        submissionsElement.textContent = "Tu n'as encore envoyé aucune preuve.";
    } else {
        mySubmissions.forEach(submission => addSubmissionCard(submissionsElement, submission));
    }

    if (userId === ADMIN_UID) {
        adminPanel.hidden = false;
        await loadAdminSubmissions();
    } else {
        adminPanel.hidden = true;
    }

    await loadLeaderboard();
    await loadNews();
}

// ===================================
// CHARGER LES DEMANDES ADMIN
// ===================================

async function loadAdminSubmissions() {
    const container = document.getElementById("admin-submissions");
    if (!container) return;

    container.textContent = "Chargement des demandes...";

    const { data, error } = await supabase
        .from("challenge_submissions")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erreur administration :", error);
        container.textContent = "Impossible de charger les demandes.";
        return;
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.textContent = "Aucune preuve envoyée pour le moment.";
        return;
    }

    data.forEach(submission => addSubmissionCard(container, submission, true));
}

// ===================================
// ACCEPTER OU REFUSER UNE PREUVE
// ===================================

async function reviewSubmission(submissionId, approve) {
    const action = approve ? "accepter" : "refuser";

    if (!confirm(`Veux-tu vraiment ${action} cette preuve ?`)) return;

    try {
        const { error } = await supabase.rpc("review_challenge_submission", {
            p_submission_id: submissionId,
            p_approve: approve
        });

        if (error) throw error;

        alert(approve
            ? "Preuve acceptée ! Les points ont été ajoutés."
            : "Preuve refusée.");

        await refreshMemberArea();

    } catch (error) {
        console.error("Erreur validation :", error);
        alert("Erreur : " + error.message);
    }
}

// ===================================
// CONNEXION / INSCRIPTION
// ===================================

const authModal = document.getElementById("auth-modal");
const loginButton = document.getElementById("login-button");
const authClose = document.getElementById("auth-close");
const authForm = document.getElementById("auth-form");

const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");

const usernameGroup = document.getElementById("username-group");
const usernameInput = document.getElementById("auth-username");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");

const switchText = document.getElementById("auth-switch-text");
const switchButton = document.getElementById("auth-switch-button");

let isRegistering = false;

const logoutButton = document.createElement("button");
logoutButton.className = "main-button";
logoutButton.textContent = "Se déconnecter";
logoutButton.style.display = "none";
logoutButton.style.marginTop = "15px";
logoutButton.style.width = "100%";

document.querySelector(".auth-box").appendChild(logoutButton);

function showMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.style.color = success ? "#a8ffb0" : "#ffb3b3";
}

function openAuth() {
    authModal.classList.add("active");
    showMessage("");
}

function closeAuth() {
    authModal.classList.remove("active");
}

loginButton.addEventListener("click", openAuth);
authClose.addEventListener("click", closeAuth);

authModal.addEventListener("click", event => {
    if (event.target === authModal) closeAuth();
});

switchButton.addEventListener("click", () => {
    isRegistering = !isRegistering;

    authTitle.textContent = isRegistering ? "Créer un compte" : "Connexion";
    authSubtitle.textContent = isRegistering ? "Rejoins le portail WILLouYT !" : "Content de te revoir !";
    authSubmit.textContent = isRegistering ? "Créer mon compte" : "Se connecter";

    usernameGroup.hidden = !isRegistering;
    usernameInput.required = isRegistering;

    passwordInput.autocomplete = isRegistering ? "new-password" : "current-password";

    switchText.textContent = isRegistering ? "Déjà un compte ?" : "Pas encore de compte ?";
    switchButton.textContent = isRegistering ? "Se connecter" : "Créer un compte";

    showMessage("");
});

authForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const username = usernameInput.value.trim();

    authSubmit.disabled = true;
    authSubmit.textContent = "Patiente...";
    showMessage("");

    try {
        if (isRegistering) {
            if (username.length < 3) throw new Error("Ton pseudo doit contenir au moins 3 caractères.");
            if (password.length < 6) throw new Error("Ton mot de passe doit contenir au moins 6 caractères.");

            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { username } }
            });

            if (error) throw error;

            if (data.session) {
                showMessage("Compte créé et connecté !", true);
                closeAuth();
            } else {
                showMessage("Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse.", true);
            }
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;

            showMessage("Connexion réussie !", true);
            closeAuth();
        }
    } catch (error) {
        showMessage(error.message);
    } finally {
        authSubmit.disabled = false;
        authSubmit.textContent = isRegistering ? "Créer mon compte" : "Se connecter";
    }
});

// ===================================
// ÉTAT DU COMPTE
// ===================================

function updateAccount(session) {
    currentSession = session;
    loginButton.textContent = session ? "Mon compte" : "Connexion";

    if (authModal.classList.contains("active")) {
        if (session) {
            authTitle.textContent = "Mon espace membre";
            authSubtitle.textContent = session.user.email;
            authForm.style.display = "none";
            document.querySelector(".auth-switch").style.display = "none";
            logoutButton.style.display = "block";
        } else {
            authForm.style.display = "block";
            document.querySelector(".auth-switch").style.display = "block";
            logoutButton.style.display = "none";
        }
    }
}

loginButton.addEventListener("click", () => {
    if (!currentSession) return;

    authTitle.textContent = "Mon espace membre";
    authSubtitle.textContent = currentSession.user.email;
    authForm.style.display = "none";
    document.querySelector(".auth-switch").style.display = "none";
    logoutButton.style.display = "block";
});

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    const { error } = await supabase.auth.signOut();

    logoutButton.disabled = false;

    if (error) {
        showMessage(error.message);
        return;
    }

    authForm.reset();
    isRegistering = false;

    authTitle.textContent = "Connexion";
    authSubtitle.textContent = "Content de te revoir !";

    authForm.style.display = "block";
    document.querySelector(".auth-switch").style.display = "block";
    logoutButton.style.display = "none";

    showMessage("Tu es déconnecté.", true);
    closeAuth();
});

// ===================================
// ÉCOUTER LES CONNEXIONS
// ===================================

supabase.auth.onAuthStateChange((_event, session) => {
    updateAccount(session);

    setTimeout(() => {
        refreshMemberArea();
    }, 0);
});

// ===================================
// DÉMARRAGE
// ===================================

createProofModal();
createMemberPanels();
displayChallenges();
displayRewards();

const { data: sessionData } = await supabase.auth.getSession();
updateAccount(sessionData.session);

await refreshMemberArea();

console.log("Portail WILLouYT chargé !");
console.log("Système de défis et de preuves activé !");
console.log("Système de profils activé !");
console.log("Classement des abonnés avec photos activé !");
console.log("Système Actualités WILLouYT activé !");
console.log("Images, liens et actualité à la une activés !");
console.log("Système de niveaux WILLouYT activé !");

