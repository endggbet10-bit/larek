(function (S) {
    if (!S?.ready) return;

    const escapeHtml = (value) => String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

    S.renderPurchaseHistory = function () {
        const historyList = S.els.historyList;
        const { purchaseHistory } = S.state;
        if (!historyList) return;

        if (purchaseHistory.length === 0) {
            historyList.innerHTML = '<li class="history-empty">Покупок пока нет.</li>';
            return;
        }

        historyList.innerHTML = purchaseHistory.map((entry) => `
            <li>
                <span>
                    <strong>${escapeHtml(entry.title)}</strong><br>
                    <small>${escapeHtml(entry.date)}</small>
                </span>
                <span class="history-amounts">
                    <strong>Затрачено: ${S.numberFormat.format(entry.amount)} ${escapeHtml(entry.currency)}</strong>
                    <small>До: ${S.numberFormat.format(entry.balanceBefore ?? 0)} ${escapeHtml(entry.currency)} → Осталось: ${S.numberFormat.format(entry.balanceAfter ?? 0)} ${escapeHtml(entry.currency)}</small>
                </span>
            </li>
        `).join("");
    };

    S.addPurchaseHistory = function (title, amount, currency, balanceBefore, balanceAfter) {
        const { state } = S;
        state.purchaseHistory.unshift({
            title,
            amount,
            currency,
            balanceBefore,
            balanceAfter,
            date: new Date().toLocaleString("ru-RU")
        });
        state.purchaseHistory = state.purchaseHistory.slice(0, 50);
        S.renderPurchaseHistory();
    };

    S.initHistory = function () {
        const { els, state } = S;

        els.openHistoryButton?.addEventListener("click", () => {
            S.renderPurchaseHistory();
            if (typeof els.historyDialog.showModal === "function") els.historyDialog.showModal();
            else els.historyDialog.setAttribute("open", "");
        });

        els.clearHistoryButton?.addEventListener("click", () => {
            state.purchaseHistory = [];
            S.renderPurchaseHistory();
        });
    };
})(window.Stoisko);
