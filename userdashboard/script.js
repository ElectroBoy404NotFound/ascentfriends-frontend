class NavbarImpl extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `<nav class="sb-topnav navbar navbar-expand navbar-dark bg-dark">
            <!-- Navbar Brand-->
            <a class="navbar-brand ps-3" href="/userdashboard/">SSSVV Farewell</a>
            <!-- Sidebar Toggle-->
            <button class="btn btn-link btn-sm order-1 order-lg-0 me-4 me-lg-0" id="sidebarToggle" href="#!"><i class="fas fa-bars"></i></button>
            <!-- Navbar Search-->
            <div class="d-none d-md-inline-block form-inline ms-auto me-0 me-md-3 my-2 my-md-0"></div>
            <!-- <form class="d-none d-md-inline-block form-inline ms-auto me-0 me-md-3 my-2 my-md-0">
                <div class="input-group">
                    <input class="form-control" type="text" placeholder="Search for..." aria-label="Search for..." aria-describedby="btnNavbarSearch" />
                    <button class="btn btn-primary" id="btnNavbarSearch" type="button"><i class="fas fa-search"></i></button>
                </div>
            </form> -->
            <!-- Navbar-->
            <ul class="navbar-nav ms-auto ms-md-0 me-3 me-lg-4">
                <li class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle" id="navbarDropdown" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="fas fa-user fa-fw"></i>
                        <span id="navbarusername"></span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                        <li><a class="dropdown-item" href="/userdashboard/usersettings">Settings</a></li>
                        <!-- <li><a class="dropdown-item" href="#!">Activity Log</a></li> -->
                        <li><hr class="dropdown-divider" /></li>
                        <li><button class="dropdown-item" onclick="logoutUser()">Logout</button></li>
                    </ul>
                </li>
            </ul>
        </nav>`;
    }
}
class SidebarImpl extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `<div id="layoutSidenav_nav">
                <nav class="sb-sidenav accordion sb-sidenav-light" id="sidenavAccordion">
                    <div class="sb-sidenav-menu">
                        <div class="nav">
                            <div class="sb-sidenav-menu-heading">Core</div>
                            <a class="nav-link" href="/userdashboard/">
                                <div class="sb-nav-link-icon"><i class="fas fa-tachometer-alt"></i></div>
                                Dashboard
                            </a>
                            <a class="nav-link" href="/">
                                <div class="sb-nav-link-icon"><i class="fas fa-home"></i></div>
                                Home
                            </a>

                            <div class="sb-sidenav-menu-heading">Content</div>
                            <a class="nav-link" href="/userdashboard/upload/">
                                <div class="sb-nav-link-icon"><i class="fas fa-upload"></i></div>
                                Upload Media
                            </a>
                            <a class="nav-link" href="/userdashboard/managemymedia/">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-photo-film"></i></div>
                                Manage Your Media
                            </a>

                            <div class="sb-sidenav-menu-heading">Study Hub</div>
                            <a class="nav-link" href="/studyhub/">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-book"></i></div>
                                Subjects, Notes & Sums
                            </a>
                            <a class="nav-link" href="/studyhub/papers.html">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-file-circle-check"></i></div>
                                Test Papers
                            </a>
                            <a class="nav-link" href="/studyhub/draw.html">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-pen-nib"></i></div>
                                Drawing Canvas
                            </a>

                            <div class="sb-sidenav-menu-heading">Notes</div>
                            <a class="nav-link" href="/userdashboard/post_note/">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-file-pen"></i></div>
                                Post Note
                            </a>
                            <a class="nav-link" href="/userdashboard/managemynotes/">
                                <div class="sb-nav-link-icon"><i class="fa-solid fa-rectangle-list"></i></div>
                                Manage Your Notes
                            </a>

                            <div id="admin_sidebar" hidden>
                                <div class="sb-sidenav-menu-heading">Admin</div>
                                <a class="nav-link collapsed" href="#" data-bs-toggle="collapse" data-bs-target="#collapsePages" aria-expanded="false" aria-controls="collapsePages">
                                    <div class="sb-nav-link-icon"><i class="fas fa-user-edit"></i></div>
                                    Manage Users
                                    <div class="sb-sidenav-collapse-arrow"><i class="fas fa-angle-down"></i></div>
                                </a>
                                <div class="collapse" id="collapsePages" aria-labelledby="headingTwo" data-bs-parent="#sidenavAccordion">
                                    <nav class="sb-sidenav-menu-nested nav accordion" id="sidenavAccordionPages">
                                        <nav class="sb-sidenav-menu-nested nav">
                                            <a class="nav-link" href="/userdashboard/approveuserspanel">Users Approve</a>
                                            <a class="nav-link" href="/userdashboard/userslistpanel">Users List</a>
                                        </nav>
                                    </nav>
                                </div>

                                <a class="nav-link" href="/userdashboard/managemedia/">
                                    <div class="sb-nav-link-icon"><i class="fa-solid fa-photo-film"></i></div>
                                    Manage Media
                                </a>

                                <a class="nav-link" href="/userdashboard/managenotes/">
                                    <div class="sb-nav-link-icon"><i class="fa-solid fa-rectangle-list"></i></div>
                                    Manage Notes
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="sb-sidenav-footer">
                        <div class="small">Logged in as:</div>
                        <div id="nameofusersidenav">Loading...</div>
                    </div>
                </nav>
            </div>`;
    }
}
customElements.define('nav-impl', NavbarImpl);
customElements.define('sidebar-impl', SidebarImpl);

