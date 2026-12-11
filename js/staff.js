(function (S) {
    if (!S?.ready) return;

    const staffNames = [
        ["Анна", "Смирнова"], ["Дмитрий", "Орлов"], ["Мария", "Кузнецова"],
        ["Ирина", "Павлова"], ["Алексей", "Васильев"], ["Елена", "Морозова"],
        ["Кирилл", "Белов"], ["Ольга", "Соколова"]
    ];
    const staffAddresses = ["улица Революции", "улица Ленина", "Вокзальная улица", "проспект Мира", "Садовая улица", "Набережная улица"];
    const staffEducation = ["Среднее профессиональное", "Высшее экономическое", "Среднее образование", "Курсы продавца-консультанта"];
    const avatarStyles = ["avatar-green", "avatar-orange", "avatar-blue", "avatar-gold"];
    const salaries = [35, 32, 28, 40, 36];

    S.staffPlaceLabel = function (count) {
        if (count === 0) return "1 место для продавца";

        const mod10 = count % 10;
        const mod100 = count % 100;
        if (mod10 === 1 && mod100 !== 11) return `${count} нанятый продавец`;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} нанятых продавца`;
        return `${count} нанятых продавцов`;
    };

    S.renderStaffCount = function () {
        const { els, state } = S;
        if (els.staffCountElement) els.staffCountElement.textContent = state.staffCount;
        if (els.shopWorkerCountElement) els.shopWorkerCountElement.textContent = S.staffPlaceLabel(state.staffCount);
    };

    const bindHireButton = (button) => {
        button.addEventListener("click", () => {
            if (button.disabled) return;

            const { state, els, numberFormat } = S;
            const salary = Number(button.dataset.salary);

            if (state.laborCoins < salary) {
                S.openFundsDialog({
                    title: "Недостаточно монет труда",
                    message: `Кандидат «${button.dataset.name}» не может быть принят: его желаемый оклад превышает доступный запас монет труда.`,
                    requiredLabel: "Желаемый оклад",
                    required: `${numberFormat.format(salary)} МТ`,
                    availableLabel: "Доступно сейчас",
                    available: `${numberFormat.format(state.laborCoins)} МТ`,
                    icon: "МТ"
                });
                return;
            }

            const laborBefore = state.laborCoins;
            state.laborCoins -= salary;
            S.addPurchaseHistory(`Наём: ${button.dataset.name}`, salary, "МТ", laborBefore, state.laborCoins);
            S.updateBalances();

            state.staffCount += 1;
            S.renderStaffCount();

            button.disabled = true;
            button.textContent = "Сотрудник нанят";

            const status = button.closest(".candidate-card").querySelector(".candidate-status");
            status.textContent = "Нанят";
            state.reputation += 2;
            els.reputationValue.textContent = state.reputation;
            S.updateGoals();
        });
    };

    const createCandidate = () => {
        const namePair = staffNames[Math.floor(Math.random() * staffNames.length)];
        const age = Math.floor(Math.random() * 19) + 21;
        const salary = salaries[Math.floor(Math.random() * salaries.length)];
        const address = staffAddresses[Math.floor(Math.random() * staffAddresses.length)];
        const education = staffEducation[Math.floor(Math.random() * staffEducation.length)];
        const avatarStyle = avatarStyles[Math.floor(Math.random() * avatarStyles.length)];
        const fullName = `${namePair[0]} ${namePair[1]}`;

        const card = document.createElement("article");
        card.className = "candidate-card";

        const avatar = document.createElement("div");
        avatar.className = `candidate-avatar ${avatarStyle}`;
        avatar.setAttribute("role", "img");
        avatar.setAttribute("aria-label", `Портрет ${fullName}`);
        avatar.innerHTML = '<div class="avatar-head"></div><div class="avatar-hair"></div><div class="avatar-body"></div>';

        const info = document.createElement("div");
        info.className = "candidate-info";
        info.innerHTML = `
            <div>
                <h3></h3>
                <span class="candidate-status">Свободен</span>
            </div>
            <dl>
                <dt>Желаемый оклад</dt>
                <dd>${S.numberFormat.format(salary)} МТ</dd>
                <dt>Удобный адрес</dt>
                <dd></dd>
                <dt>Образование</dt>
                <dd></dd>
                <dt>Возраст</dt>
                <dd>${age} лет</dd>
            </dl>
        `;
        info.querySelector("h3").textContent = fullName;
        const details = info.querySelectorAll("dd");
        details[1].textContent = address;
        details[2].textContent = education;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "hire-button";
        button.dataset.name = fullName;
        button.dataset.salary = String(salary);
        button.textContent = `Нанять за ${S.numberFormat.format(salary)} МТ`;
        bindHireButton(button);
        info.append(button);

        card.append(avatar, info);
        S.els.staffGrid.append(card);
    };

    S.initStaff = function () {
        for (let index = 0; index < 3; index += 1) createCandidate();
    };
})(window.Stoisko);
