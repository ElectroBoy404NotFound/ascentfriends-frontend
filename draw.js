const CANVAS_W = 1200;
const CANVAS_H = 800;
let strokes = [];
let current = null;
let drawing = false;
let editingId = null;
let editingOwnerId = null;
let tool = { mode: "pen", color: "#1f2937", width: 4 };
let undone = [];
let galleryScope = "ALL";
let galleryPage = 0;

function drawingHtml() {
    return `
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <h2 class="h4 mb-0">Drawing canvas</h2>
            <div class="btn-group btn-group-sm" role="group">
                <button class="btn btn-outline-secondary" data-scope="ALL">Everything</button>
                <button class="btn btn-outline-secondary" data-scope="MINE">Mine</button>
                <button class="btn btn-outline-secondary" data-scope="SHARED">Shared</button>
            </div>
        </div>
        <div class="row g-3">
            <div class="col-lg-8">
                <div class="card hub-card p-2 mb-2">
                    <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-primary active" data-tool="pen">Pen</button>
                            <button class="btn btn-outline-primary" data-tool="eraser">Eraser</button>
                        </div>
                        <input type="color" id="colorPick" value="${tool.color}" title="Colour" class="form-control form-control-color">
                        <input type="range" id="widthPick" min="1" max="40" value="${tool.width}" title="Brush size" style="width:120px">
                        <button class="btn btn-sm btn-outline-secondary" id="undoBtn"><i class="fa-solid fa-rotate-left"></i> Undo</button>
                        <button class="btn btn-sm btn-outline-secondary" id="redoBtn"><i class="fa-solid fa-rotate-right"></i> Redo</button>
                        <button class="btn btn-sm btn-outline-danger" id="clearBtn">Clear</button>
                        <button class="btn btn-sm btn-outline-secondary" id="newBtn">New drawing</button>
                    </div>
                    <canvas id="drawCanvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="card hub-card p-3">
                    <h3 class="h6">Save</h3>
                    <form id="saveForm">
                        <div class="mb-2"><input class="form-control" id="drawTitle" maxlength="200" required placeholder="Title"></div>
                        <div class="mb-2"><select class="form-select" id="drawVisibility">
                            <option value="PRIVATE">Only me</option>
                            <option value="SHARED">Share with everyone</option></select></div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-primary flex-fill" id="saveBtn" type="submit">Save</button>
                            <button class="btn btn-outline-danger" id="deleteDrawBtn" type="button" hidden>Delete</button>
                        </div>
                    </form>
                    <div class="small text-muted mt-2" id="drawInfo"></div>
                </div>
                <div class="card hub-card p-3 mt-3">
                    <h3 class="h6">Your drawings and shared ones</h3>
                    <div id="drawGallery" class="d-flex flex-column gap-2"></div>
                    <nav class="d-flex justify-content-between align-items-center mt-2">
                        <button class="btn btn-outline-secondary btn-sm" id="prevGal">Previous</button>
                        <span class="small text-muted" id="galInfo"></span>
                        <button class="btn btn-outline-secondary btn-sm" id="nextGal">Next</button>
                    </nav>
                </div>
            </div>
        </div>`;
}

function redraw(ctx) {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    for (const s of strokes) paintStroke(ctx, s);
}

function paintStroke(ctx, s) {
    if (!s.points.length) return;
    ctx.save();
    ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(s.points[0][0], s.points[0][1]);
    if (s.points.length === 1) {
        ctx.arc(s.points[0][0], s.points[0][1], s.width / 2, 0, Math.PI * 2);
        ctx.fill();
    } else {
        for (let i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i][0], s.points[i][1]);
        ctx.stroke();
    }
    ctx.restore();
}

function canvasPoint(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    return [
        (e.clientX - rect.left) * (CANVAS_W / rect.width),
        (e.clientY - rect.top) * (CANVAS_H / rect.height)
    ];
}

function setupCanvas() {
    const canvas = document.getElementById("drawCanvas");
    const ctx = canvas.getContext("2d");
    redraw(ctx);

    canvas.addEventListener("pointerdown", e => {
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        current = { color: tool.color, width: tool.width, erase: tool.mode === "eraser", points: [canvasPoint(canvas, e)] };
        strokes.push(current);
        undone = [];
        redraw(ctx);
    });
    canvas.addEventListener("pointermove", e => {
        if (!drawing || !current) return;
        current.points.push(canvasPoint(canvas, e));
        redraw(ctx);
    });
    const end = () => { drawing = false; current = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);

    document.querySelectorAll("[data-tool]").forEach(btn => btn.onclick = () => {
        tool.mode = btn.dataset.tool;
        document.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("active", b === btn));
    });
    document.getElementById("colorPick").oninput = e => { tool.color = e.target.value; tool.mode = "pen"; setActiveTool(); };
    document.getElementById("widthPick").oninput = e => { tool.width = Number(e.target.value); };
    document.getElementById("undoBtn").onclick = () => { if (strokes.length) { undone.push(strokes.pop()); redraw(ctx); } };
    document.getElementById("redoBtn").onclick = () => { if (undone.length) { strokes.push(undone.pop()); redraw(ctx); } };
    document.getElementById("clearBtn").onclick = () => { if (strokes.length && hubConfirm("Clear the whole canvas?")) { undone = strokes; strokes = []; redraw(ctx); } };
    document.getElementById("newBtn").onclick = () => resetEditor();
    document.getElementById("saveForm").onsubmit = e => { e.preventDefault(); saveDrawing(); };
    document.getElementById("deleteDrawBtn").onclick = () => deleteDrawing();
}

