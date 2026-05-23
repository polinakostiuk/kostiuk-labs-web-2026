document.addEventListener('DOMContentLoaded', () => {
    // 2. Початковий стан із трьома товарами (згідно з ДЗ1)
    let items = [
        { id: 1, name: 'Помідори', quantity: 2, bought: true },
        { id: 2, name: 'Печиво', quantity: 2, bought: false },
        { id: 3, name: 'Сир', quantity: 1, bought: false }
    ];

    // Ідентифікатор товару, який наразі редагується
    let currentlyEditingId = null;

    // DOM Елементи
    const addForm = document.getElementById('add-form');
    const itemInput = document.getElementById('item-input');
    const itemsList = document.getElementById('items-list');
    const remainingContainer = document.getElementById('remaining-container');
    const boughtContainer = document.getElementById('bought-container');

    // 1. Додавання товару
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameText = itemInput.value.trim();
        if (nameText.length === 0) return;

        // Створюємо новий товар з кількістю 1 (згідно з пунктом 6)
        const newItem = {
            id: Date.now(),
            name: nameText,
            quantity: 1,
            bought: false
        };

        items.push(newItem);
        render();

        // Очищення поля та фокусування курсору
        itemInput.value = '';
        itemInput.focus();
    });

    // 6. Редагування кількості товарів (+ та -)
    function changeQuantity(id, delta) {
        const item = items.find(i => i.id === id);
        if (item && !item.bought) {
            item.quantity += delta;
            if (item.quantity < 1) item.quantity = 1;
            render();
        }
    }

    // 3. Видалення товару
    function deleteItem(id) {
        // Видалити товар за id з масиву
        items = items.filter(i => i.id !== id);
        render();
    }

    // 4. Кнопка відмітити товар як куплений / не куплений
    function toggleBought(id) {
        const item = items.find(i => i.id === id);
        if (item) {
            item.bought = !item.bought;
            // Якщо товар купується, скасовуємо режим редагування назви
            if (item.bought && currentlyEditingId === id) {
                currentlyEditingId = null;
            }
            render();
        }
    }

    // 5. Редагування назви
    function startEdit(id) {
        const item = items.find(i => i.id === id);
        if (item && !item.bought) {
            currentlyEditingId = id;
            render();
        }
    }

    function saveEdit(id, newName) {
        const trimmed = newName.trim();
        const item = items.find(i => i.id === id);
        if (item) {
            // Оновлюємо назву, тільки якщо введення не порожнє
            if (trimmed.length > 0) {
                item.name = trimmed;
            }
        }
        currentlyEditingId = null;
        render();
    }

    function cancelEdit() {
        currentlyEditingId = null;
        render();
    }

    // 7. Оновлення статистики в правій панелі
    function updateStatistics() {
        // Очищуємо контейнери статистики
        remainingContainer.innerHTML = '';
        boughtContainer.innerHTML = '';

        items.forEach(item => {
            const tag = document.createElement('span');
            tag.className = item.bought ? 'tag tag-bought' : 'tag';
            tag.innerHTML = `${escapeHTML(item.name)} <span class="tag-count">${item.quantity}</span>`;

            if (item.bought) {
                boughtContainer.appendChild(tag);
            } else {
                remainingContainer.appendChild(tag);
            }
        });
    }

    // Допоміжна функція для запобігання XSS
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Головна функція рендерингу інтерфейсу списку
    function render() {
        itemsList.innerHTML = '';

        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'item-row';

            // Перевіряємо, чи цей товар зараз редагується
            if (item.id === currentlyEditingId) {
                // Рендер режиму редагування назви
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'edit-input';
                input.id = `edit-input-${item.id}`;
                input.value = item.name;
                input.setAttribute('aria-label', 'Редагувати назву товару');

                // Обробники подій для інпуту редагування
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        saveEdit(item.id, input.value);
                    } else if (e.key === 'Escape') {
                        cancelEdit();
                    }
                });

                input.addEventListener('blur', () => {
                    // Зберігаємо зміни при втраті фокусу, якщо все ще редагуємо цей товар
                    if (currentlyEditingId === item.id) {
                        saveEdit(item.id, input.value);
                    }
                });

                li.appendChild(input);
            } else {
                // Рендер звичайного режиму (назва як текст)
                const nameSpan = document.createElement('span');
                nameSpan.className = 'item-name' + (item.bought ? ' strike-through' : '');
                nameSpan.textContent = item.name;
                nameSpan.setAttribute('aria-label', item.name);

                // Додаємо можливість кліку для редагування назви тільки для не куплених товарів
                if (!item.bought) {
                    nameSpan.addEventListener('click', () => startEdit(item.id));
                }

                li.appendChild(nameSpan);
            }

            // Контейнер дій
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'item-actions';

            if (item.bought) {
                // Згідно з вимогами: "зникають кнопки редагування кількості та кнопка видалення"
                // Для купленого товару відображається лише кількість як бейдж і кнопка "Не куплено"
                const quantityBadge = document.createElement('span');
                quantityBadge.className = 'quantity-badge text-muted';
                quantityBadge.textContent = item.quantity;
                actionsDiv.appendChild(quantityBadge);

                const statusBtn = document.createElement('button');
                statusBtn.className = 'btn btn-status row-bought';
                statusBtn.textContent = 'Не куплено';
                statusBtn.setAttribute('data-tooltip', 'Позначити як не куплено');
                statusBtn.addEventListener('click', () => toggleBought(item.id));
                actionsDiv.appendChild(statusBtn);
            } else {
                // Для не купленого товару відображаються кнопки редагування кількості, видалення та позначення купленим
                // Кнопка "-" (зменшити кількість)
                const minusBtn = document.createElement('button');
                minusBtn.className = 'btn btn-circle btn-minus';
                minusBtn.textContent = '−';
                minusBtn.setAttribute('aria-label', 'Зменшити кількість');
                minusBtn.setAttribute('data-tooltip', 'Зменшити кількість');
                
                // Якщо кількість = 1, кнопка мінус має бути неактивною
                if (item.quantity === 1) {
                    minusBtn.setAttribute('disabled', 'true');
                } else {
                    minusBtn.addEventListener('click', () => changeQuantity(item.id, -1));
                }
                actionsDiv.appendChild(minusBtn);

                // Бейдж кількості
                const quantityBadge = document.createElement('span');
                quantityBadge.className = 'quantity-badge';
                quantityBadge.textContent = item.quantity;
                actionsDiv.appendChild(quantityBadge);

                // Кнопка "+" (збільшити кількість)
                const plusBtn = document.createElement('button');
                plusBtn.className = 'btn btn-circle btn-plus';
                plusBtn.textContent = '+';
                plusBtn.setAttribute('aria-label', 'Збільшити кількість');
                plusBtn.setAttribute('data-tooltip', 'Збільшити кількість');
                plusBtn.addEventListener('click', () => changeQuantity(item.id, 1));
                actionsDiv.appendChild(plusBtn);

                // Кнопка "Куплено"
                const statusBtn = document.createElement('button');
                statusBtn.className = 'btn btn-status';
                statusBtn.textContent = 'Куплено';
                statusBtn.setAttribute('data-tooltip', 'Позначити як куплено');
                statusBtn.addEventListener('click', () => toggleBought(item.id));
                actionsDiv.appendChild(statusBtn);

                // Кнопка видалення (×)
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn btn-circle btn-danger';
                deleteBtn.textContent = '×';
                deleteBtn.setAttribute('aria-label', 'Видалити товар');
                deleteBtn.setAttribute('data-tooltip', 'Видалити товар');
                deleteBtn.addEventListener('click', () => deleteItem(item.id));
                actionsDiv.appendChild(deleteBtn);
            }

            li.appendChild(actionsDiv);
            itemsList.appendChild(li);
        });

        // Оновлюємо статистику при будь-якій зміні
        updateStatistics();

        // Фокусуємо інпут редагування, якщо він активний
        if (currentlyEditingId !== null) {
            const editInput = document.getElementById(`edit-input-${currentlyEditingId}`);
            if (editInput) {
                editInput.focus();
                // Ставимо курсор в кінець тексту
                const val = editInput.value;
                editInput.value = '';
                editInput.value = val;
            }
        }
    }

    // Перший запуск рендерингу додатку
    render();

    // Залишаємо фокус на полі введення нового товару при завантаженні сторінки
    itemInput.focus();
});
