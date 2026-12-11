(function (S) {
    if (!S?.ready) return;

    const hairColors = { brown: "#805d48", black: "#302a27", blonde: "#c5aa72" };
    const shirtColors = { green: "#3f6b4f", orange: "#c96f3d", blue: "#4d7187" };

    const applyProfileAppearance = () => {
        const { els, profile } = S;
        const hairColor = els.profileForm.querySelector('input[name="hair-color"]:checked')?.value || profile.hair || "brown";
        const shirtColor = els.profileForm.querySelector('input[name="shirt-color"]:checked')?.value || profile.shirt || "green";

        els.avatarPreviewHair.style.background = hairColors[hairColor];
        els.avatarPreviewBody.style.background = shirtColors[shirtColor];
        if (els.profileMiniAvatar) els.profileMiniAvatar.style.color = shirtColors[shirtColor];
    };

    S.initProfile = function () {
        const { els, profile } = S;

        if (els.playerNameElement) {
            els.playerNameElement.textContent = profile.name ? `— ${profile.name}` : "";
        }

        const savedHair = profile.hair || "brown";
        const savedShirt = profile.shirt || "green";
        const hairInput = els.profileForm.querySelector(`input[name="hair-color"][value="${savedHair}"]`);
        const shirtInput = els.profileForm.querySelector(`input[name="shirt-color"][value="${savedShirt}"]`);
        if (hairInput) hairInput.checked = true;
        if (shirtInput) shirtInput.checked = true;
        applyProfileAppearance();

        els.openProfileButton?.addEventListener("click", () => {
            els.profileNameInput.value = profile.name || "";
            if (typeof els.profileDialog.showModal === "function") els.profileDialog.showModal();
            else els.profileDialog.setAttribute("open", "");
        });

        els.closeProfileButton?.addEventListener("click", () => els.profileDialog.close());

        els.profileForm.querySelectorAll('input[name="hair-color"], input[name="shirt-color"]').forEach((input) => {
            input.addEventListener("change", applyProfileAppearance);
        });

        els.profileForm?.addEventListener("submit", (event) => {
            event.preventDefault();

            const newName = els.profileNameInput.value.trim();
            if (newName.length < 2) return;

            profile.name = newName;
            profile.hair = els.profileForm.querySelector('input[name="hair-color"]:checked')?.value || "brown";
            profile.shirt = els.profileForm.querySelector('input[name="shirt-color"]:checked')?.value || "green";
            localStorage.setItem("stoiskoProfile", JSON.stringify(profile));

            if (els.playerNameElement) els.playerNameElement.textContent = `— ${profile.name}`;
            applyProfileAppearance();
            els.profileDialog.close();
        });
    };
})(window.Stoisko);