function setActiveTool() {
    document.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("active", b.dataset.tool === tool.mode));
}

function resetEditor() {
    strokes = [];
    undone = [];
    editingId = null;
    editingOwnerId = null;
    document.getElementById("drawTitle").value = "";
    document.getElementById("deleteDrawBtn").hidden = true;
    document.getElementById("drawInfo").textContent = "";
    redraw(document.getElementById("drawCanvas").getContext("2d"));
}

async function loadDrawing(id) {
    try {
        const d = await hubRequest(`/drawings/${id}`);
        const parsed = JSON.parse(d.canvasData || "{}");
        strokes = Array.isArray(parsed.strokes) ? parsed.strokes : [];
        undone = [];
        editingId = d.id;
        editingOwnerId = d.owner?.id;
        document.getElementById("drawTitle").value = d.title;
        document.getElementById("drawVisibility").value = d.visibility;
        const mine = editingOwnerId === hubUser.id || hubUser.admin;
        document.getElementById("deleteDrawBtn").hidden = !mine;
        document.getElementById("saveBtn").disabled = !mine;
        document.getElementById("drawInfo").textContent = mine ? "" : `Shared by ${d.owner?.fullname || d.owner?.username || "someone"} (view only)`;
        redraw(document.getElementById("drawCanvas").getContext("2d"));
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

function snapshot() {
    return JSON.stringify({ strokes });
}

async function saveDrawing() {
    const title = document.getElementById("drawTitle").value.trim();
    if (!title) { hubToast("Give the drawing a title.", "warning"); return; }
    if (!strokes.length) { hubToast("Draw something first.", "warning"); return; }
    const canvas = document.getElementById("drawCanvas");
    const body = {
        title,
        canvasData: snapshot(),
        width: CANVAS_W,
        height: CANVAS_H,
        visibility: document.getElementById("drawVisibility").value,
        previewImage: canvas.toDataURL("image/png")
    };
    try {
        const saved = editingId
            ? await hubRequest(`/drawings/${editingId}`, { method: "PUT", body })
            : await hubRequest("/drawings", { method: "POST", body });
        editingId = saved.id;
        editingOwnerId = saved.owner?.id;
        document.getElementById("deleteDrawBtn").hidden = false;
        hubToast("Drawing saved.", "success");
        loadGallery();
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

async function deleteDrawing() {
    if (!editingId || !hubConfirm("Delete this drawing?")) return;
    try {
        await hubRequest(`/drawings/${editingId}`, { method: "DELETE" });
        resetEditor();
        loadGallery();
        hubToast("Drawing deleted.", "success");
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

async function loadGallery() {
    const box = document.getElementById("drawGallery");
    const params = new URLSearchParams({ scope: galleryScope, page: galleryPage, size: 8 });
    try {
        const res = await hubRequest(`/drawings?${params}`);
        if (!res.items.length) {
            box.innerHTML = `<div class="text-muted small">Nothing here yet.</div>`;
        } else {
            box.innerHTML = res.items.map(d => `
                <button class="btn btn-light text-start border" data-open="${d.id}">
                    <div class="d-flex gap-2 align-items-center">
                        <img class="rounded" style="width:64px;height:44px;object-fit:cover" data-hub-file="${d.preview?.id || ""}" alt="">
                        <div>
                            <div class="fw-semibold small">${hubEsc(d.title)}</div>
                            <div class="text-muted" style="font-size:.75rem">${hubEsc(d.owner?.fullname || d.owner?.username || "")} · ${d.visibility === "SHARED" ? "shared" : "private"}</div>
                        </div>
                    </div>
                </button>`).join("");
            box.querySelectorAll("[data-open]").forEach(btn => btn.onclick = () => loadDrawing(btn.dataset.open));
            hubHydrate(box);
        }
        document.getElementById("galInfo").textContent = `Page ${res.page + 1} of ${Math.max(res.totalPages, 1)}`;
        document.getElementById("prevGal").disabled = res.page <= 0;
        document.getElementById("nextGal").disabled = res.page + 1 >= res.totalPages;
    } catch (e) {
        box.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

function initDrawPage() {
    const root = document.getElementById("hub-root");
    root.innerHTML = drawingHtml();
    setupCanvas();
    root.querySelectorAll("[data-scope]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.scope === galleryScope);
        btn.onclick = () => {
            galleryScope = btn.dataset.scope;
            galleryPage = 0;
            root.querySelectorAll("[data-scope]").forEach(b => b.classList.toggle("active", b === btn));
            loadGallery();
        };
    });
    document.getElementById("prevGal").onclick = () => { if (galleryPage > 0) { galleryPage--; loadGallery(); } };
    document.getElementById("nextGal").onclick = () => { galleryPage++; loadGallery(); };
    loadGallery();
}

if (document.getElementById("hub-root")) initDrawPage();
