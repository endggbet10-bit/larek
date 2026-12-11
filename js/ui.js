(function (S) {
    if (!S?.ready) return;

    S.bindDom = function () {
        const q = (selector) => document.querySelector(selector);

        S.els = {
            rubBalanceValue: q("#rub-balance"),
            reputationValue: q("#reputation-value"),
            kioskStatus: q("#kiosk-status"),
            openKioskButton: q("#open-kiosk-button"),
            supplyBalanceValue: q("#supply-balance"),
            laborBalanceValue: q("#labor-balance"),
            dayIncomeValue: q("#day-income"),
            dayTimeValue: q("#day-time"),
            skipDayButton: q("#skip-day-button"),
            staffGrid: q("#staff-grid"),
            developmentProgress: q("#development-progress"),
            developmentText: q("#development-text"),
            levelTitle: q("#level-title"),
            kioskCardLevel: q("#kiosk-card-level"),
            playerNameElement: q("#player-name"),
            openProfileButton: q("#open-profile-button"),
            profileDialog: q("#profile-dialog"),
            profileForm: q("#profile-form"),
            profileNameInput: q("#profile-name-input"),
            closeProfileButton: q("#close-profile-button"),
            avatarPreviewHair: q(".avatar-preview-hair"),
            avatarPreviewBody: q(".avatar-preview-body"),
            profileMiniAvatar: q(".profile-mini-avatar"),
            historyDialog: q("#history-dialog"),
            openHistoryButton: q("#open-history-button"),
            clearHistoryButton: q("#clear-history-button"),
            headerKioskName: q("#header-kiosk-name"),
            kioskName: q("#kiosk-name"),
            purchaseQuantitySelect: q("#purchase-quantity"),
            upgradeShopSelect: q("#upgrade-shop-select"),
            locationForm: q("#location-form"),
            networkLevelElement: q("#network-level"),
            networkCountElement: q("#network-count"),
            networkStatusSection: q("#network-status-title")?.closest("section"),
            fundsDialog: q("#funds-dialog"),
            fundsDialogMessage: q("#funds-dialog-message"),
            fundsRequired: q("#funds-required"),
            fundsAvailable: q("#funds-available"),
            fundsDialogTitle: q("#funds-dialog-title"),
            fundsDialogIcon: q("#funds-dialog-icon"),
            fundsRequiredLabel: q("#funds-required-label"),
            fundsAvailableLabel: q("#funds-available-label"),
            staffCountElement: q("#staff-count"),
            shopWorkerCountElement: q("#shop-worker-count"),
            historyList: q("#purchase-history-list"),
            productButtons: document.querySelectorAll("#products-table tbody button"),
            productRows: document.querySelectorAll("#products-table tbody tr"),
            upgradeButtons: document.querySelectorAll("section[aria-labelledby='upgrades-title'] button")
        };
    };

    S.updateBalances = function () {
        const { els, state, numberFormat } = S;
        els.rubBalanceValue.textContent = `${numberFormat.format(state.balance)} ₽`;
        els.supplyBalanceValue.textContent = `${numberFormat.format(state.supplyCoins)} СК`;
        els.laborBalanceValue.textContent = `${numberFormat.format(state.laborCoins)} МТ`;
    };

    S.formatTime = function (seconds) {
        const minutes = Math.floor(seconds / 60);
        const rest = seconds % 60;
        return `${minutes}:${rest.toString().padStart(2, "0")}`;
    };

    S.openFundsDialog = function ({ title, message, requiredLabel, required, availableLabel, available, icon = "!" }) {
        const { els } = S;
        const fundsDialog = els.fundsDialog;
        if (!fundsDialog) return;

        if (els.fundsDialogTitle) els.fundsDialogTitle.textContent = title;
        if (els.fundsDialogMessage) els.fundsDialogMessage.textContent = message;
        if (els.fundsRequiredLabel) els.fundsRequiredLabel.textContent = requiredLabel;
        if (els.fundsRequired) els.fundsRequired.textContent = required;
        if (els.fundsAvailableLabel) els.fundsAvailableLabel.textContent = availableLabel;
        if (els.fundsAvailable) els.fundsAvailable.textContent = available;
        if (els.fundsDialogIcon) els.fundsDialogIcon.textContent = icon;

        if (fundsDialog.open) return;

        if (typeof fundsDialog.showModal === "function") fundsDialog.showModal();
        else fundsDialog.setAttribute("open", "");
    };

    S.initDialogs = function () {
        const fundsDialog = S.els.fundsDialog;
        fundsDialog?.addEventListener("click", (event) => {
            const rect = fundsDialog.getBoundingClientRect();
            const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
            if (outside) fundsDialog.close();
        });
    };
})(window.Stoisko);
