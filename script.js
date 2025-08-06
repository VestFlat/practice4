// Инициализация данных
let currentUser = null;
let surveys = [];
let responses = [];
let editingSurveyId = null;

// DOM элементы
let authScreen, userApp, adminApp;
let loginBtn, registerBtn, logoutBtn, adminLogoutBtn;
let submitSurveyBtn, cancelSurveyBtn, backToSurveysBtn;
let saveSurveyBtn, addQuestionBtn, cancelCreateBtn;
let resetDataBtn, adminResetDataBtn;
let resultsSurveySelect;

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    // Получаем все элементы
    authScreen = document.getElementById('auth-screen');
    userApp = document.getElementById('user-app');
    adminApp = document.getElementById('admin-app');
    
    loginBtn = document.getElementById('login-btn');
    registerBtn = document.getElementById('register-btn');
    logoutBtn = document.getElementById('logout-btn');
    adminLogoutBtn = document.getElementById('admin-logout-btn');
    
    submitSurveyBtn = document.getElementById('submit-survey');
    cancelSurveyBtn = document.getElementById('cancel-survey');
    backToSurveysBtn = document.getElementById('back-to-surveys');
    
    saveSurveyBtn = document.getElementById('save-survey-btn');
    addQuestionBtn = document.getElementById('add-question-btn');
    cancelCreateBtn = document.getElementById('cancel-create-btn');
    
    resetDataBtn = document.getElementById('reset-data-btn');
    adminResetDataBtn = document.getElementById('admin-reset-data-btn');
    resultsSurveySelect = document.getElementById('results-survey-select');
    
    // Инициализация хранилища
    initStorage();
    
    // Проверка сессии
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        if (currentUser.role === 'admin') {
            showAdminApp();
            loadAdminData();
        } else {
            showUserApp();
            loadUserData();
        }
    }

    // Обработчики событий
    setupAuthEventListeners();
    setupUserEventListeners();
    setupAdminEventListeners();
});

// Инициализация хранилища
function initStorage() {
    // Проверка и инициализация пользователей
    if (!localStorage.getItem('users')) {
        const defaultUsers = [
            { 
                id: 1, 
                username: 'admin', 
                password: 'admin123', 
                role: 'admin' 
            },
            { 
                id: 2, 
                username: 'user', 
                password: 'user123', 
                role: 'user' 
            }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }
    
    // Проверка и инициализация анкет
    if (!localStorage.getItem('surveys')) {
        const defaultSurveys = [
            {
                id: 1,
                title: 'Анкета для новичков',
                description: 'Основная информация о пользователе',
                questions: [
                    {
                        text: 'Как вас зовут?',
                        type: 'text'
                    },
                    {
                        text: 'Ваш возраст',
                        type: 'radio',
                        options: ['До 18', '18-25', '26-35', '36-45', 'Старше 45']
                    },
                    {
                        text: 'Какие у вас хобби?',
                        type: 'checkbox',
                        options: ['Спорт', 'Книги', 'Музыка', 'Путешествия', 'Кино']
                    },
                    {
                        text: 'Ваша профессия',
                        type: 'select',
                        options: ['Студент', 'Программист', 'Дизайнер', 'Менеджер', 'Другое']
                    }
                ]
            }
        ];
        localStorage.setItem('surveys', JSON.stringify(defaultSurveys));
    }
}

// Настройка обработчиков событий аутентификации
function setupAuthEventListeners() {
    const authTabs = document.querySelectorAll('.auth-toggle-link');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const roleOptions = document.querySelectorAll('.role-option');
    const roleInput = document.getElementById('role');
    const regRoleInput = document.getElementById('reg-role');
    
    // Переключение вкладок аутентификации
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            if (tab.dataset.tab === 'login') {
                loginForm.classList.remove('hidden');
                registerForm.classList.add('hidden');
            } else {
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
            }
        });
    });
    
    // Выбор роли при входе
    roleOptions.forEach(option => {
        option.addEventListener('click', function() {
            const parentForm = this.closest('.auth-container');
            const roleInput = parentForm.querySelector('input[type="hidden"]');
            
            parentForm.querySelectorAll('.role-option').forEach(opt => {
                opt.classList.remove('selected');
            });
            
            this.classList.add('selected');
            roleInput.value = this.dataset.role;
        });
    });
    
    // Обработчики входа и регистрации
    if (loginBtn) loginBtn.addEventListener('click', handleLogin);
    if (registerBtn) registerBtn.addEventListener('click', handleRegister);
}

