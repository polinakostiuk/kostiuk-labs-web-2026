document.addEventListener('DOMContentLoaded', () => {
    let items = [
        { id: 1, name: 'Помідори', quantity: 2, bought: true },
        { id: 2, name: 'Печиво', quantity: 2, bought: false },
        { id: 3, name: 'Сир', quantity: 1, bought: false }
    ];
    let currentlyEditingId = null;
    const addForm = document.getElementById('add-form');
    const itemInput = document.getElementById('item-input');
    const itemsList = document.getElementById('items-list');
    const remainingContainer = document.getElementById('remaining-container');
    const boughtContainer = document.getElementById('bought-container');
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameText = itemInput.value.trim();
        if (nameText.length === 0) return;
        const newItem = {
            id: Date.now(),
            name: nameText,
            quantity: 1,
            bought: false
        };
        items.push(newItem);
        render();
        itemInput.value = '';
        itemInput.focus();
    });
    function changeQuantity(id, delta) {
        const item = items.find(i => i.id === id);
        if (item && !item.bought) {
            item.quantity += delta;
            if (item.quantity < 1) item.quantity = 1;
            render();
        }
    }
    function deleteItem(id) {
        items = items.filter(i => i.id !== id);
        render();
    }
    function toggleBought(id) {
        const item = items.find(i => i.id === id);
        if (item) {
            item.bought = !item.bought;
            if (item.bought && currentlyEditingId === id) {
                currentlyEditingId = null;
            }
            render();
        }
    }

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
    function updateStatistics() {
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
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
    function render() {
        itemsList.innerHTML = '';
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'item-row';
            if (item.id === currentlyEditingId) {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'edit-input';
                input.id = `edit-input-${item.id}`;
                input.value = item.name;
                input.setAttribute('aria-label', 'Редагувати назву товару');
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        saveEdit(item.id, input.value);
                    } else if (e.key === 'Escape') {
                        cancelEdit();
                    }
                });
                input.addEventListener('blur', () => {
                    if (currentlyEditingId === item.id) {
                        saveEdit(item.id, input.value);
                    }
                });
                li.appendChild(input);
            } else {
                const nameSpan = document.createElement('span');
                nameSpan.className = 'item-name' + (item.bought ? ' strike-through' : '');
                nameSpan.textContent = item.name;
                nameSpan.setAttribute('aria-label', item.name);
                if (!item.bought) {
                    nameSpan.addEventListener('click', () => startEdit(item.id));
                }
                li.appendChild(nameSpan);
            }
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'item-actions';
            if (item.bought) {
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
                const minusBtn = document.createElement('button');
                minusBtn.className = 'btn btn-circle btn-minus';
                minusBtn.textContent = '−';
                minusBtn.setAttribute('aria-label', 'Зменшити кількість');
                minusBtn.setAttribute('data-tooltip', 'Зменшити кількість');


                if (item.quantity === 1) {
                    minusBtn.setAttribute('disabled', 'true');
                } else {
                    minusBtn.addEventListener('click', () => changeQuantity(item.id, -1));
                }
                actionsDiv.appendChild(minusBtn);

                const quantityBadge = document.createElement('span');
                quantityBadge.className = 'quantity-badge';
                quantityBadge.textContent = item.quantity;
                actionsDiv.appendChild(quantityBadge);

                const plusBtn = document.createElement('button');
                plusBtn.className = 'btn btn-circle btn-plus';
                plusBtn.textContent = '+';
                plusBtn.setAttribute('aria-label', 'Збільшити кількість');
                plusBtn.setAttribute('data-tooltip', 'Збільшити кількість');
                plusBtn.addEventListener('click', () => changeQuantity(item.id, 1));
                actionsDiv.appendChild(plusBtn);

                const statusBtn = document.createElement('button');
                statusBtn.className = 'btn btn-status';
                statusBtn.textContent = 'Куплено';
                statusBtn.setAttribute('data-tooltip', 'Позначити як куплено');
                statusBtn.addEventListener('click', () => toggleBought(item.id));
                actionsDiv.appendChild(statusBtn);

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
        updateStatistics();
        if (currentlyEditingId !== null) {
            const editInput = document.getElementById(`edit-input-${currentlyEditingId}`);
            if (editInput) {
                editInput.focus();
                const val = editInput.value;
                editInput.value = '';
                editInput.value = val;
            }
        }
    }

    render();

    itemInput.focus();
});