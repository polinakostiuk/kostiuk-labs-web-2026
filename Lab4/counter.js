// ============================================================
// Завдання 2 — Лічильник напоїв з історією
// ============================================================
// Вимоги:
//   1. +/- через delegation, дані з dataset, МІНІМУМ 0.
//   2. localStorage — persist стану.
//   3. #total = сума; #leader = напій з max; контейнер лідера .is-leader.
//   4. #history — останні 5 дій ("+1 кави", "-1 води", "reset").
//   5. #undo — інверсія останньої дії, до 10 кроків назад.
//   6. #reset — confirm() перед скиданням; reset теж скасовується через undo.
//   7. #export — створює і скачує JSON-файл зі станом.
//   8. Throttle: повторні кліки по тій самій кнопці — не частіше ніж 200мс.
//   9. Event delegation замість окремих listener'ів.
// ============================================================

const STORAGE_KEY = "task-2-counters";
const HISTORY_LIMIT = 5;
const UNDO_LIMIT = 10;
const THROTTLE_MS = 200;

document.addEventListener('DOMContentLoaded', () => {
    let state = {
        counters: { "кави": 0, "чаю": 0, "води": 0 },
        history: []
    };

    // DOM 
    const countersContainer = document.getElementById('counters');
    const panelContainer = document.querySelector('.panel');
    const totalEl = document.getElementById('total');
    const leaderEl = document.getElementById('leader');
    const historyList = document.getElementById('history');
    const lastClickTimes = {};

    init();

    function init() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                state = JSON.parse(saved);
            } catch (e) {
                console.error("Помилка читання localStorage:", e);
            }
        }
        updateUI();
    }

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function pushToHistory(actionText, prevCounters) {
        state.history.push({
            text: actionText,
            snapshot: { counters: { ...prevCounters } }
        });

        if (state.history.length > UNDO_LIMIT) {
            state.history.shift();
        }
    }

    function updateUI() {
        let total = 0;
        let maxVal = 0;
        const leaders = [];

        const counterNodes = countersContainer.querySelectorAll('.counter');
        counterNodes.forEach(counterEl => {
            const name = counterEl.dataset.name;
            const val = state.counters[name] || 0;

            counterEl.querySelector('.value').textContent = val;
            total += val;

            if (val > 0) {
                const labelText = counterEl.querySelector('.label').textContent;
                if (val > maxVal) {
                    maxVal = val;
                    leaders.length = 0;
                    leaders.push(labelText);
                } else if (val === maxVal) {
                    leaders.push(labelText);
                }
            }

            counterEl.classList.remove('is-leader');
        });

        totalEl.textContent = total;

        if (leaders.length === 0) {
            leaderEl.textContent = "—";
        } else {
            leaderEl.textContent = leaders.join(', ');

            counterNodes.forEach(counterEl => {
                const labelText = counterEl.querySelector('.label').textContent;
                if (leaders.includes(labelText)) {
                    counterEl.classList.add('is-leader');
                }
            });
        }

        historyList.innerHTML = '';
        const displayedHistory = state.history.slice(-HISTORY_LIMIT).reverse();
        displayedHistory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item.text;
            historyList.appendChild(li);
        });
    }

    // Кліки по кнопках +  − 
    countersContainer.addEventListener('click', (e) => {
        const btn = e.target;
        if (!btn.classList.contains('minus') && !btn.classList.contains('plus')) return;

        const counterEl = btn.closest('.counter');
        const name = counterEl.dataset.name;


        const now = Date.now();
        if (lastClickTimes[name] && (now - lastClickTimes[name] < THROTTLE_MS)) {
            return;
        }
        lastClickTimes[name] = now;

        const isPlus = btn.classList.contains('plus');
        const currentVal = state.counters[name] || 0;

        // Обмеження МІНІМУМ 0 
        if (!isPlus && currentVal <= 0) return;

        const prevCounters = { ...state.counters };

        if (isPlus) {
            state.counters[name] = currentVal + 1;
            pushToHistory(`+1 ${name}`, prevCounters);
        } else {
            state.counters[name] = currentVal - 1;
            pushToHistory(`−1 ${name}`, prevCounters);
        }

        saveToStorage();
        updateUI();
    });

    panelContainer.addEventListener('click', (e) => {
        const id = e.target.id;
        if (!id) return;

        if (id === 'undo') {
            if (state.history.length === 0) return;
            const lastAction = state.history.pop();
            state.counters = lastAction.snapshot.counters;

            saveToStorage();
            updateUI();
        }

        // Reset
        if (id === 'reset') {
            if (!confirm('Скинути всі лічильники?')) return;

            const prevCounters = { ...state.counters };

            for (let key in state.counters) {
                state.counters[key] = 0;
            }

            pushToHistory('reset', prevCounters);
            saveToStorage();
            updateUI();
        }

        //Експорт у JSON
        if (id === 'export') {
            const jsonString = JSON.stringify(state.counters, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(jsonString);

            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute('href', dataUri);
            downloadAnchor.setAttribute('download', 'drinks_state.json');

            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        }
    });
});
