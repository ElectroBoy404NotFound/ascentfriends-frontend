let auditPage = 0;
const AUDIT_FILTER_KEYS = ["username", "action", "entityType", "from", "to"];

function auditFilterState() {
    const state = {};
    AUDIT_FILTER_KEYS.forEach(k => {
        const el = document.getElementById("f-" + k);
        if (el && el.value.trim()) state[k] = el.value.trim();
    });
    return state;
}

async function loadAudit() {
    const root = document.getElementById("hub-root");
    const isAdmin = !!hubUser.admin;
    root.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h4 mb-0">Activity log</h2>
            <small class="text-muted">${isAdmin ? "All users" : "Your activity"}. Entries can't be edited or deleted.</small>
        </div>
        <div class="card hub-card p-3 mb-3">
            <div class="row g-2">
                ${isAdmin ? `<div class="col-md-2"><input class="form-control form-control-sm" id="f-username" placeholder="Username"></div>` : ""}
                <div class="col-md-2"><input class="form-control form-control-sm" id="f-action" placeholder="Action e.g. DRAWING_CREATED"></div>
                ${isAdmin ? `<div class="col-md-2"><input class="form-control form-control-sm" id="f-entityType" placeholder="Entity e.g. Drawing"></div>` : ""}
                <div class="col-md-2"><input class="form-control form-control-sm" id="f-from" type="datetime-local" title="From"></div>
                <div class="col-md-2"><input class="form-control form-control-sm" id="f-to" type="datetime-local" title="To"></div>
                <div class="col-md-2 d-flex gap-2"><button class="btn btn-primary btn-sm flex-fill" id="applyAudit">Apply</button><button class="btn btn-outline-secondary btn-sm" id="resetAudit">Reset</button></div>
            </div>
        </div>
        <div class="card hub-card"><div class="table-responsive">
            <table class="table table-sm table-hover mb-0">
                <thead><tr><th>When</th>${isAdmin ? "<th>User</th>" : ""}<th>Action</th><th>Entity</th><th>Details</th></tr></thead>
                <tbody id="auditRows"><tr><td colspan="5" class="text-muted">Loading...</td></tr></tbody>
            </table>
        </div></div>
        <nav class="d-flex justify-content-between align-items-center mt-3">
            <button class="btn btn-outline-secondary btn-sm" id="prevAudit">Previous</button>
            <span class="small text-muted" id="auditInfo"></span>
            <button class="btn btn-outline-secondary btn-sm" id="nextAudit">Next</button>
        </nav>`;

    document.getElementById("applyAudit").onclick = () => { auditPage = 0; fetchAudit(); };
    document.getElementById("resetAudit").onclick = () => {
        AUDIT_FILTER_KEYS.forEach(k => { const el = document.getElementById("f-" + k); if (el) el.value = ""; });
        auditPage = 0;
        fetchAudit();
    };
    document.getElementById("prevAudit").onclick = () => { if (auditPage > 0) { auditPage--; fetchAudit(); } };
    document.getElementById("nextAudit").onclick = () => { auditPage++; fetchAudit(); };
    fetchAudit();
}

function toIsoLocal(value) {
    return value && value.length === 16 ? value + ":00" : value;
}

async function fetchAudit() {
    const isAdmin = !!hubUser.admin;
    const filters = auditFilterState();
    const params = new URLSearchParams({ page: auditPage, size: 25 });
    if (filters.action) params.set("action", filters.action.toUpperCase());
    if (filters.from) params.set("from", toIsoLocal(filters.from));
    if (filters.to) params.set("to", toIsoLocal(filters.to));
    if (isAdmin) {
        if (filters.username) params.set("username", filters.username);
        if (filters.entityType) params.set("entityType", filters.entityType);
    }
    const path = isAdmin ? "/admin/audit" : "/audit/me";
    const tbody = document.getElementById("auditRows");
    try {
        const res = await hubRequest(`${path}?${params}`);
        if (!res.items.length) {
            tbody.innerHTML = `<tr><td colspan="${isAdmin ? 5 : 4}" class="text-muted">No entries.</td></tr>`;
        } else {
            tbody.innerHTML = res.items.map(a => `
                <tr>
                    <td class="text-nowrap small">${hubFormatDate(a.createdAt)}</td>
                    ${isAdmin ? `<td class="small">${hubEsc(a.username || "")}</td>` : ""}
                    <td><code class="small">${hubEsc(a.action)}</code></td>
                    <td class="small">${hubEsc(a.entityType || "")}${a.entityId ? " #" + a.entityId : ""}</td>
                    <td class="small text-muted">${hubEsc(a.details || "")}</td>
                </tr>`).join("");
        }
        document.getElementById("auditInfo").textContent = hubPage(res);
        document.getElementById("prevAudit").disabled = res.page <= 0;
        document.getElementById("nextAudit").disabled = res.page + 1 >= res.totalPages;
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="5"><div class="alert alert-danger mb-0">${hubEsc(e.message)}</div></td></tr>`;
    }
}

if (document.getElementById("hub-root")) loadAudit();
