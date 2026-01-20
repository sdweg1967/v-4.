// Глобальные переменные
let currentUser = {
    tasks: [],
    goals: [],
    spheres: {},
    financialData: {
        income: [],
        expenses: [],
        investments: [],
        capital: 0,
        wallet: 0,
        savings: {
            current: 0,
            goal: 0,
            history: []
        }
    },
    healthData: {
        activities: [],
        sleep: [],
        nutrition: [],
        metrics: {}
    },
    relationshipsData: {
        people: [],
        events: [],
        gifts: []
    },
    studyData: {
        courses: [],
        books: [],
        skills: []
    },
    careerData: {
        projects: [],
        meetings: [],
        goals: []
    },
    creativityData: {
        projects: [],
        ideas: [],
        materials: []
    },
    travelData: {
        plans: [],
        budget: [],
        routes: []
    },
    restData: {
        hobbies: [],
        relaxation: [],
        entertainment: []
    },
    treeProgress: {
        level: 1,
        unlockedNodes: ['finance_1', 'health_1', 'study_1'],
        quests: [
            { id: 'quest_1', type: 'task_count', sphere: 'all', required: 5, completed: 0, rewardNode: 'finance_2' },
            { id: 'quest_2', type: 'income_count', required: 3, completed: 0, rewardNode: 'health_2' },
            { id: 'quest_3', type: 'habit_streak', habitId: 'water', required: 7, completed: 0, rewardNode: 'study_2' }
        ],
        habits: [
            { id: 'water', name: 'Пить воду', streak: 0, history: [] },
            { id: 'sport', name: 'Зарядка', streak: 0, history: [] }
        ]
    },
    rating: { stars: 0, rated: false },
    subscriptionShown: false,
    createdTasksCount: 0
};

let calendar;
let activityChart = null;
let expensesChart = null;
let selectedSphere = null;
let currentTaskId = null;
let draggedTask = null;
let dropPosition = null;

// Сферы жизни
const spheres = [
    { 
        id: 'finance', 
        name: 'Финансы', 
        icon: '💰', 
        color: '#10b981',
        subsections: ['Доходы', 'Расходы', 'Инвестиции', 'Копилка', 'Капитал']
    },
    { 
        id: 'health', 
        name: 'Здоровье', 
        icon: '🏃', 
        color: '#f59e0b',
        subsections: ['Активность', 'Сон', 'Питание', 'Метрики']
    },
    { 
        id: 'study', 
        name: 'Учеба', 
        icon: '📚', 
        color: '#3b82f6',
        subsections: ['Курсы', 'Книги', 'Навыки', 'Проекты']
    },
    { 
        id: 'career', 
        name: 'Карьера', 
        icon: '💼', 
        color: '#ef4444',
        subsections: ['Проекты', 'Встречи', 'Цели', 'Навыки']
    },
    { 
        id: 'relationships', 
        name: 'Отношения', 
        icon: '❤️', 
        color: '#ec4899',
        subsections: ['Люди', 'События', 'Подарки', 'Встречи']
    },
    { 
        id: 'creativity', 
        name: 'Творчество', 
        icon: '🎨', 
        color: '#8b5cf6',
        subsections: ['Проекты', 'Идеи', 'Материалы', 'Портфолио']
    },
    { 
        id: 'travel', 
        name: 'Путешествия', 
        icon: '✈️', 
        color: '#06b6d4',
        subsections: ['Планы', 'Бюджет', 'Маршруты', 'Бронирования']
    },
    { 
        id: 'rest', 
        name: 'Отдых', 
        icon: '🎮', 
        color: '#0ea5e9',
        subsections: ['Хобби', 'Релакс', 'Развлечения', 'Сон']
    }
];

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    loadUserData();
    initUI();
    initNavigation();
    initCalendar();
    initRating();
    setupEventHandlers();
    setupDragAndDrop();
    loadTodayTasks();
    updateDayProgress();
    updateStats();
    updateTodayDate();
    checkTaskLimit();
}

function loadUserData() {
    const saved = localStorage.getItem('lifeContourData');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            currentUser = { ...currentUser, ...parsed };
            
            // Инициализация отсутствующих полей
            if (!currentUser.financialData.savings) {
                currentUser.financialData.savings = {
                    current: 0,
                    goal: 0,
                    history: []
                };
            }
            
            if (!currentUser.financialData.investments) {
                currentUser.financialData.investments = [];
            }
            
            if (!currentUser.treeProgress) {
                currentUser.treeProgress = {
                    level: 1,
                    unlockedNodes: ['finance_1', 'health_1', 'study_1'],
                    quests: [
                        { id: 'quest_1', type: 'task_count', sphere: 'all', required: 5, completed: 0, rewardNode: 'finance_2' },
                        { id: 'quest_2', type: 'income_count', required: 3, completed: 0, rewardNode: 'health_2' },
                        { id: 'quest_3', type: 'habit_streak', habitId: 'water', required: 7, completed: 0, rewardNode: 'study_2' }
                    ],
                    habits: [
                        { id: 'water', name: 'Пить воду', streak: 0, history: [] },
                        { id: 'sport', name: 'Зарядка', streak: 0, history: [] }
                    ]
                };
            }
            
            if (!currentUser.rating) {
                currentUser.rating = { stars: 0, rated: false };
            }
            
            if (!currentUser.subscriptionShown) {
                currentUser.subscriptionShown = false;
            }
            
            if (!currentUser.createdTasksCount) {
                currentUser.createdTasksCount = currentUser.tasks.length;
            }
        } catch (e) {
            console.error('Ошибка загрузки данных:', e);
            createInitialData();
        }
    } else {
        createInitialData();
    }
    
    spheres.forEach(sphere => {
        if (!currentUser.spheres[sphere.id]) {
            currentUser.spheres[sphere.id] = {
                goals: [],
                progress: 0
            };
        }
    });
    
    // Загрузка флага подписки
    const subscriptionShown = localStorage.getItem('subscriptionShown');
    currentUser.subscriptionShown = subscriptionShown === 'true';
}

function createInitialData() {
    const today = new Date().toISOString().split('T')[0];
    
    // Создание обучающих задач
    currentUser.tasks = [
        {
            id: '1',
            title: 'Добавьте первую задачу',
            sphere: 'study',
            date: today,
            time: '10:00',
            duration: 0.5,
            priority: 'medium',
            completed: true,
            order: 0,
            tutorial: true
        },
        {
            id: '2',
            title: 'Откройте календарь',
            sphere: 'career',
            date: today,
            time: '11:00',
            duration: 0.5,
            priority: 'medium',
            completed: true,
            order: 1,
            tutorial: true
        },
        {
            id: '3',
            title: 'Добавьте первый доход',
            sphere: 'finance',
            date: today,
            time: '12:00',
            duration: 0.5,
            priority: 'medium',
            completed: false,
            order: 2,
            tutorial: true
        },
        {
            id: '4',
            title: 'Изучите дерево развития',
            sphere: 'study',
            date: today,
            time: '13:00',
            duration: 0.5,
            priority: 'low',
            completed: false,
            order: 3,
            tutorial: true
        }
    ];
    
    currentUser.financialData.income = [
        { id: '1', amount: 50000, description: 'Зарплата', date: today, category: 'работа' }
    ];
    
    currentUser.financialData.expenses = [
        { id: '1', amount: 15000, description: 'Аренда квартиры', date: today, category: 'жилье' }
    ];
    
    currentUser.financialData.wallet = 35000;
    currentUser.financialData.capital = 100000;
    currentUser.financialData.savings.current = 5000;
    currentUser.financialData.savings.goal = 50000;
    
    currentUser.financialData.investments = [
        { 
            id: '1', 
            name: 'Накопительный счет', 
            amount: 50000, 
            expectedReturn: 7.5, 
            startDate: today,
            progress: 30 
        }
    ];
    
    currentUser.createdTasksCount = 4;
    currentUser.rating = { stars: 0, rated: false };
    currentUser.subscriptionShown = false;
    
    saveUserData();
}

function saveUserData() {
    localStorage.setItem('lifeContourData', JSON.stringify(currentUser));
}