if(!localStorage.getItem("userdata") || !localStorage.getItem("authtoken") || !localStorage.getItem("username") || !localStorage.getItem("password")) {
    window.location = "/login";
}

const userdata = JSON.parse(localStorage.getItem("userdata"));
const authtoken = localStorage.getItem("authtoken");

if(!userdata['IsActive']) {
    window.location = "/verify";
}

function logoutUser() {
    localStorage.clear();
    window.location = "/";
    return;
}

document.getElementById("nameofusersidenav").innerHTML = userdata['Name'];
document.getElementById("welcomename").innerHTML = userdata['Name'];
document.getElementById("navbarusername").innerHTML = userdata['Username'];

if(userdata['IsAdmin']) {
    document.getElementById("admin_sidebar").removeAttribute("hidden");
    document.getElementById("welcomename").style.color = "red";
}

function showTimedAlert(message, timeout = 3000, color="info") {
    const alertId = `alert-${Date.now()}`;
    const alertHTML = `
        <div id="${alertId}" class="alert alert-${color} alert-dismissible mb-2 position-relative alert-slide" role="alert" style="min-width: 300px;">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            <div class="progress position-absolute bottom-0 start-0 w-100" style="height: 4px;">
                <div class="progress-bar bg-${color}" role="progressbar" style="width: 100%; transition: width ${timeout}ms linear;"></div>
            </div>
        </div>
    `;

    document.getElementById("alert-container").insertAdjacentHTML("beforeend", alertHTML);

    const alertElement = document.getElementById(alertId);
    const progressBar = alertElement.querySelector('.progress-bar');

    // trigger slide DOWN
    setTimeout(() => {
        alertElement.classList.add("showing");
    }, 10);

    // animate progress bar
    setTimeout(() => {
        progressBar.style.width = '0%';
    }, 50);

    // trigger slide UP
    setTimeout(() => {
        alertElement.classList.remove("showing");
        alertElement.classList.add("hiding");

        setTimeout(() => {
            alertElement.remove();
        }, 300); // match CSS transition
    }, timeout);
}

window.addEventListener('DOMContentLoaded', event => {
    const sidebarToggle = document.body.querySelector('#sidebarToggle');
    if (sidebarToggle) {
        // Uncomment Below to persist sidebar toggle between refreshes
        
        // if(localStorage.getItem('sb|sidebar-toggle') === 'true') {
        //     document.body.classList.toggle('sb-sidenav-toggled');
        // }
        sidebarToggle.addEventListener('click', event => {
            event.preventDefault();
            document.body.classList.toggle('sb-sidenav-toggled');
            localStorage.setItem('sb|sidebar-toggle', document.body.classList.contains('sb-sidenav-toggled'));
        });
    }
});

(async function() {
    const welcomeUploads = document.getElementById("welcomeuploads");
    if(welcomeUploads) {
        let countresponse = await sendGETRequest(APIENDPOINT_FILESCOUNT + "?userId=" + userdata['UserID'], authtoken);
        // console.log(countresponse);
        welcomeUploads.innerHTML = countresponse.count;

        countresponse = await sendGETRequest(APIENDPOINT_NOTESCOUNT + "?userId=" + userdata['UserID'], authtoken);
        document.getElementById("welcomenotes").innerHTML = countresponse.count;
    }
})();
