document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#registration-form");
    const nameInput = document.querySelector("#player-name-input");
    const errorText = document.querySelector("#registration-error");

    const existingProfile = localStorage.getItem("stoiskoProfile");
    if (existingProfile) {
        try {
            const profile = JSON.parse(existingProfile);
            if (profile.name) {
                window.location.replace("index.html");
                return;
            }
        } catch (error) {
            localStorage.removeItem("stoiskoProfile");
        }
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        if (name.length < 2) {
            errorText.textContent = "Введите имя минимум из двух символов.";
            nameInput.focus();
            return;
        }

        localStorage.setItem("stoiskoProfile", JSON.stringify({ name }));
        window.location.replace("index.html");
    });
});
