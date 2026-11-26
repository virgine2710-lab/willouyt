
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://wlqcpswgltlhwffwfcfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_s1EgpOezJzo12A4uFNLqGA_Z6-tEt4e";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const BUCKET = "profile-photos";

let currentUser = null;
let selectedFile = null;
let currentAvatarPath = null;
let originalImage = null;

const modal = document.getElementById("avatar-modal");
const preview = document.getElementById("avatar-preview-image");
const placeholder = document.getElementById("avatar-placeholder");
const fileInput = document.getElementById("avatar-file");
const editor = document.getElementById("avatar-editor");
const message = document.getElementById("avatar-message");

const zoomInput = document.getElementById("avatar-zoom");
const horizontalInput = document.getElementById("avatar-horizontal");
const verticalInput = document.getElementById("avatar-vertical");

function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#a8ffb0" : "#ffb3b3";
}

function getAvatarUrl(path) {
    if (!path) return null;

    const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path);

    return data.publicUrl;
}

// ===================================
// AJOUTER LE BOUTON AU PROFIL
// ===================================

function addAvatarInterface() {
    const dashboard = document.getElementById("member-dashboard");

    if (!dashboard || document.getElementById("profile-avatar-area")) return;

    const area = document.createElement("div");
    area.id = "profile-avatar-area";
    area.style.margin = "20px 0";

    area.innerHTML = `
        <div style="margin-bottom:12px;">
            <img
                id="account-avatar"
                alt="Photo de profil"
                style="
                    width:110px;
                    height:110px;
                    border-radius:50%;
                    object-fit:cover;
                    border:3px solid #a477ff;
                    display:none;
                "
            >
            <div
                id="account-avatar-placeholder"
                style="
                    width:110px;
                    height:110px;
                    border-radius:50%;
                    border:3px solid #a477ff;
                    background:#0e0b18;
                    display:flex;
                    justify-content:center;
                    align-items:center;
                    font-size:45px;
                    margin:auto;
                "
            >👤</div>
        </div>

        <button type="button" class="main-button" id="open-avatar-editor">
            📸 Modifier ma photo de profil
        </button>
    `;

    const heading = dashboard.querySelector("h2");

    if (heading) {
        heading.insertAdjacentElement("afterend", area);
    } else {
        dashboard.prepend(area);
    }

    document.getElementById("open-avatar-editor").addEventListener("click", openEditor);
}

// ===================================
// OUVRIR L'ÉDITEUR
// ===================================

function openEditor() {
    if (!currentUser) {
        alert("Connecte-toi pour modifier ta photo !");
        return;
    }

    fileInput.value = "";
    selectedFile = null;
    originalImage = null;

    editor.hidden = true;
    preview.style.display = "none";
    placeholder.style.display = "flex";

    zoomInput.value = 1;
    horizontalInput.value = 0;
    verticalInput.value = 0;

    showMessage("");
    modal.classList.add("active");
}

document.getElementById("avatar-close").addEventListener("click", () => {
    modal.classList.remove("active");
});

modal.addEventListener("click", event => {
    if (event.target === modal) {
        modal.classList.remove("active");
    }
});

// ===================================
// CHOISIR UNE PHOTO
// ===================================

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showMessage("Format non accepté. Utilise PNG, JPG ou WEBP.");
        fileInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showMessage("La photo ne doit pas dépasser 5 MB.");
        fileInput.value = "";
        return;
    }

    selectedFile = file;

    const reader = new FileReader();

    reader.onload = () => {
        const image = new Image();

        image.onload = () => {
            originalImage = image;

            preview.style.display = "block";
            placeholder.style.display = "none";
            editor.hidden = false;

            updatePreview();
            showMessage("Photo chargée ! Tu peux maintenant la recadrer.", true);
        };

        image.onerror = () => {
            showMessage("Impossible de lire cette image.");
        };

        image.src = reader.result;
    };

    reader.readAsDataURL(file);
});

// ===================================
// RECADRER LA PHOTO
// ===================================

function updatePreview() {
    if (!originalImage) return;

    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;

    const ctx = canvas.getContext("2d");

    const zoom = Number(zoomInput.value);
    const horizontal = Number(horizontalInput.value);
    const vertical = Number(verticalInput.value);

    const imageSize = Math.max(
        canvas.width / originalImage.width,
        canvas.height / originalImage.height
    ) * zoom;

    const width = originalImage.width * imageSize;
    const height = originalImage.height * imageSize;

    const x = (canvas.width - width) / 2
        + horizontal * 2;

    const y = (canvas.height - height) / 2
        + vertical * 2;

    ctx.fillStyle = "#0e0b18";
    ctx.fillRect(0, 0, 400, 400);

    ctx.drawImage(originalImage, x, y, width, height);

    preview.src = canvas.toDataURL("image/jpeg", 0.9);
}