function initUI() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('task-date').value = today;
    document.getElementById('event-date').value = today;
    document.getElementById('investment-date').value = today;
    
    // Инициализация дерева
    drawTree();
    updateQuestsDisplay();
    updateHabitsTracker();
    
    // Расчет капитала
    calculateCapital();
}

function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            switchSection(section);
            
            document.querySelectorAll('.nav-item').forEach(nav => {
                nav.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
    
    document.getElementById('add-button').addEventListener('click', function() {
        const activeSection = document.querySelector('.section.active').id;
        if (activeSection === 'calendar-section') {
            openCalendarEventModal();
        } else {
            openTaskModal();
        }
    });
    
    document.getElementById('export-btn').addEventListener('click', exportData);
    document.getElementById('import-btn').addEventListener('click', importData);
    
    // Инициализация звезд рейтинга
    document.querySelectorAll('.rating-star').forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.getAttribute('data-rating'));
            rateApp(rating);
        });
    });
}

function switchSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(sectionId + '-section').classList.add('active');
    
    switch(sectionId) {
        case 'today':
            loadTodayTasks();
            updateDayProgress();
            break;
        case 'calendar':
            if (calendar) {
                calendar.render();
            }
            break;
        case 'spheres':
            loadSpheres();
            break;
        case 'tree':
            drawTree();
            updateQuestsDisplay();
            updateHabitsTracker();
            break;
        case 'stats':
            updateStats();
            updateRatingDisplay();
            break;
    }
}

function updateTodayDate() {
    const today = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const dateStr = today.toLocaleDateString('ru-RU', options);
    document.getElementById('today-date').textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
}

function initCalendar() {
    const calendarEl = document.getElementById('calendar');
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        locale: 'ru',
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'title',
            center: '',
            right: 'today prev,next'
        },
        height: 'auto',
        editable: true,
        droppable: true,
        events: generateCalendarEvents(),
        eventClick: function(info) {
            const taskId = info.event.id;
            const task = currentUser.tasks.find(t => t.id === taskId);
            if (task) {
                openTaskViewModal(task);
            }
        },
        eventDrop: function(info) {
            const taskId = info.event.id;
            const task = currentUser.tasks.find(t => t.id === taskId);
            if (task) {
                task.date = info.event.startStr.split('T')[0];
                if (info.event.startStr.includes('T')) {
                    task.time = info.event.startStr.split('T')[1].substring(0, 5);
                }
                saveUserData();
                showNotification('Задача перемещена', 'success');
            }
        },
        dateClick: function(info) {
            openDayModal(info.dateStr);
        }
    });
    
    calendar.render();
    
    document.querySelectorAll('.calendar-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            
            document.querySelectorAll('.calendar-btn').forEach(b => {
                b.classList.remove('active');
            });
            this.classList.add('active');
            
            const calendarContainer = document.querySelector('.calendar-container');
            const weekViewContainer = document.querySelector('.week-view-container');
            
            switch(view) {
                case 'day':
                    calendar.changeView('timeGridDay');
                    calendarContainer.style.display = 'block';
                    weekViewContainer.style.display = 'none';
                    break;
                case 'week':
                    calendarContainer.style.display = 'none';
                    weekViewContainer.style.display = 'block';
                    loadWeekView();
                    break;
                case 'month':
                    calendar.changeView('dayGridMonth');
                    calendarContainer.style.display = 'block';
                    weekViewContainer.style.display = 'none';
                    break;
            }
        });
    });
    
    document.getElementById('prev-btn').addEventListener('click', function() {
        calendar.prev();
    });
    
    document.getElementById('next-btn').addEventListener('click', function() {
        calendar.next();
    });
    
    document.getElementById('today-btn').addEventListener('click', function() {
        calendar.today();
    });
}

function generateCalendarEvents() {
    return currentUser.tasks.map(task => {
        const sphere = spheres.find(s => s.id === task.sphere);
        const start = new Date(task.date + 'T' + task.time);
        const end = new Date(start.getTime() + task.duration * 60 * 60 * 1000);
        
        return {
            id: task.id,
            title: task.title,
            start: start,
            end: end,
            backgroundColor: sphere ? sphere.color : '#4361ee',
            borderColor: sphere ? sphere.color : '#4361ee',
            extendedProps: {
                sphere: task.sphere,
                completed: task.completed
            }
        };
    });
}