// Настройка обработчиков событий для пользователей
function setupUserEventListeners() {
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (submitSurveyBtn) submitSurveyBtn.addEventListener('click', submitSurvey);
    if (cancelSurveyBtn) cancelSurveyBtn.addEventListener('click', () => {
        document.getElementById('survey-details').classList.add('hidden');
        document.getElementById('survey-list-section').classList.remove('hidden');
    });
    if (backToSurveysBtn) backToSurveysBtn.addEventListener('click', () => {
        document.getElementById('my-responses').classList.add('hidden');
        document.getElementById('survey-list-section').classList.remove('hidden');
    });
    if (resetDataBtn) resetDataBtn.addEventListener('click', resetAllData);
}

// Настройка обработчиков событий для администраторов
function setupAdminEventListeners() {
    const tabs = document.querySelectorAll('.tab');
    
    // Переключение вкладок админ-панели
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.add('hidden');
            });
            
            const tabId = tab.dataset.tab;
            document.getElementById(`tab-${tabId}`).classList.remove('hidden');
            
            // Загрузка данных при переключении на вкладку результатов
            if (tabId === 'results') {
                loadSurveyResults();
            }
        });
    });
    
    if (adminLogoutBtn) adminLogoutBtn.addEventListener('click', handleLogout);
    if (addQuestionBtn) addQuestionBtn.addEventListener('click', addQuestionField);
    if (saveSurveyBtn) saveSurveyBtn.addEventListener('click', saveSurvey);
    if (cancelCreateBtn) cancelCreateBtn.addEventListener('click', () => {
        document.querySelector('.tab[data-tab="surveys"]').click();
    });
    if (resultsSurveySelect) resultsSurveySelect.addEventListener('change', () => {
        showSurveyResults(parseInt(resultsSurveySelect.value));
    });
    if (adminResetDataBtn) adminResetDataBtn.addEventListener('click', resetAllData);
}

