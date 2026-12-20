const form = document.getElementById("registerForm");
const fields = {
    fullname: document.getElementById("inputName"),
    username: document.getElementById("inputUsername"),
    rollNumber: document.getElementById("inputRollNumber"),
    email: document.getElementById("inputEmail"),
    password: document.getElementById("inputPassword")
};
const registerButton = document.getElementById("registerButton");
const togglePassword = document.getElementById("togglePassword");
const formError = document.getElementById("formError");

const checks = {
    fullname: v => v.length >= 3,
    username: v => /^[A-Za-z]{4,63}$/.test(v),
    rollNumber: v => /^\d{6}$/.test(v),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    password: v => v.length >= 6
};

togglePassword.addEventListener("click", () => {
    const isHidden = fields.password.type === "password";
    fields.password.type = isHidden ? "text" : "password";
    togglePassword.innerHTML = isHidden ? `<i class="fa-solid fa-eye-slash"></i>` : `<i class="fa-solid fa-eye"></i>`;
});

function validateField(key) {
    const ok = checks[key](fields[key].value.trim());
    fields[key].classList.toggle("is-invalid", fields[key].value.length > 0 && !ok);
    return ok;
}

function updateButton() {
    const allOk = Object.keys(checks).every(k => checks[k](fields[k].value.trim()));
    registerButton.disabled = !allOk;
}

Object.keys(fields).forEach(key => {
    fields[key].addEventListener("input", () => {
        validateField(key);
        updateButton();
    });
});

function showCode(user) {
    form.classList.add("d-none");
    document.getElementById("successCode").textContent = user.verificationCode;
    document.getElementById("successName").textContent = user.fullname || user.username;
    document.getElementById("successCard").classList.remove("d-none");
}

async function onRegisterSubmit(e) {
    e.preventDefault();
    registerButton.disabled = true;
    formError.classList.add("d-none");

    const body = {
        fullname: fields.fullname.value.trim(),
        username: fields.username.value.trim(),
        rollNumber: fields.rollNumber.value.trim(),
        email: fields.email.value.trim(),
        password: fields.password.value
    };

    try {
        const user = await hubRequest("/userauth/signup", { method: "POST", body, auth: false });
        showCode(user);
    } catch (err) {
        formError.textContent = err.message;
        formError.classList.remove("d-none");
        registerButton.disabled = false;
    }
}

form.addEventListener("submit", onRegisterSubmit);
