let tasks = [];
let taskIdCounter = 1;

document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    renderTasks();
});

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const taskText = taskInput.value.trim();
    const taskDate = dateInput.value;
    
    clearErrorMessages();
    
    if (!validateInput(taskText, taskDate)) {
        return;
    }
    
    const newTask = {
        id: taskIdCounter++,
        text: taskText,
        date: taskDate,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    
    taskInput.value = '';
    dateInput.value = '';
    
    saveTasks();
    renderTasks();
}

function validateInput(taskText, taskDate) {
    let isValid = true;
    
    if (!taskText) {
        showError('taskInput', 'Task description is required');
        isValid = false;
    } else if (taskText.length > 50) {
        showError('taskInput', 'Task description must be 50 characters or less');
        isValid = false;
    }
    
    if (!taskDate) {
        showError('dateInput', 'Due date is required');
        isValid = false;
    } else {
        const selectedDate = new Date(taskDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showError('dateInput', 'Due date cannot be in the past');
            isValid = false;
        }
    }
    
    return isValid;
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    input.parentNode.appendChild(errorDiv);
}

function clearErrorMessages() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(error => error.remove());
}

function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
    }
}

function deleteAllTasks() {
    if (tasks.length === 0) {
        alert('No task to delete');
        return;
    }
    
    if (confirm('Are you sure you want to delete all task?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
}

function filterTasks() {
    renderTasks();
}

function renderTasks() {
    const taskContainer = document.getElementById('taskContainer');
    const filterSelect = document.getElementById('filterSelect');
    const filter = filterSelect.value;
    
    let filteredTasks = tasks;
    if (filter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    filteredTasks.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (filteredTasks.length === 0) {
        taskContainer.innerHTML = '<div class="no-tasks">No task found</div>';
        return;
    }
    
    const tasksHTML = filteredTasks.map(task => {
        const formattedDate = formatDate(task.date);
        const statusClass = task.completed ? 'status-completed' : 'status-pending';
        const statusText = task.completed ? 'Completed' : 'Pending';
        const textClass = task.completed ? 'completed' : '';
        
        return `
            <div class="task-item">
                <div class="task-text ${textClass}">${escapeHtml(task.text)}</div>
                <div class="task-date">${formattedDate}</div>
                <div class="task-status ${statusClass}">${statusText}</div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" onclick="toggleTask(${task.id})">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
    
    taskContainer.innerHTML = tasksHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('todoTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        if (tasks.length > 0) {
            taskIdCounter = Math.max(...tasks.map(t => t.id)) + 1;
        }
    }
}

document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

document.getElementById('dateInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});