// Функции аутентификации
function handleLogin() {
    const username = document.getElementById('login').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    if (!username || !password) {
        showError('auth-error', 'Заполните все поля');
        return;
    }
    
    const users = getUsers();
    const user = users.find(u => 
        u.username === username && 
        u.password === password &&
        u.role === role
    );
    
    if (user) {
        currentUser = { 
            id: user.id,
            username: user.username,
            role: user.role 
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        if (user.role === 'admin') {
            showAdminApp();
            loadAdminData();
        } else {
            showUserApp();
            loadUserData();
        }
    } else {
        showError('auth-error', 'Неверные данные');
    }
}

function handleRegister() {
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    const role = document.getElementById('reg-role').value;
    
    if (!username || !password || !confirm) {
        showError('reg-error', 'Заполните все поля');
        return;
    }
    
    if (password.length < 6) {
        showError('reg-error', 'Пароль должен быть не менее 6 символов');
        return;
    }
    
    if (password !== confirm) {
        showError('reg-error', 'Пароли не совпадают');
        return;
    }
    
    const users = getUsers();
    if (users.some(u => u.username === username)) {
        showError('reg-error', 'Пользователь с таким логином уже существует');
        return;
    }
    
    const newUserId = users.length > 0 ? 
        Math.max(...users.map(u => u.id)) + 1 : 1;
    
    const newUser = {
        id: newUserId,
        username,
        password,
        role
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Автоматический вход после регистрации
    currentUser = { 
        id: newUser.id,
        username: newUser.username,
        role: newUser.role 
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Очистка формы
    document.getElementById('reg-username').value = '';
    document.getElementById('reg-password').value = '';
    document.getElementById('reg-confirm').value = '';
    
    if (newUser.role === 'admin') {
        showAdminApp();
        loadAdminData();
    } else {
        showUserApp();
        loadUserData();
    }
    
    alert('Регистрация успешна! Добро пожаловать в систему.');
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showAuth();
}

// Вспомогательные функции
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.remove('hidden');
        
        // Скрыть ошибку через 5 секунд
        setTimeout(() => {
            element.classList.add('hidden');
        }, 5000);
    }
}

function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

function getSurveys() {
    return JSON.parse(localStorage.getItem('surveys')) || [];
}

function getResponses() {
    return JSON.parse(localStorage.getItem('responses')) || [];
}

function saveSurveys(surveys) {
    localStorage.setItem('surveys', JSON.stringify(surveys));
}

function saveResponses(responses) {
    localStorage.setItem('responses', JSON.stringify(responses));
}

// Отображение экранов
function showAuth() {
    authScreen.classList.add('active');
    authScreen.classList.remove('hidden');
    userApp.classList.add('hidden');
    adminApp.classList.add('hidden');
}

function showUserApp() {
    authScreen.classList.add('hidden');
    userApp.classList.remove('hidden');
    adminApp.classList.add('hidden');
    
    document.getElementById('user-greeting').textContent = currentUser.username;
    loadAvailableSurveys();
}

function showAdminApp() {
    authScreen.classList.add('hidden');
    userApp.classList.add('hidden');
    adminApp.classList.remove('hidden');
    
    document.getElementById('admin-greeting').textContent = currentUser.username;
    loadSurveyList();
}

// Работа с анкетами (пользователь)
function loadAvailableSurveys() {
    surveys = getSurveys();
    const surveyList = document.getElementById('survey-list');
    surveyList.innerHTML = '';
    
    if (surveys.length === 0) {
        surveyList.innerHTML = '<p>Нет доступных анкет</p>';
        return;
    }
    
    surveys.forEach(survey => {
        const surveyCard = document.createElement('div');
        surveyCard.className = 'survey-card';
        surveyCard.dataset.id = survey.id;
        surveyCard.innerHTML = `
            <h3>${survey.title}</h3>
            <p>${survey.description || 'Без описания'}</p>
        `;
        
        surveyCard.addEventListener('click', () => {
            showSurveyDetails(survey.id);
        });
        
        surveyList.appendChild(surveyCard);
    });
}

function showSurveyDetails(surveyId) {
    const survey = surveys.find(s => s.id === surveyId);
    
    if (!survey) return;
    
    document.getElementById('survey-title').textContent = survey.title;
    document.getElementById('survey-description').textContent = 
        survey.description || 'Без описания';
    
    // Проверяем, проходил ли пользователь эту анкету
    const allResponses = getResponses();
    const hasResponded = allResponses.some(r => 
        r.userId === currentUser.id && r.surveyId === surveyId
    );
    
    if (hasResponded) {
        showUserResponses(surveyId);
        return;
    }
    
    // Отображаем форму анкеты
    const questionsContainer = document.getElementById('survey-questions');
    questionsContainer.innerHTML = '';
    
    survey.questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-item';
        questionDiv.innerHTML = `<label>${question.text}</label>`;
        
        switch (question.type) {
            case 'text':
                questionDiv.innerHTML += `
                    <input type="text" class="answer-input" 
                        data-question="${index}">
                `;
                break;
                
            case 'radio':
                question.options.forEach((option, optIndex) => {
                    questionDiv.innerHTML += `
                        <div class="option-item">
                            <input type="radio" name="q${index}" 
                                value="${option}" data-question="${index}">
                            <span>${option}</span>
                        </div>
                    `;
                });
                break;
                
            case 'checkbox':
                question.options.forEach((option, optIndex) => {
                    questionDiv.innerHTML += `
                        <div class="option-item">
                            <input type="checkbox" 
                                value="${option}" data-question="${index}">
                            <span>${option}</span>
                        </div>
                    `;
                });
                break;
                
            case 'select':
                let optionsHtml = '<select class="answer-input" data-question="' + index + '">';
                optionsHtml += '<option value="">Выберите вариант</option>';
                question.options.forEach(option => {
                    optionsHtml += `<option value="${option}">${option}</option>`;
                });
                optionsHtml += '</select>';
                questionDiv.innerHTML += optionsHtml;
                break;
        }
        
        questionsContainer.appendChild(questionDiv);
    });
    
    document.getElementById('survey-details').classList.remove('hidden');
    document.getElementById('survey-list-section').classList.add('hidden');
}

