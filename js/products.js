(function (S) {
    if (!S?.ready) return;

    S.initProducts = function () {
        const { els, state } = S;

        els.productButtons.forEach((button, index) => {
            button.addEventListener("click", () => {
                const row = button.closest("tr");
                const stockCell = row.cells[3];
                const quantity = Number(els.purchaseQuantitySelect?.value || 1);
                const totalCost = S.catalog[index].buy * quantity;

                if (state.supplyCoins < totalCost) {
                    button.textContent = "Недостаточно СК";
                    setTimeout(() => { button.textContent = `Закупить ×${quantity}`; }, 1500);
                    return;
                }

                const supplyBefore = state.supplyCoins;
                state.supplyCoins -= totalCost;
                const productName = row.cells[0].textContent;
                S.addPurchaseHistory(`Закупка: ${productName} ×${quantity}`, totalCost, "СК", supplyBefore, state.supplyCoins);
                S.updateBalances();

                state.productStock[index] += quantity;
                stockCell.textContent = `${state.productStock[index]} шт.`;

                if (!state.firstProductAwarded) {
                    state.firstProductAwarded = true;
                    const firstProductStatus = document.querySelector("#goal-first-product-status");
                    const claimButton = document.querySelector("#claim-first-product");
                    if (firstProductStatus) firstProductStatus.textContent = "Выполнено";
                    if (claimButton) claimButton.hidden = false;
                }
            });
        });

        els.purchaseQuantitySelect?.addEventListener("change", () => {
            const quantity = Number(els.purchaseQuantitySelect.value);
            els.productButtons.forEach((button) => {
                button.textContent = `Закупить ×${quantity}`;
            });
        });

        els.productButtons.forEach((button) => {
            button.textContent = "Закупить ×1";
        });
    };

    S.restoreProductStock = function () {
        S.els.productRows.forEach((row, index) => {
            const stock = S.state.productStock[index];
            if (stock === undefined) return;
            row.cells[3].textContent = `${stock} шт.`;
        });
    };
})(window.Stoisko);
