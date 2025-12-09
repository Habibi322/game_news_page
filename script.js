// Функция для загрузки данных из файла content.txt
async function loadNewsFromFile() {
    try {
        const response = await fetch('content.txt');
        if (!response.ok) {
            throw new Error(`Ошибка загрузки файла: ${response.status}`);
        }
        const fileContent = await response.text();
        return parseNewsData(fileContent);
    } catch (error) {
        console.error('Ошибка при загрузке новостей:', error);
        throw error;
    }
}

// Функция для парсинга данных из текстового файла
function parseNewsData(fileContent) {
    const newsArray = [];
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    lines.forEach((line, index) => {
        try {
            const [title, date, category, anons] = line.split(';');
            
            if (title && date && category && anons) {
                const shortAnons = anons.length > 100 ? 
                    anons.substring(0, 100) + '...' : 
                    anons;
                
                newsArray.push({
                    title: title.trim(),
                    date: date.trim(),
                    category: category.trim(),
                    anons: shortAnons.trim(),
                    fullText: anons.trim()
                });
            } else {
                console.warn(`Некорректная строка ${index + 1}:`, line);
            }
        } catch (error) {
            console.error(`Ошибка парсинга строки ${index + 1}:`, error);
        }
    });
    
    return newsArray;
}

// Форматирование даты
function formatDate(dateString) {
    try {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('ru-RU', options);
    } catch (error) {
        return dateString;
    }
}

// Создание карточек новостей
function createNewsCards(newsData) {
    const newsContainer = document.getElementById('news-container');
    newsContainer.innerHTML = '';
    
    const newsToDisplay = newsData.slice(0, 6);
    
    newsToDisplay.forEach((news, index) => {
        const newsCard = document.createElement('article');
        newsCard.className = 'news-card';
        newsCard.innerHTML = `
            <div class="news-content">
                <div class="news-meta">
                    <span class="news-date">${formatDate(news.date)}</span>
                    <span class="news-category">${news.category}</span>
                </div>
                <h2>${news.title}</h2>
                <div class="news-anons">
                    <p>${news.anons}</p>
                </div>
                <button class="read-more" data-index="${index}">Читать далее</button>
            </div>
        `;
        newsContainer.appendChild(newsCard);
    });
    
    updatePopularNews(newsData);
}

// Обновление блока популярных новостей
function updatePopularNews(newsData) {
    const popularNewsContainer = document.getElementById('popular-news-list');
    const popularNews = newsData.slice(0, 5);
    
    popularNewsContainer.innerHTML = '';
    
    popularNews.forEach((news, index) => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `<a class="popular-news-link" data-index="${index}">${news.title}</a>`;
        popularNewsContainer.appendChild(listItem);
    });
}

// Создание модального окна
function createModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'news-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <button class="modal-close">&times;</button>
            <div class="modal-body">
                <div class="modal-meta">
                    <span class="modal-date" id="modal-date"></span>
                    <span class="modal-category" id="modal-category"></span>
                </div>
                <h2 id="modal-title"></h2>
                <div class="modal-text" id="modal-text"></div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Открытие модального окна
function openModal(newsData) {
    const modal = document.getElementById('news-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDate = document.getElementById('modal-date');
    const modalCategory = document.getElementById('modal-category');
    const modalText = document.getElementById('modal-text');
    
    modalTitle.textContent = newsData.title;
    modalDate.textContent = formatDate(newsData.date);
    modalCategory.textContent = newsData.category;
    modalText.innerHTML = `<p>${newsData.fullText}</p>`;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Закрытие модального окна
function closeModal() {
    const modal = document.getElementById('news-modal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Настройка обработчиков событий
function setupEventHandlers(newsData) {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('read-more')) {
            const index = e.target.getAttribute('data-index');
            openModal(newsData[index]);
        }
        
        if (e.target.classList.contains('popular-news-link')) {
            e.preventDefault();
            const index = e.target.getAttribute('data-index');
            openModal(newsData[index]);
        }
        
        if (e.target.classList.contains('modal-close') || 
            e.target.classList.contains('modal-overlay')) {
            closeModal();
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && document.getElementById('news-modal').classList.contains('active')) {
            closeModal();
        }
    });
}

// Состояние загрузки
function showLoadingState() {
    const newsContainer = document.getElementById('news-container');
    newsContainer.innerHTML = '<div class="loading">Загрузка новостей...</div>';
}

// Состояние ошибки
function showErrorState(message) {
    const newsContainer = document.getElementById('news-container');
    newsContainer.innerHTML = `
        <div class="error">
            <p>${message}</p>
            <button onclick="location.reload()">Попробовать снова</button>
        </div>
    `;
}

// Инициализация
async function initializeNewsPage() {
    showLoadingState();
    createModal();
    
    try {
        const newsData = await loadNewsFromFile();
        createNewsCards(newsData);
        setupEventHandlers(newsData);
    } catch (error) {
        showErrorState('Не удалось загрузить новости. Проверьте наличие файла content.txt.');
    }
}

document.addEventListener('DOMContentLoaded', initializeNewsPage);