function submitSurvey() {
    const surveyId = parseInt(document.querySelector('#survey-details .survey-card')?.dataset.id);
    if (!surveyId) return;
    
    const answers = {};
    const answerInputs = document.querySelectorAll('.answer-input, [type="radio"]:checked, [type="checkbox"]:checked');
    
    answerInputs.forEach(input => {
        const questionIndex = input.dataset.question;
        let value = input.value;
        
        if (input.type === 'checkbox') {
            if (!answers[questionIndex]) {
                answers[questionIndex] = [];
            }
            answers[questionIndex].push(value);
        } else {
            answers[questionIndex] = value;
        }
    });
    
    // Проверка заполнения всех обязательных полей
    const survey = surveys.find(s => s.id === surveyId);
    let allAnswered = true;
    
    for (let i = 0; i < survey.questions.length; i++) {
        if (answers[i] === undefined || answers[i] === '') {
            allAnswered = false;
            break;
        }
    }
    
    if (!allAnswered) {
        alert('Пожалуйста, ответьте на все вопросы');
        return;
    }
    
    // Сохранение ответов
    const allResponses = getResponses();
    const response = {
        id: Date.now(),
        userId: currentUser.id,
        surveyId: surveyId,
        answers: answers,
        timestamp: new Date().toISOString()
    };
    
    allResponses.push(response);
    saveResponses(allResponses);
    
    alert('Спасибо за прохождение анкеты!');
    
    // Показываем результаты
    showUserResponses(surveyId);
}

function showUserResponses(surveyId) {
    const survey = surveys.find(s => s.id === surveyId);
    if (!survey) return;
    
    const allResponses = getResponses();
    const response = allResponses.find(r => 
        r.userId === currentUser.id && r.surveyId === surveyId
    );
    
    if (!response) return;
    
    document.getElementById('survey-title').textContent = survey.title + ' (Ваши ответы)';
    document.getElementById('survey-description').textContent = 
        survey.description || 'Без описания';
    
    const questionsContainer = document.getElementById('survey-questions');
    questionsContainer.innerHTML = '';
    
    survey.questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'results-item';
        
        let answerText = 'Не указано';
        if (response.answers[index] !== undefined) {
            if (Array.isArray(response.answers[index])) {
                answerText = response.answers[index].join(', ');
            } else {
                answerText = response.answers[index];
            }
        }
        
        questionDiv.innerHTML = `
            <div class="results-question">${question.text}</div>
            <div>Ваш ответ: <strong>${answerText}</strong></div>
        `;
        
        questionsContainer.appendChild(questionDiv);
    });
    
    document.getElementById('survey-details').classList.remove('hidden');
    document.getElementById('survey-list-section').classList.add('hidden');
    document.getElementById('submit-survey').style.display = 'none';
}

// Работа с анкетами (администратор)
function loadSurveyList() {
    surveys = getSurveys();
    const surveyList = document.getElementById('admin-survey-list');
    surveyList.innerHTML = '';
    
    if (surveys.length === 0) {
        surveyList.innerHTML = '<p>Нет созданных анкет</p>';
        return;
    }
    
    surveys.forEach(survey => {
        const surveyCard = document.createElement('div');
        surveyCard.className = 'survey-card';
        surveyCard.innerHTML = `
            <h3>${survey.title}</h3>
            <p>${survey.description || 'Без описания'}</p>
            <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                <button class="btn edit-survey" data-id="${survey.id}">Редактировать</button>
                <button class="btn btn-danger delete-survey" data-id="${survey.id}">Удалить</button>
            </div>
        `;
        surveyList.appendChild(surveyCard);
    });
    
    // Добавляем обработчики для кнопок
    document.querySelectorAll('.edit-survey').forEach(btn => {
        btn.addEventListener('click', () => {
            editSurvey(parseInt(btn.dataset.id));
        });
    });
    
    document.querySelectorAll('.delete-survey').forEach(btn => {
        btn.addEventListener('click', () => {
            deleteSurvey(parseInt(btn.dataset.id));
        });
    });
}

