const subjectId = new URLSearchParams(window.location.search).get("id");

async function loadSubject() {
    const root = document.getElementById("hub-root");
    if (!subjectId) {
        root.innerHTML = `<div class="alert alert-danger">No subject selected.</div>`;
        return;
    }
    try {
        const s = await hubRequest(`/subjects/${subjectId}`);
        const canEdit = hubUser.admin || (s.createdBy && s.createdBy.id === hubUser.id);
        root.innerHTML = `
            <nav aria-label="breadcrumb"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="index.html">Subjects</a></li><li class="breadcrumb-item active">${hubEsc(s.name)}</li></ol></nav>
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                    <h2 class="h4 mb-1">${hubEsc(s.name)}</h2>
                    <p class="text-muted mb-0">${hubEsc(s.description || "")}</p>
                    <small class="text-muted">Added by ${hubEsc(s.createdBy?.fullname || s.createdBy?.username || "deleted user")}</small>
                </div>
                <div class="d-flex gap-2">
                    ${canEdit ? `<button class="btn btn-outline-secondary btn-sm" id="editSubject">Edit</button>
                    <button class="btn btn-outline-danger btn-sm" id="deleteSubject">Delete</button>` : ""}
                    <a class="btn btn-outline-primary btn-sm" href="papers.html?subjectId=${s.id}"><i class="fa-solid fa-file-circle-check me-1"></i>Test papers</a>
                </div>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h3 class="h5 mb-0">Chapters</h3>
                <button class="btn btn-primary btn-sm" id="newChapter"><i class="fa-solid fa-plus me-1"></i>New chapter</button>
            </div>
            <div class="list-group" id="chapterList"></div>`;

        if (canEdit) {
            document.getElementById("editSubject").onclick = () => openEditSubject(s);
            document.getElementById("deleteSubject").onclick = () => deleteSubject(s);
        }
        document.getElementById("newChapter").onclick = () => openChapterForm(s.id);

        const list = document.getElementById("chapterList");
        const chapters = s.chapters || [];
        if (!chapters.length) {
            list.innerHTML = `<div class="text-muted">No chapters yet.</div>`;
        } else {
            list.innerHTML = chapters.map(c => `
                <a href="chapter.html?id=${c.id}" class="list-group-item list-group-item-action d-flex justify-content-between">
                    <span><strong>${c.chapterNumber}.</strong> ${hubEsc(c.title)}</span>
                    <span class="text-muted small">${c.materialCount} items</span>
                </a>`).join("");
        }
    } catch (e) {
        root.innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

function openEditSubject(s) {
    openSubjectForm(s);
}

async function deleteSubject(s) {
    if (!hubConfirm(`Delete "${s.name}"? Admins delete everything inside it.`)) return;
    try {
        await hubRequest(`/subjects/${s.id}`, { method: "DELETE" });
        window.location = "index.html";
    } catch (e) {
        hubToast(e.message, "danger");
    }
}

function openChapterForm(sid) {
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
        <div class="modal-dialog"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">New chapter</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <form id="chapterForm">
                <div class="modal-body">
                    <div class="mb-3"><label class="form-label">Chapter number <span class="text-muted">(optional)</span></label>
                        <input class="form-control" name="chapterNumber" type="number" min="1"></div>
                    <div class="mb-3"><label class="form-label">Title</label>
                        <input class="form-control" name="title" maxlength="200" required></div>
                    <div class="mb-3"><label class="form-label">Description</label>
                        <textarea class="form-control" name="description" maxlength="1000" rows="2"></textarea></div>
                </div>
                <div class="modal-footer"><button type="submit" class="btn btn-primary">Create</button></div>
            </form>
        </div></div>`;
    document.body.appendChild(modal);
    const bs = new bootstrap.Modal(modal);
    modal.addEventListener("hidden.bs.modal", () => modal.remove());
    modal.querySelector("#chapterForm").onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const num = fd.get("chapterNumber");
        const body = {
            chapterNumber: num ? Number(num) : null,
            title: fd.get("title").trim(),
            description: fd.get("description").trim() || null
        };
        try {
            const c = await hubRequest(`/subjects/${sid}/chapters`, { method: "POST", body });
            bs.hide();
            window.location = `chapter.html?id=${c.id}`;
        } catch (err) {
            hubToast(err.message, "danger");
        }
    };
    bs.show();
}

if (document.getElementById("hub-root")) loadSubject();
