class NavbarImpl extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
            <div class="container px-5">
                <a class="navbar-brand" href="/">Ascent Batch 25-26</a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span></button>
                <div class="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
                        <li class="nav-item"><a class="nav-link" href="/">Home</a></li>
                        <li class="nav-item"><a class="nav-link" href="/users">User List</a></li>
                        <li class="nav-item"><a class="nav-link" href="/notes_gallery">Notes</a></li>
                        <li class="nav-item dropdown">
                            <a class="nav-link dropdown-toggle" id="navbarDropdownBlog" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Media</a>
                            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdownBlog">
                                <li><a class="dropdown-item" href="/image_gallery">Image Gallery</a></li>
                                <li><a class="dropdown-item" href="/video_gallery">Video Gallery</a></li>
                                <li><a class="dropdown-item" href="/farewell_pics">Farewell Pictures</a></li>
                            </ul>
                        </li>
                        <li class="nav-item"><a class="nav-link" href="/userdashboard">Dashboard</a></li>
                    </ul>
                </div>
            </div>
        </nav>`;
    }
}
customElements.define('nav-impl', NavbarImpl);