function addQuestionField() {
    const questionsContainer = document.getElementById('questions-container');
    const questionIndex = questionsContainer.children.length;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.dataset.index = questionIndex;
    questionDiv.innerHTML = `
        <span class="remove-question">×</span>
        <div class="form-group">
            <label>Текст вопроса</label>
            <input type="text" class="question-text" placeholder="Введите вопрос">
        </div>
        <div class="form-group">
            <label>Тип вопроса</label>
            <select class="question-type">
                <option value="text">Текстовый</option>
                <option value="radio">Выбор одного варианта</option>
                <option value="checkbox">Выбор нескольких вариантов</option>
                <option value="select">Выпадающий список</option>
            </select>
        </div>
        <div class="options-container hidden">
            <label>Варианты ответов (по одному на строку)</label>
            <textarea class="options-input" rows="3" placeholder="Введите варианты..."></textarea>
        </div>
    `;
    
    questionsContainer.appendChild(questionDiv);
    
    // Обработчик для удаления вопроса
    questionDiv.querySelector('.remove-question').addEventListener('click', () => {
        questionDiv.remove();
    });
    
    // Обработчик изменения типа вопроса
    questionDiv.querySelector('.question-type').addEventListener('change', function() {
        const optionsContainer = this.closest('.question-item').querySelector('.options-container');
        if (this.value === 'text') {
            optionsContainer.classList.add('hidden');
        } else {
            optionsContainer.classList.remove('hidden');
        }
    });
}

function saveSurvey() {
    const title = document.getElementById('survey-title-input').value;
    const description = document.getElementById('survey-desc-input').value;
    
    if (!title) {
        alert('Введите название анкеты');
        return;
    }
    
    const questions = [];
    const questionItems = document.querySelectorAll('#questions-container .question-item');
    
    questionItems.forEach(item => {
        const text = item.querySelector('.question-text').value;
        const type = item.querySelector('.question-type').value;
        
        if (!text) return;
        
        const question = { text, type };
        
        if (type !== 'text') {
            const optionsText = item.querySelector('.options-input').value;
            question.options = optionsText
                .split('\n')
                .map(opt => opt.trim())
                .filter(opt => opt);
        }
        
        questions.push(question);
    });
    
    if (questions.length === 0) {
        alert('Добавьте хотя бы один вопрос');
        return;
    }
    
    const surveys = getSurveys();
    let survey;
    
    if (editingSurveyId) {
        // Редактирование существующей анкеты
        survey = surveys.find(s => s.id === editingSurveyId);
        if (survey) {
            survey.title = title;
            survey.description = description;
            survey.questions = questions;
        }
    } else {
        // Создание новой анкеты
        survey = {
            id: Date.now(),
            title,
            description,
            questions
        };
        surveys.push(survey);
    }
    
    saveSurveys(surveys);
    alert('Анкета сохранена!');
    
    // Возврат к списку анкет
    document.querySelector('.tab[data-tab="surveys"]').click();
    loadSurveyList();
    editingSurveyId = null;
}

function editSurvey(surveyId) {
    editingSurveyId = surveyId;
    const surveys = getSurveys();
    const survey = surveys.find(s => s.id === surveyId);
    
    if (!survey) return;
    
    // Заполняем форму
    document.getElementById('create-survey-title').textContent = 'Редактирование анкеты';
    document.getElementById('survey-title-input').value = survey.title;
    document.getElementById('survey-desc-input').value = survey.description || '';
    
    // Очищаем вопросы
    document.getElementById('questions-container').innerHTML = '';
    
    // Добавляем вопросы
    survey.questions.forEach(question => {
        addQuestionField();
        const lastQuestion = document.querySelectorAll('#questions-container .question-item').item(-1);
        
        lastQuestion.querySelector('.question-text').value = question.text;
        lastQuestion.querySelector('.question-type').value = question.type;
        
        if (question.type !== 'text' && question.options) {
            lastQuestion.querySelector('.options-input').value = question.options.join('\n');
            lastQuestion.querySelector('.options-container').classList.remove('hidden');
        }
    });
    
    // Переключаемся на вкладку создания
    document.querySelector('.tab[data-tab="create"]').click();
}

function deleteSurvey(surveyId) {
    if (!confirm('Вы действительно хотите удалить эту анкету?')) {
        return;
    }
    
    let surveys = getSurveys();
    surveys = surveys.filter(s => s.id !== surveyId);
    saveSurveys(surveys);
    
    // Удаляем связанные ответы
    let responses = getResponses();
    responses = responses.filter(r => r.surveyId !== surveyId);
    saveResponses(responses);
    
    loadSurveyList();
}

