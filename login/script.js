const loginForm = document.getElementById("loginForm");
const loginBox = document.getElementById("inputLogin");
const passwordBox = document.getElementById("inputPassword");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {
    const isHidden = passwordBox.type === "password";
    passwordBox.type = isHidden ? "text" : "password";
    togglePassword.innerHTML = isHidden ? `<i class="fa-solid fa-eye-slash"></i>` : `<i class="fa-solid fa-eye"></i>`;
});

function updateButton() {
    loginButton.disabled = loginBox.value.trim().length < 3 || passwordBox.value.length < 6;
}
loginBox.addEventListener("input", updateButton);
passwordBox.addEventListener("input", updateButton);

function showLoginError(message) {
    loginError.textContent = message;
    loginError.classList.remove("d-none");
}

async function onLoginSubmit(e) {
    e.preventDefault();
    loginButton.disabled = true;
    loginError.classList.add("d-none");

    const login = loginBox.value.trim();
    try {
        const res = await fetch(HUB_API + "/userauth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login, password: passwordBox.value })
        });
        if (!res.ok) {
            showLoginError(res.status === 400 || res.status === 401 || res.status === 403
                ? "Incorrect username / roll number or password."
                : "Login failed. Please try again.");
            loginButton.disabled = false;
            return;
        }
        const tokens = await res.json();
        hubSaveTokens(tokens);

        const meRes = await hubRequest("/info/users/me");
        localStorage.setItem(HUB_KEYS.user, JSON.stringify(meRes));
        window.location = "../index.html";
    } catch (err) {
        showLoginError(err.message);
        loginButton.disabled = false;
    }
}

loginForm.addEventListener("submit", onLoginSubmit);

if (localStorage.getItem(HUB_KEYS.token)) {
    window.location = "../index.html";
}
