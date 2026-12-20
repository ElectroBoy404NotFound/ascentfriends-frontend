const HUB_API = "https://www.api.ascentstudyhub.dev.nikunjdoke.in";

const HUB_KEYS = {
    token: "hub.token",
    refresh: "hub.refresh",
    user: "hub.user"
};

class HubError extends Error {
    constructor(message, code, status) {
        super(message);
        this.code = code;
        this.status = status;
    }
}

const hubUser = (() => { try { return JSON.parse(localStorage.getItem("hub.user")); } catch (e) { return null; } })();

function hubGetUser() {
    try {
        return JSON.parse(localStorage.getItem(HUB_KEYS.user));
    } catch (e) {
        return null;
    }
}

function hubSaveTokens(data) {
    localStorage.setItem(HUB_KEYS.token, data.token);
    localStorage.setItem(HUB_KEYS.refresh, data.refreshToken);
}

function hubLogout() {
    localStorage.removeItem(HUB_KEYS.token);
    localStorage.removeItem(HUB_KEYS.refresh);
    localStorage.removeItem(HUB_KEYS.user);
    window.location = "/login/index.html";
}

async function hubRefresh() {
    const refreshToken = localStorage.getItem(HUB_KEYS.refresh);
    if (!refreshToken) return false;
    try {
        const res = await fetch(HUB_API + "/userauth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken })
        });
        if (!res.ok) return false;
        hubSaveTokens(await res.json());
        return true;
    } catch (e) {
        return false;
    }
}

async function hubRequest(path, opts = {}, retried = false) {
    const { method = "GET", body, form, auth = true } = opts;
    const headers = {};
    if (auth) {
        const token = localStorage.getItem(HUB_KEYS.token);
        if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    let payload;
    if (form) {
        payload = form;
    } else if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
    }

    let res;
    try {
        res = await fetch(HUB_API + path, { method, headers, body: payload });
    } catch (e) {
        throw new HubError("Could not reach the server. Check your connection and try again.", null, 0);
    }

    if (res.status === 401 && auth && !retried && await hubRefresh()) {
        return hubRequest(path, opts, true);
    }
    if (res.status === 401 && auth && retried) {
        hubLogout();
        throw new HubError("Your session has ended. Please log in again.", null, 401);
    }

    const isJson = (res.headers.get("content-type") || "").includes("application/json");
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
        const message = (data && data.message) || `Request failed (${res.status})`;
        throw new HubError(message, data && data.error, res.status);
    }
    return data;
}

const hubBlobCache = new Map();

async function hubFileBlobUrl(fileId) {
    if (hubBlobCache.has(fileId)) return hubBlobCache.get(fileId);
    const promise = (async () => {
        const token = localStorage.getItem(HUB_KEYS.token);
        const res = await fetch(`${HUB_API}/files/${fileId}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (!res.ok) throw new HubError("Could not load file", null, res.status);
        return URL.createObjectURL(await res.blob());
    })();
    hubBlobCache.set(fileId, promise);
    try {
        return await promise;
    } catch (e) {
        hubBlobCache.delete(fileId);
        throw e;
    }
}

async function hubFileDownload(fileId, name) {
    const token = localStorage.getItem(HUB_KEYS.token);
    const res = await fetch(`${HUB_API}/files/${fileId}?download=true`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) {
        hubToast("Could not download that file.", "danger");
        return;
    }
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = name || "file";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Elements rendered with data-hub-file="<id>" get their image/link filled in once authenticated fetch completes.
async function hubHydrate(root) {
    const nodes = root.querySelectorAll("[data-hub-file]");
    await Promise.all([...nodes].map(async el => {
        try {
            const url = await hubFileBlobUrl(el.dataset.hubFile);
            if (el.tagName === "IMG") el.src = url;
            else el.href = url;
        } catch (e) {
            el.alt = "Could not load";
        }
    }));
}

function hubEsc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function hubFormatDate(value) {
    if (!value) return "";
    const d = new Date(value);
    return isNaN(d) ? String(value) : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function hubFormatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function hubToast(message, color = "info") {
    let box = document.getElementById("hub-toasts");
    if (!box) {
        box = document.createElement("div");
        box.id = "hub-toasts";
        box.className = "position-fixed top-0 end-0 p-3";
        box.style.zIndex = 2000;
        box.style.marginTop = "4rem";
        document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = `alert alert-${color} shadow-sm py-2`;
    el.style.minWidth = "280px";
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

function hubConfirm(message) {
    return window.confirm(message);
}

function hubPage(res) {
    return `Page ${res.page + 1} of ${Math.max(res.totalPages, 1)} · ${res.totalElements} total`;
}
