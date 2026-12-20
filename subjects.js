async function loadSubjects() {
    const root = document.getElementById("hub-root");
    root.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h4 mb-0">Subjects</h2>
            <button class="btn btn-primary btn-sm" id="newSubjectBtn"><i class="fa-solid fa-plus me-1"></i>New subject</button>
        </div>
        <div class="row g-3" id="subjectGrid"><div class="text-muted">Loading...</div></div>`;

    document.getElementById("newSubjectBtn").onclick = () => openSubjectForm();

    try {
        const subjects = await hubRequest("/subjects");
        const grid = document.getElementById("subjectGrid");
        if (!subjects.length) {
            grid.innerHTML = `<div class="text-muted">No subjects yet. Create the first one.</div>`;
            return;
        }
        grid.innerHTML = subjects.map(s => `
            <div class="col-sm-6 col-lg-4">
                <a class="text-decoration-none text-dark" href="subject.html?id=${s.id}">
                    <div class="card hub-card h-100 p-3">
                        <h3 class="h5">${hubEsc(s.name)}</h3>
                        <p class="text-muted small mb-2">${hubEsc(s.description || "")}</p>
                        <div class="small text-muted">${s.chapterCount} chapters · ${s.testPaperCount} test papers</div>
                    </div>
                </a>
            </div>`).join("");
    } catch (e) {
        document.getElementById("subjectGrid").innerHTML = `<div class="alert alert-danger">${hubEsc(e.message)}</div>`;
    }
}

function openSubjectForm(existing) {
    const isEdit = !!existing;
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.innerHTML = `
        <div class="modal-dialog"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">${isEdit ? "Edit subject" : "New subject"}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <form id="subjectForm">
                <div class="modal-body">
                    <div class="mb-3"><label class="form-label">Name</label>
                        <input class="form-control" name="name" maxlength="120" required value="${hubEsc(existing?.name || "")}"></div>
                    <div class="mb-3"><label class="form-label">Description</label>
                        <textarea class="form-control" name="description" maxlength="1000" rows="3">${hubEsc(existing?.description || "")}</textarea></div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary">Save</button>
                </div>
            </form>
        </div></div>`;
    document.body.appendChild(modal);
    const bs = new bootstrap.Modal(modal);
    modal.addEventListener("hidden.bs.modal", () => modal.remove());
    modal.querySelector("#subjectForm").onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const body = { name: fd.get("name").trim(), description: fd.get("description").trim() || null };
        try {
            const saved = isEdit
                ? await hubRequest(`/subjects/${existing.id}`, { method: "PUT", body })
                : await hubRequest("/subjects", { method: "POST", body });
            bs.hide();
            hubToast(isEdit ? "Subject updated." : "Subject created.", "success");
            if (isEdit) window.location.reload();
            else window.location = `subject.html?id=${saved.id}`;
        } catch (err) {
            hubToast(err.message, "danger");
        }
    };
    bs.show();
}

if (document.getElementById("hub-root")) loadSubjects();
