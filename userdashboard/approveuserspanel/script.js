if (!localStorage.getItem(HUB_KEYS.token) || !hubUser) {
    window.location = "/login";
}
if (hubUser && !hubUser.admin) {
    window.location = "/studyhub/";
}

const pendingBody = document.getElementById("pendingBody");

function renderRows(users) {
    document.getElementById("pendingCount").textContent = users.length;
    document.getElementById("emptyNote").textContent = users.length === 0 ? "Nobody is waiting for verification." : "";

    pendingBody.innerHTML = users.map(u => `
        <tr id="row-${u.id}">
            <td>${hubEsc(u.fullname)}</td>
            <td>${hubEsc(u.username)}</td>
            <td>${hubEsc(u.rollNumber)}</td>
            <td>${hubEsc(u.email)}</td>
            <td><span class="font-monospace fw-bold fs-6">${hubEsc(u.verificationCode)}</span></td>
            <td class="small text-muted">${hubFormatDate(u.createdAt)}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-success" id="verify-${u.id}" onclick="verifyUser(${u.id}, '${hubEsc(u.username)}')">
                    <i class="fa-solid fa-user-check"></i> Verify
                </button>
            </td>
        </tr>`).join("");
}

async function loadPending() {
    try {
        const users = await hubRequest("/admin/users/list");
        renderRows(users.filter(u => !u.verified));
    } catch (err) {
        hubToast(err.message, "danger");
    }
}

async function verifyUser(id, username) {
    const btn = document.getElementById("verify-" + id);
    btn.disabled = true;
    try {
        await hubRequest(`/admin/users/activate/${id}`, { method: "POST" });
        hubToast(`${username} is now verified.`, "success");
        document.getElementById("row-" + id).remove();
        const remaining = pendingBody.querySelectorAll("tr").length;
        document.getElementById("pendingCount").textContent = remaining;
        document.getElementById("emptyNote").textContent = remaining === 0 ? "Nobody is waiting for verification." : "";
    } catch (err) {
        hubToast(`Could not verify ${username}: ${err.message}`, "danger");
        btn.disabled = false;
    }
}

loadPending();
