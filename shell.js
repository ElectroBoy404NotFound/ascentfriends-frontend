(function () {
    const token = localStorage.getItem(HUB_KEYS.token);
    const user = hubGetUser();
    if (!token || !user) {
        window.location = "login/index.html";
        return;
    }

    const page = window.location.pathname.split("/").pop() || "index.html";
    const links = [
        { href: "index.html", icon: "fa-book", label: "Subjects", match: ["", "index.html", "subject.html", "chapter.html"] },
        { href: "papers.html", icon: "fa-file-circle-check", label: "Test Papers", match: ["papers.html"] },
        { href: "draw.html", icon: "fa-pen-nib", label: "Drawing Canvas", match: ["draw.html"] },
        { href: "audit.html", icon: "fa-clipboard-list", label: "Activity Log", match: ["audit.html"] }
    ];

    const navLinks = links.map(l => {
        const active = l.match.includes(page) ? " active" : "";
        return `<a class="nav-link${active}" href="${l.href}"><i class="fa-solid ${l.icon} me-1"></i>${l.label}</a>`;
    }).join("");

    const adminLink = user.admin
        ? `<a class="nav-link" href="/userdashboard/approveuserspanel/"><i class="fa-solid fa-user-check me-1"></i>Verify Users</a>`
        : "";

    const banner = user.verified || user.admin ? "" : `
        <div class="alert alert-warning mb-0 rounded-0 text-center">
            Your account is not verified yet. Your verification code is
            <strong class="font-monospace">${hubEsc(user.verificationCode || "-")}</strong>.
            Share it with an admin to unlock the study content.
        </div>`;

    const nav = `
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
            <div class="container-fluid px-3">
                <a class="navbar-brand" href="index.html">Ascent Study Hub</a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#hubNav" aria-controls="hubNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="hubNav">
                    <div class="navbar-nav me-auto">${navLinks}${adminLink}</div>
                    <div class="navbar-nav align-items-lg-center">
                        <span class="navbar-text me-3">${hubEsc(user.fullname || user.username)}${user.rollNumber ? " · " + hubEsc(user.rollNumber) : ""}</span>
                        <button class="btn btn-sm btn-outline-light" onclick="hubLogout()">Logout</button>
                    </div>
                </div>
            </div>
        </nav>
        ${banner}
        <div id="hub-root" class="container-fluid px-3 py-4"></div>`;

    document.body.insertAdjacentHTML("afterbegin", nav);
})();
