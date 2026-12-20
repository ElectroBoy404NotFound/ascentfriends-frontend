const chapterId = new URLSearchParams(window.location.search).get("id");
const CATEGORY_LABELS = { NOTES: "Notes", SUMS: "Sums", REFERENCE: "Reference", OTHER: "Other" };
let chapterState = { page: 0, category: "", q: "", canEdit: false, chapter: null };

async function loadChapter() {
    const root = document.getElementById("hub-root");
    if (!chapterId) {
        root.innerHTML = `<div class="alert alert-danger">No chapter selected.</div>`;
        return;
    }
    try {
        const c = await hubRequest(`/chapters/${chapterId}`);
        chapterState.chapter = c;
        chapterState.canEdit = hubUser.admin || (c.createdBy && c.createdBy.id === hubUser.id);

        root.innerHTML = `
            <nav aria-label="breadcrumb"><ol class="breadcrumb">
                <li class="breadcrumb-item"><a href="index.html">Subjects</a></li>
                <li class="breadcrumb-item"><a href="subject.html?id=${c.subjectId}">${hubEsc(c.subjectName)}</a></li>
                <li class="breadcrumb-item active">Chapter ${c.chapterNumber}</li></ol></nav>
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                    <h2 class="h4 mb-1">${c.chapterNumber}. ${hubEsc(c.title)}</h2>
                    <p class="text-muted mb-0">${hubEsc(c.description || "")}</p>
                </div>
                <div class="d-flex gap-2">
                    ${chapterState.canEdit ? `<button class="btn btn-outline-secondary btn-sm" id="editChapter">Edit</button>
                    <button class="btn btn-outline-danger btn-sm" id="deleteChapter">Delete</button>` : ""}
                    <button class="btn btn-primary btn-sm" id="newMaterial"><i class="fa-solid fa-plus me-1"></i>Add notes or sums</button>
                </div>
            </div>
            <div class="row g-2 mb-3">
                <div class="col-md-6"><input class="form-control" id="matSearch" placeholder="Search titles and text"></div>
                <div class="col-md-4"><select class="form-select" id="matCategory">
                    <option value="">All types</option>
                    ${Object.entries(CATEGORY_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}
                </select></div>
            </div>
            <div id="materialList"></div>
            <nav class="d-flex justify-content-between align-items-center mt-3">
                <button class="btn btn-outline-secondary btn-sm" id="prevPage">Previous</button>
                <span class="small text-muted" id="pageInfo"></span>
                <button class="btn btn-outline-secondary btn-sm" id="nextPage">Next</button>
            </nav>`;

        document.getElementById("newMaterial").onclick = () => openMaterialForm();
        if (chapterState.canEdit) {
            document.getElementById("editChapter").onclick = () => openEditChapter(c);
            document.getElementById("deleteChapter").onclick = () => deleteChapter(c);
        }
        let timer;
        document.getElementById("matSearch").oninput = e => {
            clearTimeout(timer);
            timer = setTimeout(() => { chapterState.q = e.target.value.trim(); chapterState.page = 0; loadMaterials(); }, 300);
        };
        document.getElementById("matCategory").onchange = e => { chapterState.category = e.target.value; chapterState.page = 0; loadMaterials(); };
        document.getElementById("prevPage").onclick = () => { if (chapterState.page > 0) { chapterState.page--; loadMaterials(); } };
        document.getElementById("nextPage").onclick = () => { chapterState.page++; loadMaterials(); };

        loadMaterials();
    } catch (e) {
        root.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

async function loadMaterials() {
    const list = document.getElementById("materialList");
    const params = new URLSearchParams({ page: chapterState.page, size: 12 });
    if (chapterState.category) params.set("category", chapterState.category);
    if (chapterState.q) params.set("q", chapterState.q);
    try {
        const res = await hubRequest(`/chapters/${chapterId}/materials?${params}`);
        if (!res.items.length) {
            list.innerHTML = `<div class="text-muted">Nothing here yet.</div>`;
        } else {
            list.innerHTML = res.items.map(renderMaterialCard).join("");
            hubHydrate(list);
        }
        document.getElementById("pageInfo").textContent = hubPage(res);
        document.getElementById("prevPage").disabled = res.page <= 0;
        document.getElementById("nextPage").disabled = res.page + 1 >= res.totalPages;
    } catch (e) {
        list.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

function renderMaterialCard(m) {
    const files = (m.files || []).map(f => {
        const isImage = f.contentType && f.contentType.startsWith("image/");
        const thumb = isImage ? `<img class="hub-thumb mb-2" data-hub-file="${f.id}" alt="">` : "";
        return `<div class="hub-file-row">
            <i class="fa-regular fa-file"></i>
            <a href="#" onclick="downloadMaterialFile(${f.id}, '${hubEsc(f.name)}'); return false;">${hubEsc(f.name)}</a>
            <span class="text-muted small">${hubFormatSize(f.sizeBytes)}</span>
        </div>${thumb}`;
    }).join("");
    const canEdit = chapterState.canEdit || (m.uploadedBy && m.uploadedBy.id === hubUser.id);
    return `
        <div class="card hub-card mb-3"><div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <span class="badge bg-secondary hub-chip me-1">${CATEGORY_LABELS[m.category] || m.category}</span>
                    <h3 class="h6 d-inline">${hubEsc(m.title)}</h3>
                </div>
                ${canEdit ? `<div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" onclick="openMaterialForm(${m.id})">Edit</button>
                    <button class="btn btn-outline-danger" onclick="deleteMaterial(${m.id})">Delete</button>
                </div>` : ""}
            </div>
            ${m.description ? `<p class="small text-muted mt-2 mb-2">${hubEsc(m.description)}</p>` : ""}
            ${m.hasText ? `<pre class="bg-light p-2 rounded small" style="white-space:pre-wrap">${hubEsc(m.textContent || "")}</pre>` : ""}
            ${files}
            <div class="small text-muted mt-2">By ${hubEsc(m.uploadedBy?.fullname || m.uploadedBy?.username || "deleted user")} · ${hubFormatDate(m.createdAt)}</div>
        </div></div>`;
}

async function downloadMaterialFile(id, name) {
    await hubFileDownload(id, name);
}

async function openMaterialForm(id) {
    let existing = null;
    if (id) {
        try { existing = await hubRequest(`/materials/${id}`); } catch (e) { hubToast(e.message, "danger"); return; }
    }
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
        <div class="modal-dialog modal-lg"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">${existing ? "Edit" : "Add"} notes or sums</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <form id="materialForm">
                <div class="modal-body">
                    <div class="row g-2">
                        <div class="col-md-8 mb-2"><label class="form-label">Title</label>
                            <input class="form-control" name="title" maxlength="200" required value="${hubEsc(existing?.title || "")}"></div>
                        <div class="col-md-4 mb-2"><label class="form-label">Type</label>
                            <select class="form-select" name="category">
                                ${Object.entries(CATEGORY_LABELS).map(([k, v]) => `<option value="${k}" ${existing?.category === k ? "selected" : ""}>${v}</option>`).join("")}
                            </select></div>
                    </div>
                    <div class="mb-2"><label class="form-label">Description</label>
                        <input class="form-control" name="description" maxlength="2000" value="${hubEsc(existing?.description || "")}"></div>
                    <div class="mb-2"><label class="form-label">Text <span class="text-muted">(optional)</span></label>
                        <textarea class="form-control" name="textContent" rows="5" maxlength="200000">${hubEsc(existing?.textContent || "")}</textarea></div>
                    ${existing ? "" : `<div class="mb-2"><label class="form-label">Files <span class="text-muted">(images, PDFs, docs; up to 20)</span></label>
                        <input class="form-control" type="file" name="files" multiple accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.md,.csv,.doc,.docx,.ppt,.pptx,.xls,.xlsx"></div>`}
                    <div class="small text-muted">${existing ? "Files can be managed after saving." : "Add either text or at least one file."}</div>
                </div>
                <div class="modal-footer"><button type="submit" class="btn btn-primary">Save</button></div>
            </form>
        </div></div>`;
    document.body.appendChild(modal);
    const bs = new bootstrap.Modal(modal);
    modal.addEventListener("hidden.bs.modal", () => modal.remove());
    modal.querySelector("#materialForm").onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const title = fd.get("title").trim();
        const description = fd.get("description").trim();
        const textContent = fd.get("textContent").trim();
        const category = fd.get("category");
        try {
            if (existing) {
                await hubRequest(`/materials/${id}`, {
                    method: "PUT",
                    body: { title, description: description || null, textContent: textContent || null, category }
                });
            } else {
                const files = fd.getAll("files").filter(f => f && f.size > 0);
                if (!files.length && !textContent) {
                    hubToast("Add some text or at least one file.", "warning");
                    return;
                }
                const upload = new FormData();
                upload.append("title", title);
                if (description) upload.append("description", description);
                if (textContent) upload.append("textContent", textContent);
                upload.append("category", category);
                files.forEach(f => upload.append("files", f));
                await hubRequest(`/chapters/${chapterId}/materials`, { method: "POST", form: upload });
            }
            bs.hide();
            hubToast("Saved.", "success");
            loadMaterials();
        } catch (err) {
            hubToast(err.message, "danger");
        }
    };
    bs.show();
}

async function deleteMaterial(id) {
    if (!hubConfirm("Delete this item and its files?")) return;
    try {
        await hubRequest(`/materials/${id}`, { method: "DELETE" });
        loadMaterials();
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

function openEditChapter(c) {
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
        <div class="modal-dialog"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Edit chapter</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <form id="editChapterForm">
                <div class="modal-body">
                    <div class="mb-3"><label class="form-label">Chapter number</label>
                        <input class="form-control" name="chapterNumber" type="number" min="1" value="${c.chapterNumber}"></div>
                    <div class="mb-3"><label class="form-label">Title</label>
                        <input class="form-control" name="title" maxlength="200" required value="${hubEsc(c.title)}"></div>
                    <div class="mb-3"><label class="form-label">Description</label>
                        <textarea class="form-control" name="description" maxlength="1000" rows="2">${hubEsc(c.description || "")}</textarea></div>
                </div>
                <div class="modal-footer"><button type="submit" class="btn btn-primary">Save</button></div>
            </form>
        </div></div>`;
    document.body.appendChild(modal);
    const bs = new bootstrap.Modal(modal);
    modal.addEventListener("hidden.bs.modal", () => modal.remove());
    modal.querySelector("#editChapterForm").onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
            await hubRequest(`/chapters/${c.id}`, {
                method: "PUT",
                body: {
                    chapterNumber: Number(fd.get("chapterNumber")),
                    title: fd.get("title").trim(),
                    description: fd.get("description").trim() || null
                }
            });
            bs.hide();
            window.location.reload();
        } catch (err) {
            hubToast(err.message, "danger");
        }
    };
    bs.show();
}

async function deleteChapter(c) {
    if (!hubConfirm(`Delete chapter "${c.title}"?`)) return;
    try {
        await hubRequest(`/chapters/${c.id}`, { method: "DELETE" });
        window.location = `subject.html?id=${c.subjectId}`;
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

if (document.getElementById("hub-root")) loadChapter();