function loadWeekView() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1);
    
    const container = document.querySelector('.week-view-container');
    let html = '<div class="week-view">';
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const isToday = dateStr === today.toISOString().split('T')[0];
        
        const dayTasks = currentUser.tasks.filter(task => task.date === dateStr);
        
        html += `
            <div class="day-column ${isToday ? 'today' : ''}">
                <div class="day-header">
                    <div>
                        <strong>${date.toLocaleDateString('ru-RU', { weekday: 'short' })}</strong>
                        <div>${date.getDate()}</div>
                    </div>
                    <button class="btn" onclick="openDayModal('${dateStr}')" style="padding: 8px 12px;">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="day-tasks">
                    ${dayTasks.map(task => {
                        const sphere = spheres.find(s => s.id === task.sphere);
                        return `
                            <div class="task-mini" onclick="openTaskViewModalById('${task.id}')">
                                <div class="task-dot" style="background: ${sphere ? sphere.color : '#4361ee'}"></div>
                                <span>${task.time} ${task.title}</span>
                            </div>
                        `;
                    }).join('')}
                    ${dayTasks.length === 0 ? 
                        '<div style="text-align: center; padding: 10px; color: var(--text-muted); font-size: 14px;">Нет задач</div>' : ''}
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function openDayModal(dateStr) {
    const modal = document.getElementById('calendar-event-modal');
    document.getElementById('event-date').value = dateStr;
    modal.classList.add('active');
    
    // Добавление слушателя для расчета оплаты
    document.getElementById('event-hourly-rate').addEventListener('input', calculateEarnings);
    document.getElementById('event-start-time').addEventListener('change', calculateEarnings);
    document.getElementById('event-end-time').addEventListener('change', calculateEarnings);
}

function openCalendarEventModal() {
    const today = new Date().toISOString().split('T')[0];
    const modal = document.getElementById('calendar-event-modal');
    document.getElementById('event-date').value = today;
    modal.classList.add('active');
    
    document.getElementById('event-hourly-rate').addEventListener('input', calculateEarnings);
    document.getElementById('event-start-time').addEventListener('change', calculateEarnings);
    document.getElementById('event-end-time').addEventListener('change', calculateEarnings);
}

function calculateEarnings() {
    const hourlyRate = parseFloat(document.getElementById('event-hourly-rate').value);
    const startTime = document.getElementById('event-start-time').value;
    const endTime = document.getElementById('event-end-time').value;
    
    if (!hourlyRate || !startTime || !endTime) {
        document.getElementById('earnings-calculations').style.display = 'none';
        return;
    }
    
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    let hours = endHour - startHour + (endMinute - startMinute) / 60;
    if (hours < 0) hours += 24;
    
    const perDay = hourlyRate * hours;
    const perWeek = perDay * 5;
    const perMonth = perWeek * 4;
    const perYear = perMonth * 12;
    
    document.getElementById('earnings-details').innerHTML = `
        <div>За день: <strong>${perDay.toLocaleString('ru-RU', { minimumFractionDigits: 0 })} ₽</strong></div>
        <div>За неделю (5 дней): <strong>${perWeek.toLocaleString('ru-RU', { minimumFractionDigits: 0 })} ₽</strong></div>
        <div>За месяц: <strong>${perMonth.toLocaleString('ru-RU', { minimumFractionDigits: 0 })} ₽</strong></div>
        <div>За год: <strong>${perYear.toLocaleString('ru-RU', { minimumFractionDigits: 0 })} ₽</strong></div>
    `;
    
    document.getElementById('earnings-calculations').style.display = 'block';
}

function saveCalendarEvent() {
    const title = document.getElementById('event-title').value.trim();
    const date = document.getElementById('event-date').value;
    const startTime = document.getElementById('event-start-time').value;
    const endTime = document.getElementById('event-end-time').value;
    const hourlyRate = document.getElementById('event-hourly-rate').value;
    
    if (!title || !date || !startTime || !endTime) {
        showNotification('Заполните обязательные поля', 'error');
        return;
    }
    
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    let duration = endHour - startHour + (endMinute - startMinute) / 60;
    if (duration < 0) duration += 24;
    
    const task = {
        id: Date.now().toString(),
        title: title,
        sphere: 'career',
        date: date,
        time: startTime,
        duration: duration,
        priority: 'medium',
        completed: false,
        order: currentUser.tasks.filter(t => t.date === date).length,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null
    };
    
    currentUser.tasks.push(task);
    currentUser.createdTasksCount++;
    
    saveUserData();
    closeModal('calendar-event-modal');
    
    loadTodayTasks();
    updateDayProgress();
    updateStats();
    
    if (calendar) {
        calendar.removeAllEvents();
        calendar.addEventSource(generateCalendarEvents());
        calendar.render();
    }
    
    checkTaskLimit();
    checkTreeQuests();
    showNotification('Событие добавлено', 'success');
}

function setupEventHandlers() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    // Обработчик для почасовой ставки
    document.getElementById('event-hourly-rate').addEventListener('input', calculateEarnings);
}

function setupDragAndDrop() {
    interact('.sortable-list').dropzone({
        accept: '.today-task',
        overlap: 0.5,
        ondropactivate: function(event) {
            event.target.classList.add('drop-active');
        },
        ondragenter: function(event) {
            const draggableElement = event.relatedTarget;
            const dropzoneElement = event.target;
            
            dropzoneElement.classList.add('drop-target');
            draggableElement.classList.add('can-drop');
        },
        ondragleave: function(event) {
            event.target.classList.remove('drop-target');
            event.relatedTarget.classList.remove('can-drop');
        },
        ondrop: function(event) {
            const taskId = event.relatedTarget.getAttribute('data-task-id');
            const task = currentUser.tasks.find(t => t.id === taskId);
            
            if (task) {
                const today = new Date().toISOString().split('T')[0];
                task.date = today;
                saveUserData();
                loadTodayTasks();
                updateDayProgress();
                if (calendar) {
                    calendar.removeAllEvents();
                    calendar.addEventSource(generateCalendarEvents());
                    calendar.render();
                }
                showNotification('Задача перемещена на сегодня', 'success');
            }
        },
        ondropdeactivate: function(event) {
            event.target.classList.remove('drop-active');
            event.target.classList.remove('drop-target');
        }
    });

    interact('.today-task').draggable({
        inertia: true,
        modifiers: [
            interact.modifiers.restrictRect({
                restriction: 'parent',
                endOnly: true
            })
        ],
        autoScroll: true,
        listeners: {
            start: function(event) {
                event.target.classList.add('dragging');
                draggedTask = event.target;
            },
            move: function(event) {
                const items = document.querySelectorAll('.today-task:not(.dragging)');
                const afterElement = getDragAfterElement(items, event.clientY);
                const container = document.querySelector('.sortable-list');
                
                if (afterElement == null) {
                    container.appendChild(draggedTask);
                } else {
                    container.insertBefore(draggedTask, afterElement);
                }
            },
            end: function(event) {
                event.target.classList.remove('dragging');
                
                const taskId = draggedTask.getAttribute('data-task-id');
                const taskIndex = currentUser.tasks.findIndex(t => t.id === taskId);
                
                if (taskIndex !== -1) {
                    const tasks = Array.from(document.querySelectorAll('.today-task'));
                    const newOrder = tasks.findIndex(task => task.getAttribute('data-task-id') === taskId);
                    
                    if (newOrder !== -1) {
                        currentUser.tasks[taskIndex].order = newOrder;
                        saveUserData();
                    }
                }
                
                draggedTask = null;
            }
        }
    });
}

function getDragAfterElement(items, y) {
    return Array.from(items).reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function loadTodayTasks() {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = currentUser.tasks
        .filter(task => task.date === today)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    
    const container = document.getElementById('today-tasks');
    
    if (todayTasks.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 30px 20px; color: var(--text-secondary);">
                <i class="fas fa-tasks" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет задач на сегодня</p>
                <button class="btn" onclick="openTaskModal()" style="margin-top: 15px; width: 100%;">
                    <i class="fas fa-plus"></i> Добавить задачу
                </button>
            </div>
        `;
        return;
    }
    
    let html = '';
    todayTasks.forEach(task => {
        const sphere = spheres.find(s => s.id === task.sphere);
        const isTutorial = task.tutorial;
        html += `
            <div class="today-task ${task.completed ? 'completed' : ''} ${isTutorial ? 'tutorial' : ''}" 
                 data-task-id="${task.id}" 
                 onclick="handleTaskClick(event, '${task.id}')">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onclick="event.stopPropagation(); toggleTaskCompletion('${task.id}')">
                <div class="task-info">
                    <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                    <div class="task-sphere">
                        <div class="task-sphere-dot" style="background: ${sphere.color}"></div>
                        ${sphere.name}
                        <span style="margin-left: auto; font-size: 11px; color: var(--text-muted);">
                            ${task.time} (${task.duration}ч)
                        </span>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function handleTaskClick(event, taskId) {
    if (event.target.classList.contains('task-checkbox')) return;
    
    const task = currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        openTaskViewModal(task);
    }
}

function openTaskViewModalById(taskId) {
    const task = currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        openTaskViewModal(task);
    }
}

function openTaskViewModal(task) {
    const sphere = spheres.find(s => s.id === task.sphere);
    const modal = document.getElementById('record-modal');
    const content = document.getElementById('record-modal-content');
    
    let hourlyRateInfo = '';
    if (task.hourlyRate) {
        const dailyEarnings = task.hourlyRate * task.duration;
        hourlyRateInfo = `
            <div style="margin: 15px 0; padding: 10px; background: var(--success-light); border-radius: 8px;">
                <div style="font-size: 14px; color: var(--success);">
                    <i class="fas fa-money-bill-wave"></i> Почасовая ставка: ${task.hourlyRate} ₽/час
                </div>
                <div style="font-size: 16px; font-weight: 600; margin-top: 5px;">
                    Ожидаемый доход: ${dailyEarnings.toLocaleString('ru-RU')} ₽
                </div>
            </div>
        `;
    }
    
    content.innerHTML = `
        <div style="margin-bottom: 20px;">
            <div style="font-size: 18px; font-weight: 600; margin-bottom: 10px;">${task.title}</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 15px;">
                <div style="width: 12px; height: 12px; border-radius: 50%; background: ${sphere.color};"></div>
                <span>${sphere.name}</span>
            </div>
            <div style="color: var(--text-secondary); margin-bottom: 5px;">
                <i class="far fa-calendar"></i> ${task.date} в ${task.time}
            </div>
            <div style="color: var(--text-secondary); margin-bottom: 15px;">
                <i class="far fa-clock"></i> ${task.duration} часа
            </div>
            ${hourlyRateInfo}
            <div style="padding: 10px; background: ${task.completed ? 'var(--success-light)' : 'var(--warning-light)'}; 
                 border-radius: 8px; color: ${task.completed ? 'var(--success)' : 'var(--warning)'};">
                ${task.completed ? '✓ Выполнено' : '⌛ В процессе'}
            </div>
        </div>
        
        <div style="display: flex; gap: 10px;">
            <button class="btn btn-primary" style="flex: 1;" onclick="toggleTaskCompletion('${task.id}'); closeModal('record-modal')">
                ${task.completed ? 'Отметить как не выполненную' : 'Отметить как выполненную'}
            </button>
            <button class="btn" style="flex: 1; background: var(--primary-light); color: white;" 
                    onclick="openTaskModal('${task.id}'); closeModal('record-modal')">
                <i class="fas fa-edit"></i> Редактировать
            </button>
            <button class="btn" style="flex: 1; background: var(--danger); color: white;" 
                    onclick="deleteTask('${task.id}'); closeModal('record-modal')">
                <i class="fas fa-trash"></i> Удалить
            </button>
        </div>
    `;
    
    document.getElementById('record-modal-title').textContent = 'Просмотр задачи';
    modal.classList.add('active');
}

function openTaskModal(taskId = null) {
    const modal = document.getElementById('task-modal');
    const title = document.getElementById('task-modal-title');
    const deleteBtn = document.getElementById('delete-task-btn');
    const today = new Date().toISOString().split('T')[0];
    
    if (taskId) {
        const task = currentUser.tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-sphere').value = task.sphere;
            document.getElementById('task-date').value = task.date;
            document.getElementById('task-time').value = task.time;
            document.getElementById('task-duration').value = task.duration;
            document.getElementById('task-priority').value = task.priority;
            title.textContent = 'Редактировать задачу';
            deleteBtn.style.display = 'block';
        }
    } else {
        document.getElementById('task-id').value = '';
        document.getElementById('task-title').value = '';
        document.getElementById('task-sphere').value = 'finance';
        document.getElementById('task-date').value = today;
        document.getElementById('task-time').value = '09:00';
        document.getElementById('task-duration').value = 1;
        document.getElementById('task-priority').value = 'medium';
        title.textContent = 'Новая задача';
        deleteBtn.style.display = 'none';
    }
    
    modal.classList.add('active');
}

function saveTask() {
    const taskId = document.getElementById('task-id').value;
    const title = document.getElementById('task-title').value.trim();
    const sphere = document.getElementById('task-sphere').value;
    const date = document.getElementById('task-date').value;
    const time = document.getElementById('task-time').value;
    const duration = parseFloat(document.getElementById('task-duration').value);
    const priority = document.getElementById('task-priority').value;
    
    if (!title) {
        showNotification('Введите название задачи', 'error');
        return;
    }
    
    if (taskId) {
        const taskIndex = currentUser.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            currentUser.tasks[taskIndex] = {
                ...currentUser.tasks[taskIndex],
                title,
                sphere,
                date,
                time,
                duration,
                priority
            };
            showNotification('Задача обновлена', 'success');
        }
    } else {
        const task = {
            id: Date.now().toString(),
            title: title,
            sphere: sphere,
            date: date,
            time: time,
            duration: duration,
            priority: priority,
            completed: false,
            order: currentUser.tasks.filter(t => t.date === date).length
        };
        
        currentUser.tasks.push(task);
        currentUser.createdTasksCount++;
        showNotification('Задача добавлена', 'success');
    }
    
    saveUserData();
    closeModal('task-modal');
    
    loadTodayTasks();
    updateDayProgress();
    updateStats();
    
    if (calendar) {
        calendar.removeAllEvents();
        calendar.addEventSource(generateCalendarEvents());
        calendar.render();
    }
    
    checkTaskLimit();
    checkTreeQuests();
}

function deleteCurrentTask() {
    const taskId = document.getElementById('task-id').value;
    if (taskId) {
        deleteTask(taskId);
        closeModal('task-modal');
    }
}

function deleteTask(taskId) {
    if (confirm('Удалить задачу?')) {
        const taskIndex = currentUser.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1 && !currentUser.tasks[taskIndex].tutorial) {
            currentUser.tasks = currentUser.tasks.filter(t => t.id !== taskId);
            saveUserData();
            
            loadTodayTasks();
            updateDayProgress();
            updateStats();
            
            if (calendar) {
                calendar.removeAllEvents();
                calendar.addEventSource(generateCalendarEvents());
                calendar.render();
            }
            
            showNotification('Задача удалена', 'success');
        } else if (currentUser.tasks[taskIndex].tutorial) {
            showNotification('Обучающие задачи нельзя удалить', 'warning');
        }
    }
}

function toggleTaskCompletion(taskId) {
    const task = currentUser.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveUserData();
        
        loadTodayTasks();
        updateDayProgress();
        updateStats();
        
        if (calendar) {
            calendar.removeAllEvents();
            calendar.addEventSource(generateCalendarEvents());
            calendar.render();
        }
        
        checkTreeQuests();
        showNotification(task.completed ? 'Задача выполнена!' : 'Задача не выполнена', 'success');
    }
}

function updateDayProgress() {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = currentUser.tasks.filter(task => task.date === today);
    const completedTasks = todayTasks.filter(task => task.completed).length;
    const progress = todayTasks.length > 0 ? Math.round((completedTasks / todayTasks.length) * 100) : 0;
    
    const container = document.getElementById('day-progress-details');
    
    container.innerHTML = `
        <div style="text-align: center; padding: 10px;">
            <div style="font-size: 32px; font-weight: 700; color: var(--primary); margin-bottom: 10px;">
                ${progress}%
            </div>
            <div style="width: 100%; height: 8px; background: var(--gray-light); border-radius: 4px; overflow: hidden; margin-bottom: 15px;">
                <div style="width: ${progress}%; height: 100%; background: linear-gradient(90deg, var(--primary), var(--primary-dark));"></div>
            </div>
            <div style="display: flex; justify-content: space-around;">
                <div>
                    <div style="font-size: 18px; font-weight: 600; color: var(--success);">${completedTasks}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">Выполнено</div>
                </div>
                <div>
                    <div style="font-size: 18px; font-weight: 600; color: var(--warning);">${todayTasks.length - completedTasks}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">Осталось</div>
                </div>
                <div>
                    <div style="font-size: 18px; font-weight: 600; color: var(--text-primary);">${todayTasks.length}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">Всего</div>
                </div>
            </div>
        </div>
    `;
}

function loadSpheres() {
    const container = document.getElementById('spheres-container');
    const subsection = document.getElementById('sphere-subsection');
    
    subsection.style.display = 'none';
    container.style.display = 'grid';
    
    let html = '';
    spheres.forEach(sphere => {
        const sphereData = currentUser.spheres[sphere.id] || { goals: [], progress: 0 };
        const goalsCount = sphereData.goals.length;
        
        html += `
            <div class="sphere-card ${sphere.id}" onclick="showSphereSubsection('${sphere.id}')">
                <div class="sphere-icon">${sphere.icon}</div>
                <div class="sphere-name">${sphere.name}</div>
                <div class="sphere-count">${goalsCount}</div>
                <div class="sphere-progress">
                    <div class="sphere-progress-text">Прогресс: ${sphereData.progress}%</div>
                    <div class="sphere-progress-bar">
                        <div class="sphere-progress-fill" style="width: ${sphereData.progress}%; background: ${sphere.color};"></div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function showSphereSubsection(sphereId) {
    const sphere = spheres.find(s => s.id === sphereId);
    selectedSphere = sphereId;
    
    const container = document.getElementById('spheres-container');
    const subsection = document.getElementById('sphere-subsection');
    
    container.style.display = 'none';
    subsection.style.display = 'block';
    
    subsection.innerHTML = `
        <div style="margin-bottom: 20px;">
            <button class="btn" onclick="backToSpheresGrid()" style="margin-bottom: 20px; width: 100%;">
                <i class="fas fa-arrow-left"></i> Назад к сферам
            </button>
            
            <div class="subsection-header">
                <div style="width: 20px; height: 20px; border-radius: 50%; background: ${sphere.color};"></div>
                <div class="subsection-title">${sphere.name}</div>
            </div>
            
            <div class="subsection-tabs">
                ${sphere.subsections.map((sub, index) => `
                    <button class="subsection-tab ${index === 0 ? 'active' : ''}" 
                            onclick="showSphereTab('${sphereId}', '${sub}')">
                        ${sub}
                    </button>
                `).join('')}
            </div>
            
            <div class="subsection-content" id="sphere-content-${sphereId}">
                ${getSphereContent(sphereId, sphere.subsections[0])}
            </div>
        </div>
    `;
}

function backToSpheresGrid() {
    selectedSphere = null;
    const container = document.getElementById('spheres-container');
    const subsection = document.getElementById('sphere-subsection');
    
    container.style.display = 'grid';
    subsection.style.display = 'none';
    loadSpheres();
}

function showSphereTab(sphereId, tabName) {
    const tabs = document.querySelectorAll(`#sphere-subsection .subsection-tab`);
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    const content = document.getElementById(`sphere-content-${sphereId}`);
    content.innerHTML = getSphereContent(sphereId, tabName);
}

function getSphereContent(sphereId, tabName) {
    switch(sphereId) {
        case 'finance':
            return getFinanceContent(tabName);
        default:
            return getDefaultContent(sphereId, tabName);
    }
}

function getDefaultContent(sphereId, tabName) {
    return `
        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
            <i class="fas fa-cogs" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
            <p>Раздел "${tabName}" в разработке</p>
            <p style="font-size: 14px; margin-top: 10px;">Скоро здесь появятся новые возможности!</p>
        </div>
    `;
}

function getFinanceContent(tabName) {
    let html = '';
    
    switch(tabName) {
        case 'Доходы':
            html = `
                <div style="margin-bottom: 20px;">
                    <button class="btn btn-primary" onclick="openFinanceModal('income')" style="width: 100%;">
                        <i class="fas fa-plus-circle"></i> Добавить доход
                    </button>
                </div>
                
                <div class="record-list">
                    ${currentUser.financialData.income.map(income => `
                        <div class="record-item">
                            <div class="record-info">
                                <div class="record-amount record-income">+${income.amount.toLocaleString()} ₽</div>
                                <div class="record-description">${income.description}</div>
                                <div class="record-date">${income.date} • ${income.category}</div>
                            </div>
                            <div class="record-actions">
                                <button class="btn" onclick="editFinanceRecord('income', '${income.id}')" style="padding: 5px 10px;">
                                    <i class="fas fa-edit"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                    
                    ${currentUser.financialData.income.length === 0 ? `
                        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                            <i class="fas fa-money-bill-wave" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                            <p>Нет записей о доходах</p>
                        </div>
                    ` : ''}
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background: var(--success-light); border-radius: 12px; text-align: center;">
                    <div style="font-size: 12px; color: var(--text-secondary);">Общая сумма доходов</div>
                    <div style="font-size: 24px; font-weight: 700; color: var(--success);">
                        ${currentUser.financialData.income.reduce((sum, item) => sum + item.amount, 0).toLocaleString()} ₽
                    </div>
                </div>
            `;
            break;
            
        case 'Расходы':
            html = `
                <div style="margin-bottom: 20px;">
                    <button class="btn btn-primary" onclick="openFinanceModal('expense')" style="width: 100%;">
                        <i class="fas fa-minus-circle"></i> Добавить расход
                    </button>
                </div>
                
                <div class="record-list">
                    ${currentUser.financialData.expenses.map(expense => `
                        <div class="record-item">
                            <div class="record-info">
                                <div class="record-amount record-expense">-${expense.amount.toLocaleString()} ₽</div>
                                <div class="record-description">${expense.description}</div>
                                <div class="record-date">${expense.date} • ${expense.category}</div>
                            </div>
                            <div class="record-actions">
                                <button class="btn" onclick="editFinanceRecord('expense', '${expense.id}')" style="padding: 5px 10px;">
                                    <i class="fas fa-edit"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                    
                    ${currentUser.financialData.expenses.length === 0 ? `
                        <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                            <i class="fas fa-shopping-cart" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                            <p>Нет записей о расходах</p>
                        </div>
                    ` : ''}
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background: var(--danger-light); border-radius: 12px; text-align: center;">
                    <div style="font-size: 12px; color: var(--text-secondary);">Общая сумма расходов</div>
                    <div style="font-size: 24px; font-weight: 700; color: var(--danger);">
                        ${currentUser.financialData.expenses.reduce((sum, item) => sum + item.amount, 0).toLocaleString()} ₽
                    </div>
                </div>
            `;
            break;
            
        case 'Инвестиции':
            html = getInvestmentsContent();
            break;
            
        case 'Копилка':
            html = getSavingsContent();
            break;
            
        case 'Капитал':
            html = getCapitalContent();
            break;
    }
    
    return html;
}

function getInvestmentsContent() {
    const totalInvested = currentUser.financialData.investments.reduce((sum, inv) => sum + inv.amount, 0);
    const estimatedYearlyReturn = currentUser.financialData.investments.reduce((sum, inv) => 
        sum + (inv.amount * inv.expectedReturn / 100), 0);
    
    return `
        <div style="margin-bottom: 20px;">
            <button class="btn btn-primary" onclick="openInvestmentModal()" style="width: 100%;">
                <i class="fas fa-chart-line"></i> Добавить инвестицию
            </button>
        </div>
        
        <div style="margin-bottom: 20px; padding: 15px; background: var(--success-light); border-radius: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-size: 12px; color: var(--text-secondary);">Общая сумма инвестиций</div>
                    <div style="font-size: 20px; font-weight: 700; color: var(--success);">
                        ${totalInvested.toLocaleString()} ₽
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 12px; color: var(--text-secondary);">Ожидаемая доходность</div>
                    <div style="font-size: 20px; font-weight: 700; color: var(--success);">
                        ${estimatedYearlyReturn.toLocaleString()} ₽/год
                    </div>
                </div>
            </div>
        </div>
        
        <div id="investments-list">
            ${currentUser.financialData.investments.map(inv => `
                <div class="investment-card">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <div>
                            <strong>${inv.name}</strong>
                            <div style="font-size: 14px; color: var(--text-secondary); margin-top: 5px;">
                                ${inv.amount.toLocaleString()} ₽
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="color: var(--success); font-weight: 600;">
                                +${inv.expectedReturn}%
                            </div>
                            <div style="font-size: 12px; color: var(--text-muted);">в год</div>
                        </div>
                    </div>
                    <div class="investment-progress">
                        <div style="width: ${inv.progress || 0}%; background: var(--success); height: 100%; border-radius: 4px;"></div>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-top: 5px; font-size: 12px; color: var(--text-muted);">
                        <span>Начало: ${inv.startDate}</span>
                        <span>${inv.progress || 0}% завершено</span>
                    </div>
                </div>
            `).join('')}
            
            ${currentUser.financialData.investments.length === 0 ? `
                <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                    <i class="fas fa-chart-line" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                    <p>Нет активных инвестиций</p>
                    <p style="font-size: 14px; margin-top: 10px;">Начните инвестировать для роста капитала</p>
                </div>
            ` : ''}
        </div>
    `;
}

function getSavingsContent() {
    const savings = currentUser.financialData.savings;
    const progress = savings.goal > 0 ? Math.min(Math.round((savings.current / savings.goal) * 100), 100) : 0;
    
    return `
        <div style="margin-bottom: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <div style="font-size: 14px; color: var(--text-secondary);">Текущая сумма в копилке</div>
                <div style="font-size: 48px; font-weight: 700; color: var(--success);">
                    ${savings.current.toLocaleString()} ₽
                </div>
            </div>
            
            ${savings.goal > 0 ? `
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span style="font-size: 14px;">Цель: ${savings.goal.toLocaleString()} ₽</span>
                        <span style="font-size: 14px; font-weight: 600; color: var(--success);">${progress}%</span>
                    </div>
                    <div style="height: 10px; background: var(--gray-light); border-radius: 5px; overflow: hidden;">
                        <div style="height: 100%; background: var(--success); width: ${progress}%;"></div>
                    </div>
                    <div style="text-align: center; margin-top: 10px; font-size: 12px; color: var(--text-muted);">
                        Осталось: ${Math.max(0, savings.goal - savings.current).toLocaleString()} ₽
                    </div>
                </div>
            ` : ''}
            
            <button class="btn btn-primary" onclick="openSavingsModal()" style="width: 100%;">
                <i class="fas fa-piggy-bank"></i> Управление копилкой
            </button>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: var(--gray-lighter); border-radius: 12px;">
            <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 10px;">История операций</div>
            ${savings.history.length > 0 ? 
                savings.history.slice(-5).reverse().map(record => `
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                        <div>
                            <div style="font-weight: 500;">${record.type === 'add' ? 'Пополнение' : 'Снятие'}</div>
                            <div style="font-size: 12px; color: var(--text-muted);">${record.date}</div>
                        </div>
                        <div style="font-weight: 600; color: ${record.type === 'add' ? 'var(--success)' : 'var(--danger)'};">
                            ${record.type === 'add' ? '+' : '-'}${record.amount.toLocaleString()} ₽
                        </div>
                    </div>
                `).join('') : 
                '<div style="text-align: center; padding: 20px; color: var(--text-muted);">Нет операций</div>'
            }
        </div>
    `;
}

function getCapitalContent() {
    calculateCapital();
    const totalIncome = currentUser.financialData.income.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = currentUser.financialData.expenses.reduce((sum, item) => sum + item.amount, 0);
    const balance = totalIncome - totalExpenses;
    
    return `
        <div style="margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 20px;">
                <div style="padding: 15px; background: var(--success-light); border-radius: 12px; text-align: center;">
                    <div style="font-size: 12px; color: var(--text-secondary);">Текущий капитал</div>
                    <div style="font-size: 20px; font-weight: 700; color: var(--success);">
                        ${currentUser.financialData.capital.toLocaleString()} ₽
                    </div>
                </div>
                <div style="padding: 15px; background: var(--gray-lighter); border-radius: 12px; text-align: center;">
                    <div style="font-size: 12px; color: var(--text-secondary);">Баланс</div>
                    <div style="font-size: 20px; font-weight: 700; color: ${balance >= 0 ? 'var(--success)' : 'var(--danger)'};">
                        ${balance.toLocaleString()} ₽
                    </div>
                </div>
            </div>
            
            <div style="padding: 15px; background: var(--primary-light); color: white; border-radius: 12px; text-align: center; margin-bottom: 20px;">
                <div style="font-size: 12px; opacity: 0.9;">Свободные средства</div>
                <div style="font-size: 24px; font-weight: 700;">
                    ${currentUser.financialData.wallet.toLocaleString()} ₽
                </div>
            </div>
            
            <button class="btn btn-primary" onclick="openFinanceModal('capital')" style="width: 100%;">
                <i class="fas fa-piggy-bank"></i> Установить капитал
            </button>
        </div>
    `;
}

function openFinanceModal(type) {
    const modal = document.getElementById('finance-modal');
    const title = document.getElementById('finance-modal-title');
    const content = document.getElementById('finance-modal-content');
    
    let html = '';
    
    switch(type) {
        case 'income':
            title.textContent = 'Добавить доход';
            html = `
                <div class="form-group">
                    <label class="form-label">Сумма (₽)</label>
                    <input type="number" id="finance-amount" class="form-control" placeholder="1000" min="0" step="100">
                </div>
                <div class="form-group">
                    <label class="form-label">Описание</label>
                    <input type="text" id="finance-description" class="form-control" placeholder="Например: Зарплата">
                </div>
                <div class="form-group">
                    <label class="form-label">Категория</label>
                    <select id="finance-category" class="form-control form-select">
                        <option value="работа">Работа</option>
                        <option value="фриланс">Фриланс</option>
                        <option value="инвестиции">Инвестиции</option>
                        <option value="подарок">Подарок</option>
                        <option value="другое">Другое</option>
                    </select>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="btn btn-primary" style="flex: 1;" onclick="saveFinanceRecord('income')">
                        <i class="fas fa-save"></i> Сохранить
                    </button>
                    <button class="btn" style="flex: 1; background: var(--gray-light);" onclick="closeModal('finance-modal')">
                        Отмена
                    </button>
                </div>
            `;
            break;
            
        case 'expense':
            title.textContent = 'Добавить расход';
            html = `
                <div class="form-group">
                    <label class="form-label">Сумма (₽)</label>
                    <input type="number" id="finance-amount" class="form-control" placeholder="1000" min="0" step="100">
                </div>
                <div class="form-group">
                    <label class="form-label">Описание</label>
                    <input type="text" id="finance-description" class="form-control" placeholder="Например: Продукты">
                </div>
                <div class="form-group">
                    <label class="form-label">Категория</label>
                    <select id="finance-category" class="form-control form-select">
                        <option value="еда">Еда</option>
                        <option value="транспорт">Транспорт</option>
                        <option value="жилье">Жилье</option>
                        <option value="развлечения">Развлечения</option>
                        <option value="здоровье">Здоровье</option>
                        <option value="другое">Другое</option>
                    </select>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="btn btn-primary" style="flex: 1;" onclick="saveFinanceRecord('expense')">
                        <i class="fas fa-save"></i> Сохранить
                    </button>
                    <button class="btn" style="flex: 1; background: var(--gray-light);" onclick="closeModal('finance-modal')">
                        Отмена
                    </button>
                </div>
            `;
            break;
            
        case 'capital':
            title.textContent = 'Установить капитал';
            html = `
                <div class="form-group">
                    <label class="form-label">Текущий капитал (₽)</label>
                    <input type="number" id="capital-amount" class="form-control" value="${currentUser.financialData.capital}" min="0" step="1000">
                </div>
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="btn btn-primary" style="flex: 1;" onclick="saveCapital()">
                        <i class="fas fa-save"></i> Сохранить
                    </button>
                    <button class="btn" style="flex: 1; background: var(--gray-light);" onclick="closeModal('finance-modal')">
                        Отмена
                    </button>
                </div>
            `;
            break;
    }
    
    content.innerHTML = html;
    modal.classList.add('active');
}

function openInvestmentModal() {
    const modal = document.getElementById('investment-modal');
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('investment-date').value = today;
    modal.classList.add('active');
}

function saveInvestment() {
    const name = document.getElementById('investment-name').value.trim();
    const amount = parseFloat(document.getElementById('investment-amount').value);
    const expectedReturn = parseFloat(document.getElementById('investment-return').value);
    const startDate = document.getElementById('investment-date').value;
    
    if (!name || !amount || !expectedReturn || !startDate) {
        showNotification('Заполните все поля', 'error');
        return;
    }
    
    const investment = {
        id: Date.now().toString(),
        name: name,
        amount: amount,
        expectedReturn: expectedReturn,
        startDate: startDate,
        progress: 0
    };
    
    currentUser.financialData.investments.push(investment);
    saveUserData();
    closeModal('investment-modal');
    
    if (selectedSphere === 'finance') {
        showSphereSubsection('finance');
    }
    
    updateStats();
    showNotification('Инвестиция добавлена', 'success');
}

function openSavingsModal() {
    const modal = document.getElementById('savings-modal');
    const savings = currentUser.financialData.savings;
    const progress = savings.goal > 0 ? Math.min(Math.round((savings.current / savings.goal) * 100), 100) : 0;
    
    document.getElementById('savings-current').textContent = savings.current.toLocaleString() + ' ₽';
    document.getElementById('savings-goal').value = savings.goal;
    document.getElementById('savings-progress-text').textContent = progress + '%';
    document.getElementById('savings-progress-bar').style.width = progress + '%';
    
    modal.classList.add('active');
}

function updateSavings(action) {
    const change = parseFloat(document.getElementById('savings-change').value);
    const goal = parseFloat(document.getElementById('savings-goal').value) || 0;
    
    if (!change || change <= 0) {
        showNotification('Введите корректную сумму', 'error');
        return;
    }
    
    const savings = currentUser.financialData.savings;
    const today = new Date().toISOString().split('T')[0];
    
    if (action === 'add') {
        if (change > currentUser.financialData.wallet) {
            showNotification('Недостаточно средств на счету', 'error');
            return;
        }
        savings.current += change;
        currentUser.financialData.wallet -= change;
        savings.history.push({
            type: 'add',
            amount: change,
            date: today,
            description: 'Пополнение копилки'
        });
    } else {
        if (change > savings.current) {
            showNotification('Недостаточно средств в копилке', 'error');
            return;
        }
        savings.current -= change;
        currentUser.financialData.wallet += change;
        savings.history.push({
            type: 'withdraw',
            amount: change,
            date: today,
            description: 'Снятие из копилки'
        });
    }
    
    savings.goal = goal;
    
    saveUserData();
    updateStats();
    
    // Обновляем отображение в модалке
    const progress = savings.goal > 0 ? Math.min(Math.round((savings.current / savings.goal) * 100), 100) : 0;
    document.getElementById('savings-current').textContent = savings.current.toLocaleString() + ' ₽';
    document.getElementById('savings-progress-text').textContent = progress + '%';
    document.getElementById('savings-progress-bar').style.width = progress + '%';
    
    if (selectedSphere === 'finance') {
        showSphereSubsection('finance');
    }
    
    showNotification(action === 'add' ? 'Копилка пополнена' : 'Средства сняты', 'success');
}

function calculateCapital() {
    const totalIncome = currentUser.financialData.income.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = currentUser.financialData.expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalInvestments = currentUser.financialData.investments.reduce((sum, inv) => sum + inv.amount, 0);
    
    // Капитал = начальный капитал + доходы - расходы + инвестиции
    currentUser.financialData.capital = currentUser.financialData.capital + totalIncome - totalExpenses;
    currentUser.financialData.wallet = currentUser.financialData.capital - totalInvestments - currentUser.financialData.savings.current;
    
    // Гарантируем, что wallet не отрицательный
    if (currentUser.financialData.wallet < 0) {
        currentUser.financialData.wallet = 0;
    }
}

function saveFinanceRecord(type) {
    const amount = parseFloat(document.getElementById('finance-amount').value);
    const description = document.getElementById('finance-description').value.trim();
    const category = document.getElementById('finance-category').value;
    const today = new Date().toISOString().split('T')[0];
    
    if (!amount || amount <= 0 || !description) {
        showNotification('Заполните все поля правильно', 'error');
        return;
    }
    
    const record = {
        id: Date.now().toString(),
        amount: amount,
        description: description,
        date: today,
        category: category
    };
    
    if (type === 'income') {
        currentUser.financialData.income.push(record);
        currentUser.financialData.wallet += amount;
    } else {
        currentUser.financialData.expenses.push(record);
        currentUser.financialData.wallet -= amount;
    }
    
    calculateCapital();
    saveUserData();
    closeModal('finance-modal');
    
    if (selectedSphere === 'finance') {
        showSphereSubsection('finance');
    }
    
    updateStats();
    checkTreeQuests();
    showNotification(type === 'income' ? 'Доход добавлен' : 'Расход добавлен', 'success');
}

function saveCapital() {
    const amount = parseFloat(document.getElementById('capital-amount').value);
    
    if (!amount || amount < 0) {
        showNotification('Введите корректную сумму', 'error');
        return;
    }
    
    currentUser.financialData.capital = amount;
    calculateCapital();
    saveUserData();
    closeModal('finance-modal');
    
    if (selectedSphere === 'finance') {
        showSphereSubsection('finance');
    }
    
    updateStats();
    showNotification('Капитал обновлен', 'success');
}

function updateStats() {
    const totalTasks = currentUser.tasks.length;
    const completedTasks = currentUser.tasks.filter(task => task.completed).length;
    
    const totalIncome = currentUser.financialData.income.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = currentUser.financialData.expenses.reduce((sum, item) => sum + item.amount, 0);
    const balance = totalIncome - totalExpenses;
    
    calculateCapital();
    
    document.getElementById('total-tasks').textContent = totalTasks;
    document.getElementById('completed-tasks').textContent = completedTasks;
    document.getElementById('total-income').textContent = totalIncome.toLocaleString() + ' ₽';
    document.getElementById('total-expenses').textContent = totalExpenses.toLocaleString() + ' ₽';
    document.getElementById('current-capital').textContent = currentUser.financialData.capital.toLocaleString() + ' ₽';
    document.getElementById('balance').textContent = balance.toLocaleString() + ' ₽';
    
    updateCharts();
}

function updateCharts() {
    updateActivityChart();
    updateExpensesChart();
}

function updateActivityChart() {
    const ctx = document.getElementById('activity-chart');
    if (!ctx) return;
    
    if (activityChart) {
        activityChart.destroy();
    }
    
    const labels = [];
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayName = date.toLocaleDateString('ru-RU', { weekday: 'short' });
        labels.push(dayName.charAt(0).toUpperCase() + dayName.slice(1));
        
        const tasksForDay = currentUser.tasks.filter(task => task.date === dateStr && task.completed);
        data.push(tasksForDay.length);
    }
    
    activityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Выполненные задачи',
                data: data,
                backgroundColor: '#4361ee',
                borderColor: '#3a0ca3',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function updateExpensesChart() {
    const ctx = document.getElementById('expenses-chart');
    if (!ctx) return;
    
    if (expensesChart) {
        expensesChart.destroy();
    }
    
    // Группируем расходы по категориям
    const categories = {};
    currentUser.financialData.expenses.forEach(expense => {
        if (!categories[expense.category]) {
            categories[expense.category] = 0;
        }
        categories[expense.category] += expense.amount;
    });
    
    const labels = Object.keys(categories);
    const data = Object.values(categories);
    const backgroundColors = [
        '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
        '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'
    ];
    
    expensesChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors.slice(0, labels.length),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function exportData() {
    const dataStr = JSON.stringify(currentUser, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'life-contour-data.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    showNotification('Данные экспортированы', 'success');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                currentUser = data;
                saveUserData();
                showNotification('Данные импортированы', 'success');
                
                loadTodayTasks();
                updateDayProgress();
                updateStats();
                
                if (calendar) {
                    calendar.removeAllEvents();
                    calendar.addEventSource(generateCalendarEvents());
                    calendar.render();
                }
                
                if (selectedSphere) {
                    showSphereSubsection(selectedSphere);
                }
                
                drawTree();
                updateQuestsDisplay();
                updateHabitsTracker();
                updateRatingDisplay();
            } catch (error) {
                showNotification('Ошибка при импорте данных', 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Функции для дерева развития
function drawTree() {
    const container = document.getElementById('tree-svg-container');
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("viewBox", "0 0 400 300");
    
    // Отрисовка ствола
    const trunk = document.createElementNS(svgNS, "path");
    trunk.setAttribute("d", "M200,280 L200,180 L210,180 L210,280 Z");
    trunk.setAttribute("fill", "#8B4513");
    svg.appendChild(trunk);
    
    // Отрисовка ветвей для каждой сферы
    spheres.forEach((sphere, index) => {
        const angle = (index * 45 - 90) * Math.PI / 180;
        const x2 = 200 + Math.cos(angle) * 100;
        const y2 = 180 + Math.sin(angle) * 100;
        
        // Ветвь
        const branch = document.createElementNS(svgNS, "line");
        branch.setAttribute("x1", "200");
        branch.setAttribute("y1", "180");
        branch.setAttribute("x2", x2);
        branch.setAttribute("y2", y2);
        branch.setAttribute("stroke", sphere.color);
        branch.setAttribute("stroke-width", "6");
        branch.setAttribute("stroke-linecap", "round");
        svg.appendChild(branch);
        
        // Узлы на ветви (3 уровня)
        for (let i = 1; i <= 3; i++) {
            const nodeId = `${sphere.id}_${i}`;
            const isUnlocked = currentUser.treeProgress.unlockedNodes.includes(nodeId);
            const nodeX = 200 + Math.cos(angle) * (100 * i / 3);
            const nodeY = 180 + Math.sin(angle) * (100 * i / 3);
            
            const node = document.createElementNS(svgNS, "circle");
            node.setAttribute("cx", nodeX);
            node.setAttribute("cy", nodeY);
            node.setAttribute("r", "12");
            node.setAttribute("fill", isUnlocked ? sphere.color : "#CCCCCC");
            node.setAttribute("class", `tree-node ${isUnlocked ? 'node-unlocked' : 'node-locked'}`);
            node.setAttribute("data-node", nodeId);
            
            if (isUnlocked) {
                node.addEventListener('click', () => showNodeInfo(nodeId));
            }
            
            svg.appendChild(node);
            
            // Текст с номером уровня
            const text = document.createElementNS(svgNS, "text");
            text.setAttribute("x", nodeX);
            text.setAttribute("y", nodeY + 4);
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("fill", "white");
            text.setAttribute("font-size", "10");
            text.setAttribute("font-weight", "bold");
            text.textContent = i;
            svg.appendChild(text);
        }
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
    
    // Обновление уровня
    document.getElementById('current-level').textContent = currentUser.treeProgress.level;
    document.getElementById('current-level-modal').textContent = currentUser.treeProgress.level;
}

function showNodeInfo(nodeId) {
    const [sphereId, level] = nodeId.split('_');
    const sphere = spheres.find(s => s.id === sphereId);
    
    showNotification(`Узел ${sphere.name} (Уровень ${level}) разблокирован!`, 'success');
}

function updateQuestsDisplay() {
    const container = document.getElementById('current-quests');
    
    let html = '';
    currentUser.treeProgress.quests.forEach(quest => {
        const progressPercent = (quest.completed / quest.required) * 100;
        let description = '';
        
        switch(quest.type) {
            case 'task_count':
                description = quest.sphere === 'all' 
                    ? `Выполнить ${quest.required} задач` 
                    : `Выполнить ${quest.required} задач в сфере ${spheres.find(s => s.id === quest.sphere)?.name || quest.sphere}`;
                break;
            case 'income_count':
                description = `Добавить ${quest.required} доходов`;
                break;
            case 'habit_streak':
                const habit = currentUser.treeProgress.habits.find(h => h.id === quest.habitId);
                description = `Держать привычку "${habit?.name || quest.habitId}" ${quest.required} дней подряд`;
                break;
        }
        
        html += `
            <div class="quest-item">
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 5px;">${description}</div>
                    <div class="quest-progress">
                        <div class="quest-progress-fill" style="width: ${progressPercent}%;"></div>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted); margin-top: 5px;">
                        ${quest.completed} из ${quest.required} (${Math.round(progressPercent)}%)
                    </div>
                </div>
                <div style="margin-left: 15px;">
                    ${quest.completed >= quest.required ? 
                        '<i class="fas fa-check-circle" style="color: var(--success); font-size: 24px;"></i>' : 
                        '<i class="fas fa-clock" style="color: var(--warning); font-size: 24px;"></i>'}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div style="text-align: center; padding: 20px; color: var(--text-muted);">Нет активных заданий</div>';
}

function checkTreeQuests() {
    let updated = false;
    
    currentUser.treeProgress.quests.forEach(quest => {
        let completed = 0;
        
        switch(quest.type) {
            case 'task_count':
                if (quest.sphere === 'all') {
                    completed = currentUser.tasks.filter(t => t.completed).length;
                } else {
                    completed = currentUser.tasks.filter(t => t.sphere === quest.sphere && t.completed).length;
                }
                break;
                
            case 'income_count':
                completed = currentUser.financialData.income.length;
                break;
                
            case 'habit_streak':
                const habit = currentUser.treeProgress.habits.find(h => h.id === quest.habitId);
                if (habit) {
                    completed = habit.streak;
                }
                break;
        }
        
        if (quest.completed !== Math.min(completed, quest.required)) {
            quest.completed = Math.min(completed, quest.required);
            updated = true;
            
            // Разблокировка узла при выполнении задания
            if (quest.completed >= quest.required && quest.rewardNode) {
                unlockNode(quest.rewardNode);
            }
        }
    });
    
    if (updated) {
        saveUserData();
        updateQuestsDisplay();
        drawTree();
    }
}

function unlockNode(nodeId) {
    if (!currentUser.treeProgress.unlockedNodes.includes(nodeId)) {
        currentUser.treeProgress.unlockedNodes.push(nodeId);
        
        // Повышение уровня при разблокировке определенного количества узлов
        const unlockedCount = currentUser.treeProgress.unlockedNodes.length;
        currentUser.treeProgress.level = Math.floor(unlockedCount / 3) + 1;
        
        saveUserData();
        drawTree();
        updateQuestsDisplay();
        
        showNotification(`Узел разблокирован! Новый уровень: ${currentUser.treeProgress.level}`, 'success');
    }
}

function updateHabitsTracker() {
    const container = document.getElementById('habits-container');
    const today = new Date().toISOString().split('T')[0];
    
    let html = '';
    currentUser.treeProgress.habits.forEach(habit => {
        const isTodayChecked = habit.history.includes(today);
        
        // Обновляем серию
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (!isTodayChecked && habit.history.includes(yesterdayStr)) {
            // Сбрасываем серию, если вчера была отметка, а сегодня нет
            habit.streak = 0;
        }
        
        html += `
            <div class="habit-item">
                <div>
                    <strong>${habit.name}</strong>
                    <div style="font-size: 12px; color: var(--text-secondary);">
                        Серия: ${habit.streak} дней
                    </div>
                </div>
                <div class="habit-checkboxes">
                    ${Array.from({length: 7}, (_, i) => {
                        const date = new Date();
                        date.setDate(date.getDate() - (6 - i));
                        const dateStr = date.toISOString().split('T')[0];
                        const isChecked = habit.history.includes(dateStr);
                        return `<div class="habit-checkbox ${isChecked ? 'checked' : ''}">
                            ${date.getDate()}
                        </div>`;
                    }).join('')}
                    <div class="habit-checkbox ${isTodayChecked ? 'checked' : ''}" 
                         onclick="toggleHabit('${habit.id}')" style="font-size: 14px;">
                        ✓
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function toggleHabit(habitId) {
    const habit = currentUser.treeProgress.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    const today = new Date().toISOString().split('T')[0];
    const index = habit.history.indexOf(today);
    
    if (index === -1) {
        // Отмечаем привычку
        habit.history.push(today);
        habit.streak++;
        showNotification('Привычка отмечена на сегодня!', 'success');
    } else {
        // Снимаем отметку
        habit.history.splice(index, 1);
        habit.streak = Math.max(0, habit.streak - 1);
        showNotification('Отметка снята', 'warning');
    }
    
    // Ограничиваем историю 30 днями
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    habit.history = habit.history.filter(dateStr => new Date(dateStr) >= thirtyDaysAgo);
    
    saveUserData();
    updateHabitsTracker();
    checkTreeQuests();
}

// Функции для рейтинга
function initRating() {
    if (currentUser.rating && currentUser.rating.rated) {
        updateRatingDisplay();
    }
}

function rateApp(stars) {
    currentUser.rating.stars = stars;
    currentUser.rating.rated = true;
    saveUserData();
    updateRatingDisplay();
    showNotification('Спасибо за оценку!', 'success');
}

function updateRatingDisplay() {
    const stars = document.querySelectorAll('.rating-star');
    const ratingText = document.getElementById('rating-text');
    
    stars.forEach((star, index) => {
        star.classList.toggle('active', index < currentUser.rating.stars);
    });
    
    if (currentUser.rating.rated) {
        ratingText.textContent = `Вы оценили на ${currentUser.rating.stars} звезд`;
        ratingText.style.color = 'var(--success)';
    }
}

function openRatingModal() {
    const modal = document.getElementById('rating-modal');
    
    // Генерируем fake-рейтинг (45 из 100)
    const userRank = 45;
    const totalUsers = 100;
    document.getElementById('user-rank').textContent = `${userRank} из ${totalUsers}`;
    
    modal.classList.add('active');
}

// Функции для системы подписки
function checkTaskLimit() {
    if (currentUser.createdTasksCount >= 20 && !currentUser.subscriptionShown) {
        currentUser.subscriptionShown = true;
        localStorage.setItem('subscriptionShown', 'true');
        saveUserData();
        
        // Показываем модалку с задержкой
        setTimeout(() => {
            document.getElementById('subscription-modal').classList.add('active');
        }, 1500);
    }
}

// Вспомогательные функции
function getSphereColor(sphereId) {
    const sphere = spheres.find(s => s.id === sphereId);
    return sphere ? sphere.color : '#4361ee';
}

function editFinanceRecord(type, recordId) {
    // Реализация редактирования финансовой записи
    showNotification('Редактирование в разработке', 'warning');
}

// Дебаунс для оптимизации
let saveTimeout;
function saveUserData() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        localStorage.setItem('lifeContourData', JSON.stringify(currentUser));
    }, 500);
}