// Работа с результатами (администратор)
function loadSurveyResults() {
    surveys = getSurveys();
    const select = document.getElementById('results-survey-select');
    select.innerHTML = '';
    
    if (surveys.length === 0) {
        document.getElementById('survey-results').innerHTML = 
            '<p>Нет доступных анкет для просмотра результатов</p>';
        return;
    }
    
    surveys.forEach(survey => {
        const option = document.createElement('option');
        option.value = survey.id;
        option.textContent = survey.title;
        select.appendChild(option);
    });
    
    // Загружаем результаты для первой анкеты
    if (surveys.length > 0) {
        showSurveyResults(surveys[0].id);
    }
}

function showSurveyResults(surveyId) {
    const survey = surveys.find(s => s.id === surveyId);
    if (!survey) return;
    
    const responses = getResponses();
    const surveyResponses = responses.filter(r => r.surveyId === surveyId);
    
    let resultsHTML = `
        <h3>${survey.title}</h3>
        <p>Всего ответов: ${surveyResponses.length}</p>
    `;
    
    // Генерация детальных результатов
    survey.questions.forEach((question, qIndex) => {
        const questionResponses = surveyResponses.map(r => r.answers[qIndex]);
        const validResponses = questionResponses.filter(r => r !== undefined && r !== '');
        
        resultsHTML += `
            <div class="results-item">
                <div class="results-question">${question.text}</div>
                <div>Ответили: ${validResponses.length} из ${surveyResponses.length}</div>
        `;
        
        if (question.type === 'text') {
            // Для текстовых вопросов показываем примеры ответов
            const sampleAnswers = validResponses.slice(0, 5);
            
            if (sampleAnswers.length > 0) {
                resultsHTML += '<h4>Примеры ответов:</h4><ul>';
                sampleAnswers.forEach(answer => {
                    resultsHTML += `<li>${Array.isArray(answer) ? answer.join(', ') : answer}</li>`;
                });
                resultsHTML += '</ul>';
            } else {
                resultsHTML += '<p>Нет текстовых ответов</p>';
            }
        } else {
            // Для вопросов с вариантами создаем статистику
            const optionCounts = {};
            let totalResponses = 0;
            
            validResponses.forEach(response => {
                if (Array.isArray(response)) {
                    response.forEach(opt => {
                        optionCounts[opt] = (optionCounts[opt] || 0) + 1;
                        totalResponses++;
                    });
                } else {
                    optionCounts[response] = (optionCounts[response] || 0) + 1;
                    totalResponses++;
                }
            });
            
            // Создаем график
            const chartId = `chart-${qIndex}`;
            resultsHTML += `<div class="chart-container"><canvas id="${chartId}"></canvas></div>`;
            
            // Подготовка данных для графика
            const labels = Object.keys(optionCounts);
            const data = labels.map(label => optionCounts[label]);
            
            resultsHTML += '</div>';
            
            // Отложенный рендеринг графика
            setTimeout(() => {
                renderChart(chartId, labels, data, totalResponses);
            }, 100);
        }
        
        resultsHTML += '</div>';
    });
    
    document.getElementById('survey-results').innerHTML = resultsHTML;
}

function renderChart(chartId, labels, data, total) {
    const ctx = document.getElementById(chartId).getContext('2d');
    
    // Уничтожаем предыдущий график, если он существует
    if (window[chartId]) {
        window[chartId].destroy();
    }
    
    window[chartId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Количество ответов',
                data: data,
                backgroundColor: 'rgba(52, 152, 219, 0.7)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            const percent = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${value} ответов (${percent}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Сброс данных
function resetAllData() {
    if (!confirm('Вы действительно хотите сбросить все данные? Это действие нельзя отменить!')) {
        return;
    }
    
    // Очищаем все данные
    localStorage.removeItem('surveys');
    localStorage.removeItem('responses');
    
    // Восстанавливаем стандартные данные
    initStorage();
    
    // Перезагружаем данные в зависимости от роли
    if (currentUser.role === 'admin') {
        loadAdminData();
    } else {
        loadUserData();
    }
    
    alert('Данные успешно сброшены!');
}

// Загрузка данных
function loadUserData() {
    loadAvailableSurveys();
}

function loadAdminData() {
    loadSurveyList();
}