// Initialize iziToast with Ukrainian messages
iziToast.settings({
    timeout: 5000,
    resetOnHover: true,
    transitionIn: 'flipInX',
    transitionOut: 'flipOutX',
    position: 'topRight'
});

// Function to show success notification
function showSuccess(message) {
    iziToast.success({
        title: 'Успіх!',
        message: message,
        backgroundColor: '#28a745',
        titleColor: '#fff',
        messageColor: '#fff',
        iconColor: '#fff'
    });
}

// Function to show error notification
function showError(message) {
    iziToast.error({
        title: 'Помилка!',
        message: message,
        backgroundColor: '#dc3545',
        titleColor: '#fff',
        messageColor: '#fff',
        iconColor: '#fff'
    });
}

// Load tasks on page load
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
});

// Load tasks from server
async function loadTasks() {
    try {
        const response = await fetch('/api/tasks');
        const result = await response.json();
        
        if (result.success) {
            renderTasks(result.data);
        } else {
            showError('Помилка завантаження завдань');
        }
    } catch (error) {
        showError('Помилка зʼєднання з сервером');
    }
}

// Render tasks in the list
function renderTasks(tasks) {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    tasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.id = `task-${task.id}`;
        
        taskItem.innerHTML = `
            <span class="task-title">${task.title}</span>
            <div class="task-actions">
                ${!task.completed ? 
                    `<button class="complete-btn" type="button" onclick="completeTask(${task.id})">Виконано</button>` : 
                    ''
                }
                <button class="delete-btn" type="button" onclick="deleteTask(${task.id})">Видалити</button>
            </div>
        `;
        
        taskList.appendChild(taskItem);
    });
}

// Add new task
async function addTask() {
    const titleInput = document.getElementById('taskTitle');
    const title = titleInput.value.trim();

    if (!title) {
        showError('Будь ласка, введіть назву задачі');
        return;
    }

    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title: title })
        });

        const result = await response.json();

        if (response.status === 201) {
            showSuccess(result.message);
            titleInput.value = '';
            loadTasks(); // Reload tasks list
        } else {
            showError(result.message);
        }
    } catch (error) {
        showError('Помилка зʼєднання з сервером');
    }
}

// Complete task
async function completeTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                title: document.querySelector(`#task-${id} .task-title`).textContent,
                completed: true 
            })
        });

        const result = await response.json();

        if (result.success) {
            showSuccess(result.message);
            loadTasks(); // Reload tasks list
        } else {
            showError(result.message);
        }
    } catch (error) {
        showError('Помилка зʼєднання з сервером');
    }
}

// Delete task
async function deleteTask(id) {
    if (!confirm('Ви впевнені, що хочете видалити це завдання?')) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showSuccess(result.message);
            loadTasks(); // Reload tasks list
        } else {
            showError(result.message);
        }
    } catch (error) {
        showError('Помилка зʼєднання з сервером');
    }
}

// Add event listener for Enter key in input field
document.getElementById('taskTitle').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});