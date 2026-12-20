const EXAM_LABELS = { UNIT_TEST: "Unit test", MIDTERM: "Midterm", PRELIM: "Prelim", FINAL: "Final", PRACTICE: "Practice", OTHER: "Other" };
const paperParams = new URLSearchParams(window.location.search);
const paperId = paperParams.get("id");
let paperFilters = { subjectId: paperParams.get("subjectId") || "", examType: "", academicYear: "", q: "", page: 0 };
let subjectCache = [];

function imageGridHtml(pages) {
    if (!pages.length) return `<div class="text-muted small">None uploaded yet.</div>`;
    return pages.map(p => `
        <div class="position-relative d-inline-block me-2 mb-2">
            <a href="#" data-hub-file-link="${p.file.id}" onclick="openPageImage(${p.file.id}); return false;">
                <img class="hub-thumb" style="width:160px;height:200px" data-hub-file="${p.file.id}" alt="Page ${p.pageNumber}">
            </a>
            <div class="small text-muted text-center">Page ${p.pageNumber}</div>
            ${canEditPaper ? `<button class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onclick="removePaperPage(${p.id})" title="Remove"><i class="fa-solid fa-xmark"></i></button>` : ""}
        </div>`).join("");
}

let canEditPaper = false;

async function openPageImage(fileId) {
    const url = await hubFileBlobUrl(fileId);
    window.open(url, "_blank");
}