zoomInput.addEventListener("input", updatePreview);
horizontalInput.addEventListener("input", updatePreview);
verticalInput.addEventListener("input", updatePreview);

// ===================================
// ENREGISTRER LA PHOTO
// ===================================

document.getElementById("avatar-save").addEventListener("click", async () => {
    if (!currentUser || !selectedFile || !originalImage) {
        showMessage("Choisis d'abord une photo.");
        return;
    }

    const button = document.getElementById("avatar-save");

    button.disabled = true;
    button.textContent = "Enregistrement...";
    showMessage("");

    let newPath = null;

    try {
        const canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = 400;

        const ctx = canvas.getContext("2d");

        const zoom = Number(zoomInput.value);
        const horizontal = Number(horizontalInput.value);
        const vertical = Number(verticalInput.value);

        const imageSize = Math.max(
            400 / originalImage.width,
            400 / originalImage.height
        ) * zoom;

        const width = originalImage.width * imageSize;
        const height = originalImage.height * imageSize;

        const x = (400 - width) / 2 + horizontal * 2;
        const y = (400 - height) / 2 + vertical * 2;

        ctx.drawImage(originalImage, x, y, width, height);

        const blob = await new Promise(resolve => {
            canvas.toBlob(resolve, "image/jpeg", 0.9);
        });

        if (!blob) {
            throw new Error("Impossible de préparer la photo.");
        }

        newPath = `${currentUser.id}/${crypto.randomUUID()}.jpg`;

        const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(newPath, blob, {
                contentType: "image/jpeg",
                upsert: false
            });

        if (uploadError) throw uploadError;

        const { error: profileError } = await supabase
            .from("profiles")
            .update({ avatar_url: newPath })
            .eq("user_id", currentUser.id);

        if (profileError) {
            await supabase.storage.from(BUCKET).remove([newPath]);
            throw profileError;
        }

        if (currentAvatarPath && currentAvatarPath !== newPath) {
            const { error: deleteError } = await supabase.storage
                .from(BUCKET)
                .remove([currentAvatarPath]);

            if (deleteError) {
                console.warn("Ancienne photo non supprimée :", deleteError);
            }
        }

        currentAvatarPath = newPath;

        displayAvatar(newPath);

        showMessage("🎉 Ta photo de profil a bien été enregistrée !", true);

        button.textContent = "Photo enregistrée !";

        setTimeout(() => {
            modal.classList.remove("active");
        }, 1200);

    } catch (error) {
        console.error("Erreur photo de profil :", error);
        showMessage(error.message || "Impossible d'enregistrer la photo.");
        button.disabled = false;
        button.textContent = "Enregistrer ma photo";
        return;
    }

    button.disabled = false;
    button.textContent = "Enregistrer ma photo";
});

// ===================================
// AFFICHER LA PHOTO
// ===================================

function displayAvatar(path) {
    const avatar = document.getElementById("account-avatar");
    const empty = document.getElementById("account-avatar-placeholder");

    if (!avatar || !empty) return;

    if (!path) {
        avatar.style.display = "none";
        empty.style.display = "flex";
        return;
    }

    avatar.src = getAvatarUrl(path);
    avatar.style.display = "block";
    empty.style.display = "none";
}

// ===================================
// CHARGER LE PROFIL
// ===================================

async function loadAvatar() {
    if (!currentUser) return;

    addAvatarInterface();

    const { data, error } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("user_id", currentUser.id)
        .maybeSingle();

    if (error) {
        console.error("Erreur chargement photo :", error);
        return;
    }

    currentAvatarPath = data?.avatar_url || null;
    displayAvatar(currentAvatarPath);
}

// ===================================
// CONNEXION / DÉCONNEXION
// ===================================

supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;

    setTimeout(() => {
        if (currentUser) {
            loadAvatar();
        } else {
            currentAvatarPath = null;
            displayAvatar(null);
        }
    }, 100);
});

const { data: sessionData } = await supabase.auth.getSession();

currentUser = sessionData.session?.user || null;

if (currentUser) {
    await loadAvatar();
}

console.log("Système de photos de profil WILLouYT activé !");