async function loadPapersList() {
    const root = document.getElementById("hub-root");
    root.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h4 mb-0">Test papers & solution keys</h2>
            <button class="btn btn-primary btn-sm" id="newPaper"><i class="fa-solid fa-camera me-1"></i>Upload paper</button>
        </div>
        <div class="row g-2 mb-3">
            <div class="col-md-3"><select class="form-select" id="fSubject"><option value="">All subjects</option></select></div>
            <div class="col-md-2"><select class="form-select" id="fExam"><option value="">All exam types</option>
                ${Object.entries(EXAM_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
            <div class="col-md-2"><input class="form-control" id="fYear" placeholder="Year e.g. 2025-26"></div>
            <div class="col-md-3"><input class="form-control" id="fQ" placeholder="Search title"></div>
        </div>
        <div class="row g-3" id="paperGrid"></div>
        <nav class="d-flex justify-content-between align-items-center mt-3">
            <button class="btn btn-outline-secondary btn-sm" id="prevPaper">Previous</button>
            <span class="small text-muted" id="paperPageInfo"></span>
            <button class="btn btn-outline-secondary btn-sm" id="nextPaper">Next</button>
        </nav>`;

    try {
        subjectCache = await hubRequest("/subjects");
    } catch (e) {
        hubToast(e.message, "danger");
    }
    const fSubject = document.getElementById("fSubject");
    fSubject.insertAdjacentHTML("beforeend", subjectCache.map(s => `<option value="${s.id}">${hubEsc(s.name)}</option>`).join(""));
    fSubject.value = paperFilters.subjectId;

    document.getElementById("newPaper").onclick = () => openPaperForm();
    fSubject.onchange = e => { paperFilters.subjectId = e.target.value; paperFilters.page = 0; fetchPapers(); };
    document.getElementById("fExam").onchange = e => { paperFilters.examType = e.target.value; paperFilters.page = 0; fetchPapers(); };
    let t;
    document.getElementById("fYear").oninput = e => { clearTimeout(t); t = setTimeout(() => { paperFilters.academicYear = e.target.value.trim(); paperFilters.page = 0; fetchPapers(); }, 300); };
    document.getElementById("fQ").oninput = e => { clearTimeout(t); t = setTimeout(() => { paperFilters.q = e.target.value.trim(); paperFilters.page = 0; fetchPapers(); }, 300); };
    document.getElementById("prevPaper").onclick = () => { if (paperFilters.page > 0) { paperFilters.page--; fetchPapers(); } };
    document.getElementById("nextPaper").onclick = () => { paperFilters.page++; fetchPapers(); };

    fetchPapers();
}

async function fetchPapers() {
    const grid = document.getElementById("paperGrid");
    const params = new URLSearchParams({ page: paperFilters.page, size: 12 });
    if (paperFilters.subjectId) params.set("subjectId", paperFilters.subjectId);
    if (paperFilters.examType) params.set("examType", paperFilters.examType);
    if (paperFilters.academicYear) params.set("academicYear", paperFilters.academicYear);
    if (paperFilters.q) params.set("q", paperFilters.q);
    try {
        const res = await hubRequest(`/testpapers?${params}`);
        if (!res.items.length) {
            grid.innerHTML = `<div class="text-muted">No test papers found.</div>`;
        } else {
            grid.innerHTML = res.items.map(p => {
                const thumb = p.questionPaperPages?.[0] || null;
                return `
                <div class="col-sm-6 col-lg-4"><a class="text-decoration-none text-dark" href="papers.html?id=${p.id}">
                    <div class="card hub-card h-100">
                        ${thumb ? `<img class="hub-thumb" data-hub-file="${thumb.file.id}" alt="">` : `<div class="hub-thumb d-flex align-items-center justify-content-center text-muted">No preview</div>`}
                        <div class="card-body">
                            <h3 class="h6 mb-1">${hubEsc(p.title)}</h3>
                            <div class="small text-muted">${hubEsc(p.subjectName)} · ${EXAM_LABELS[p.examType] || p.examType}${p.academicYear ? " · " + hubEsc(p.academicYear) : ""}</div>
                            <div class="small text-muted">${p.questionPaperPages.length} question page(s) · ${p.solutionKeyPages.length} solution page(s)</div>
                        </div>
                    </div></a></div>`;
            }).join("");
            hubHydrate(grid);
        }
        document.getElementById("paperPageInfo").textContent = hubPage(res);
        document.getElementById("prevPaper").disabled = res.page <= 0;
        document.getElementById("nextPaper").disabled = res.page + 1 >= res.totalPages;
    } catch (e) {
        grid.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

function subjectOptions(selected) {
    return subjectCache.map(s => `<option value="${s.id}" ${String(s.id) === String(selected) ? "selected" : ""}>${hubEsc(s.name)}</option>`).join("");
}

// Lets the user capture photos with the device camera; the result is a normal image File.
function openCameraCapture(onShot) {
    const wrap = document.createElement("div");
    wrap.className = "modal fade";
    wrap.innerHTML = `
        <div class="modal-dialog modal-lg"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Take a photo</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body text-center">
                <video id="camVideo" autoplay playsinline class="w-100 bg-dark rounded"></video>
                <canvas id="camCanvas" class="d-none"></canvas>
                <div class="small text-muted mt-2" id="camMsg"></div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" id="camShot" disabled><i class="fa-solid fa-camera me-1"></i>Capture</button>
            </div>
        </div></div>`;
    document.body.appendChild(wrap);
    const bs = new bootstrap.Modal(wrap);
    let stream = null;
    let shots = 0;
    const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
    wrap.addEventListener("hidden.bs.modal", () => { stop(); wrap.remove(); });

    const video = wrap.querySelector("#camVideo");
    const msg = wrap.querySelector("#camMsg");
    const shotBtn = wrap.querySelector("#camShot");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        msg.textContent = "This browser can't open the camera here. Use the file picker instead.";
    } else {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
            .then(s => { stream = s; video.srcObject = s; shotBtn.disabled = false; })
            .catch(() => { msg.textContent = "Camera permission was denied. Use the file picker instead."; });
    }

    shotBtn.onclick = () => {
        const canvas = wrap.querySelector("#camCanvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0);
        canvas.toBlob(blob => {
            if (!blob) return;
            shots++;
            onShot(new File([blob], `photo-${Date.now()}-${shots}.jpg`, { type: "image/jpeg" }));
            msg.textContent = `${shots} photo(s) added. Take another or close.`;
        }, "image/jpeg", 0.9);
    };
    bs.show();
}

function imagePicker(name, label) {
    const id = `pick-${name}-${Math.random().toString(36).slice(2, 8)}`;
    return {
        id,
        html: `
            <div class="mb-3">
                <label class="form-label">${label}</label>
                <div class="d-flex gap-2 mb-2">
                    <input class="form-control" type="file" id="${id}" accept="image/*" multiple>
                    <button type="button" class="btn btn-outline-secondary text-nowrap" data-cam="${id}"><i class="fa-solid fa-camera me-1"></i>Camera</button>
                </div>
                <div class="small text-muted" data-count="${id}"></div>
            </div>`
    };
}

function wirePicker(form, id, store) {
    const input = form.querySelector(`#${id}`);
    const count = form.querySelector(`[data-count="${id}"]`);
    const refresh = () => { count.textContent = store.length ? `${store.length} image(s) selected` : ""; };
    input.onchange = () => { store.push(...Array.from(input.files)); input.value = ""; refresh(); };
    form.querySelector(`[data-cam="${id}"]`).onclick = () => openCameraCapture(f => { store.push(f); refresh(); });
    refresh();
}

function openPaperForm() {
    const questionImages = [];
    const solutionImages = [];
    const qPick = imagePicker("q", "Question paper pages");
    const sPick = imagePicker("s", "Solution key pages (optional)");
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
        <div class="modal-dialog modal-lg"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Upload test paper</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <form id="paperForm">
                <div class="modal-body">
                    <div class="row g-2">
                        <div class="col-md-6 mb-2"><label class="form-label">Subject</label>
                            <select class="form-select" name="subjectId" required><option value="">Choose...</option>${subjectOptions(paperFilters.subjectId)}</select></div>
                        <div class="col-md-6 mb-2"><label class="form-label">Title</label>
                            <input class="form-control" name="title" maxlength="200" required placeholder="e.g. Unit 2 test"></div>
                        <div class="col-md-4 mb-2"><label class="form-label">Exam type</label>
                            <select class="form-select" name="examType">${Object.entries(EXAM_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
                        <div class="col-md-4 mb-2"><label class="form-label">Academic year</label>
                            <input class="form-control" name="academicYear" maxlength="20" placeholder="2025-26"></div>
                        <div class="col-md-4 mb-2"><label class="form-label">Exam date</label>
                            <input class="form-control" name="examDate" type="date"></div>
                        <div class="col-md-4 mb-2"><label class="form-label">Max marks</label>
                            <input class="form-control" name="maxMarks" type="number" min="1"></div>
                        <div class="col-md-8 mb-2"><label class="form-label">Description</label>
                            <input class="form-control" name="description" maxlength="1000"></div>
                    </div>
                    ${qPick.html}
                    ${sPick.html}
                    <div class="small text-muted">At least one image is needed. Image order is the page order.</div>
                </div>
                <div class="modal-footer"><button type="submit" class="btn btn-primary">Upload</button></div>
            </form>
        </div></div>`;
    document.body.appendChild(modal);
    const form = modal.querySelector("#paperForm");
    wirePicker(form, qPick.id, questionImages);
    wirePicker(form, sPick.id, solutionImages);
    const bs = new bootstrap.Modal(modal);
    modal.addEventListener("hidden.bs.modal", () => modal.remove());

    form.onsubmit = async e => {
        e.preventDefault();
        if (!questionImages.length && !solutionImages.length) {
            hubToast("Add at least one image.", "warning");
            return;
        }
        const fd = new FormData(form);
        const upload = new FormData();
        upload.append("title", fd.get("title").trim());
        upload.append("examType", fd.get("examType"));
        if (fd.get("academicYear").trim()) upload.append("academicYear", fd.get("academicYear").trim());
        if (fd.get("examDate")) upload.append("examDate", fd.get("examDate"));
        if (fd.get("maxMarks")) upload.append("maxMarks", fd.get("maxMarks"));
        if (fd.get("description").trim()) upload.append("description", fd.get("description").trim());
        questionImages.forEach(f => upload.append("paperImages", f));
        solutionImages.forEach(f => upload.append("solutionImages", f));
        try {
            const created = await hubRequest(`/subjects/${fd.get("subjectId")}/testpapers`, { method: "POST", form: upload });
            bs.hide();
            window.location = `papers.html?id=${created.id}`;
        } catch (err) {
            hubToast(err.message, "danger");
        }
    };
    bs.show();
}

async function loadPaperDetail() {
    const root = document.getElementById("hub-root");
    try {
        const p = await hubRequest(`/testpapers/${paperId}`);
        canEditPaper = hubUser.admin || (p.uploadedBy && p.uploadedBy.id === hubUser.id);
        root.innerHTML = `
            <nav aria-label="breadcrumb"><ol class="breadcrumb">
                <li class="breadcrumb-item"><a href="papers.html">Test papers</a></li>
                <li class="breadcrumb-item active">${hubEsc(p.title)}</li></ol></nav>
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                    <h2 class="h4 mb-1">${hubEsc(p.title)}</h2>
                    <div class="text-muted">${hubEsc(p.subjectName)} · ${EXAM_LABELS[p.examType] || p.examType}${p.academicYear ? " · " + hubEsc(p.academicYear) : ""}${p.examDate ? " · " + hubEsc(p.examDate) : ""}${p.maxMarks ? " · " + p.maxMarks + " marks" : ""}</div>
                    <div class="small text-muted">${hubEsc(p.description || "")}</div>
                    <div class="small text-muted">Uploaded by ${hubEsc(p.uploadedBy?.fullname || p.uploadedBy?.username || "deleted user")}</div>
                </div>
                ${canEditPaper ? `<button class="btn btn-outline-danger btn-sm" id="deletePaper">Delete paper</button>` : ""}
            </div>
            <h3 class="h5">Question paper</h3>
            <div class="mb-4">${imageGridHtml(p.questionPaperPages)}</div>
            <h3 class="h5">Solution key</h3>
            <div class="mb-3">${imageGridHtml(p.solutionKeyPages)}</div>
            <div class="card hub-card p-3">
                <h4 class="h6">Add pages</h4>
                <p class="small text-muted mb-2">Anyone can add a solution key later. Use the file picker or the camera.</p>
                <form id="addPagesForm" class="row g-2 align-items-end">
                    <div class="col-md-3"><select class="form-select" name="kind"><option value="QUESTION_PAPER">Question paper</option><option value="SOLUTION_KEY">Solution key</option></select></div>
                    <div class="col-md-5"><input class="form-control" type="file" name="images" accept="image/*" multiple required></div>
                    <div class="col-md-2"><button type="button" class="btn btn-outline-secondary w-100" id="addPagesCam"><i class="fa-solid fa-camera me-1"></i>Camera</button></div>
                    <div class="col-md-2"><button class="btn btn-primary w-100">Add</button></div>
                </form>
                <div class="small text-muted mt-2" id="camCountMsg"></div>
            </div>`;

        hubHydrate(root);

        if (canEditPaper) {
            document.getElementById("deletePaper").onclick = async () => {
                if (!hubConfirm("Delete this test paper and all its pages?")) return;
                try {
                    await hubRequest(`/testpapers/${p.id}`, { method: "DELETE" });
                    window.location = "papers.html";
                } catch (e) { hubToast(e.message, "danger"); }
            };
        }

        const form = document.getElementById("addPagesForm");
        const extra = [];
        const msg = document.getElementById("camCountMsg");
        document.getElementById("addPagesCam").onclick = () => openCameraCapture(f => { extra.push(f); msg.textContent = `${extra.length} photo(s) ready to add.`; });
        form.onsubmit = async e => {
            e.preventDefault();
            const fd = new FormData(form);
            const picked = Array.from(form.querySelector('input[name="images"]').files);
            const images = [...picked, ...extra];
            if (!images.length) { hubToast("Choose or capture at least one image.", "warning"); return; }
            const upload = new FormData();
            upload.append("kind", fd.get("kind"));
            images.forEach(f => upload.append("images", f));
            try {
                await hubRequest(`/testpapers/${p.id}/pages`, { method: "POST", form: upload });
                hubToast("Pages added.", "success");
                window.location.reload();
            } catch (err) {
                hubToast(err.message, "danger");
            }
        };
    } catch (e) {
        root.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

async function removePaperPage(pageId) {
    if (!hubConfirm("Remove this page?")) return;
    try {
        await hubRequest(`/testpapers/${paperId}/pages/${pageId}`, { method: "DELETE" });
        window.location.reload();
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

if (document.getElementById("hub-root")) {
    if (paperId) loadPaperDetail();
    else loadPapersList();
}
