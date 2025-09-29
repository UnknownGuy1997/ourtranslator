// Translation strings for interface
const translations = {
    en: {
        // Header
        headerSubtitle: "Our special space",
        
        // Menu
        menuTitle: "Menu",
        menuTranslate: "Translate",
        menuWordOfDay: "Word of the Day",
        menuSavedPhrases: "Saved Phrases",
        menuHistory: "History",
        menuSettings: "Settings",
        
        // Language toggle
        langLabelEn: "English",
        langLabelRu: "Russian",
        
        // API Warning
        apiWarningText: "No API key found. Go to Settings to add your key.",
        
        // Main translation page
        autoDetectText: "Auto-detecting language...",
        contextToggleText: "Add context",
        contextLabel: "Context (optional):",
        inputLabel: "Type your message:",
        translateBtnText: "Translate",
        translatingText: "Translating...",
        
        // Results
        resultLabel: "Translation:",
        detectedText: "Detected",
        copyBtnText: "Copy",
        copiedText: "Copied!",
        reverseBtnText: "Check reverse translation",
        reverseAutoEnabled: "Auto enabled",
        reverseLabel: "Reverse translation (to verify accuracy):",
        reverseLoading: "Translating back...",
        
        // Word of the Day page
        wodTitle: "📚 Word of the Day + Learning",
        refreshWordText: "New Word",
        
        // Saved Phrases page
        savedPhrasesTitle: "💾 Saved Phrases",
        savedPhrasesEmpty: "No saved phrases yet. Save phrases from the translate page!",
        savePhrase: "Save phrase",
        deletePhrase: "Delete",
        
        // History page
        historyTitle: "📜 Translation History",
        historyEmpty: "No translation history yet.",
        clearHistory: "Clear all",
        
        // Settings page
        settingsTitle: "⚙️ Settings",
        apiKeySettingTitle: "🔑 API Key",
        apiHintText: "Get your free API key from",
        defaultContextTitle: "💬 Default Context",
        defaultContextDesc: "This context will be automatically applied to all translations",
        featuresTitle: "🎛️ Features",
        
        // Settings toggles
        settingConfidence: "Show Confidence Indicator",
        settingConfidenceDesc: "Display emoji showing translation confidence",
        settingAutoReverse: "Auto Reverse Translation",
        settingAutoReverseDesc: "Automatically show reverse translation",
        settingHistory: "Save Translation History",
        settingHistoryDesc: "Keep a log of your translations",
        settingAnimations: "Animation Effects",
        settingAnimationsDesc: "Enable smooth transitions and animations",
        
        // Common
        loading: "Loading...",
        error: "Error",
        save: "Save",
        cancel: "Cancel"
    },
    ru: {
        // Header
        headerSubtitle: "Наше особенное пространство",
        
        // Menu
        menuTitle: "Меню",
        menuTranslate: "Перевести",
        menuWordOfDay: "Слово дня",
        menuSavedPhrases: "Сохранённые фразы",
        menuHistory: "История",
        menuSettings: "Настройки",
        
        // Language toggle
        langLabelEn: "Английский",
        langLabelRu: "Русский",
        
        // API Warning
        apiWarningText: "API ключ не найден. Перейдите в Настройки, чтобы добавить ключ.",
        
        // Main translation page
        autoDetectText: "Автоопределение языка...",
        contextToggleText: "Добавить контекст",
        contextLabel: "Контекст (необязательно):",
        inputLabel: "Введите сообщение:",
        translateBtnText: "Перевести",
        translatingText: "Перевожу...",
        
        // Results
        resultLabel: "Перевод:",
        detectedText: "Обнаружено",
        copyBtnText: "Копировать",
        copiedText: "Скопировано!",
        reverseBtnText: "Проверить обратный перевод",
        reverseAutoEnabled: "Авто включено",
        reverseLabel: "Обратный перевод (для проверки точности):",
        reverseLoading: "Перевожу обратно...",
        
        // Word of the Day page
        wodTitle: "📚 Слово дня + Обучение",
        refreshWordText: "Новое слово",
        
        // Saved Phrases page
        savedPhrasesTitle: "💾 Сохранённые фразы",
        savedPhrasesEmpty: "Нет сохранённых фраз. Сохраняйте фразы на странице перевода!",
        savePhrase: "Сохранить фразу",
        deletePhrase: "Удалить",
        
        // History page
        historyTitle: "📜 История переводов",
        historyEmpty: "История переводов пуста.",
        clearHistory: "Очистить всё",
        
        // Settings page
        settingsTitle: "⚙️ Настройки",
        apiKeySettingTitle: "🔑 API ключ",
        apiHintText: "Получите бесплатный API ключ на",
        defaultContextTitle: "💬 Контекст по умолчанию",
        defaultContextDesc: "Этот контекст будет автоматически применяться ко всем переводам",
        featuresTitle: "🎛️ Функции",
        
        // Settings toggles
        settingConfidence: "Показывать индикатор уверенности",
        settingConfidenceDesc: "Отображать эмодзи с уровнем уверенности перевода",
        settingAutoReverse: "Автоматический обратный перевод",
        settingAutoReverseDesc: "Автоматически показывать обратный перевод",
        settingHistory: "Сохранять историю переводов",
        settingHistoryDesc: "Вести журнал ваших переводов",
        settingAnimations: "Эффекты анимации",
        settingAnimationsDesc: "Включить плавные переходы и анимации",
        
        // Common
        loading: "Загрузка...",
        error: "Ошибка",
        save: "Сохранить",
        cancel: "Отмена"
    }
};

// API Configuration
const API_CONFIG = {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent',
    model: 'gemini-2.0-flash-exp'
};

// Theme system with fancy names
const THEMES = {
    'midnight-rose': {
        name: { en: 'Midnight Rose', ru: 'Полночная Роза' },
        description: { en: 'Romantic pink and purple hues', ru: 'Романтичные розовые и фиолетовые оттенки' },
        colors: {
            primary: '#d4a5c7',
            secondary: '#b89dd1',
            tertiary: '#a0c4dd',
            accent: '#e5b3d1'
        }
    },
    'aurora-dreams': {
        name: { en: 'Aurora Dreams', ru: 'Сны Авроры' },
        description: { en: 'Mystical purple and violet tones', ru: 'Мистические фиолетовые оттенки' },
        colors: {
            primary: '#c8a2e8',
            secondary: '#b19cd9',
            tertiary: '#9a8bc7',
            accent: '#dbb5f0'
        }
    },
    'ocean-whisper': {
        name: { en: 'Ocean Whisper', ru: 'Шёпот Океана' },
        description: { en: 'Calming blue and teal shades', ru: 'Успокаивающие синие и бирюзовые тона' },
        colors: {
            primary: '#9bb5d4',
            secondary: '#7ea5c9',
            tertiary: '#6b95be',
            accent: '#b3c7e0'
        }
    },
    'cherry-blossom': {
        name: { en: 'Cherry Blossom', ru: 'Цветение Сакуры' },
        description: { en: 'Soft pink and coral warmth', ru: 'Нежные розовые и коралловые тона' },
        colors: {
            primary: '#f4a5c7',
            secondary: '#e695b8',
            tertiary: '#d885a9',
            accent: '#f8b5d1'
        }
    },
    'emerald-mist': {
        name: { en: 'Emerald Mist', ru: 'Изумрудный Туман' },
        description: { en: 'Fresh green and mint coolness', ru: 'Свежие зелёные и мятные оттенки' },
        colors: {
            primary: '#a5d4b5',
            secondary: '#8cc9a0',
            tertiary: '#73be8b',
            accent: '#b8e0c3'
        }
    },
    'sunset-glow': {
        name: { en: 'Sunset Glow', ru: 'Закатное Сияние' },
        description: { en: 'Warm orange and peach embrace', ru: 'Тёплые оранжевые и персиковые тона' },
        colors: {
            primary: '#f2b894',
            secondary: '#e8a87c',
            tertiary: '#de9864',
            accent: '#f5c4a1'
        }
    },
    'lavender-fields': {
        name: { en: 'Lavender Fields', ru: 'Лавандовые Поля' },
        description: { en: 'Gentle purple meadow dreams', ru: 'Нежные фиолетовые луговые грёзы' },
        colors: {
            primary: '#d4a5f4',
            secondary: '#c795e8',
            tertiary: '#ba85dc',
            accent: '#e0b5f8'
        }
    },
    'arctic-breeze': {
        name: { en: 'Arctic Breeze', ru: 'Арктический Бриз' },
        description: { en: 'Cool cyan and sky blue serenity', ru: 'Прохладные голубые и небесные тона' },
        colors: {
            primary: '#94d4f2',
            secondary: '#7cc9e8',
            tertiary: '#64bede',
            accent: '#a8dcf5'
        }
    }
};

// Settings defaults
const DEFAULT_SETTINGS = {
    showConfidence: true,
    autoReverse: false,
    saveHistory: true,
    animationsEnabled: true,
    defaultContext: '',
    interfaceLang: 'en',
    theme: 'midnight-rose',
    apiMode: 'default',
    monthlyBudget: 10,
    costAlerts: true,
    apiUsage: { daily: 0, weekly: 0, monthly: 0 }
};

// LocalStorage keys
const STORAGE_KEYS = {
    apiKey: 'geminiApiKey',
    settings: 'translatorSettings',
    history: 'translationHistory',
    savedPhrases: 'savedPhrases',
    interfaceLang: 'interfaceLang',
    lastWordOfDay: 'lastWordOfDay'
};

// API modes for cost control
const API_MODES = {
    'cost-effective': {
        name: { en: 'Cost-Effective', ru: 'Экономичный' },
        description: { en: 'Maximum savings with good quality', ru: 'Максимальная экономия при хорошем качестве' },
        icon: '💸',
        maxTokens: 150,
        temperature: 0.3,
        cacheDuration: 7 * 24 * 60 * 60 * 1000, // 7 days
        enableBatching: true
    },
    'default': {
        name: { en: 'Default', ru: 'По умолчанию' },
        description: { en: 'Balanced quality and cost (recommended)', ru: 'Сбалансированное качество и стоимость (рекомендуется)' },
        icon: '🎯',
        maxTokens: 300,
        temperature: 0.5,
        cacheDuration: 3 * 24 * 60 * 60 * 1000, // 3 days
        enableBatching: false
    },
    'premium': {
        name: { en: 'Premium', ru: 'Премиум' },
        description: { en: 'Best quality, higher cost', ru: 'Лучшее качество, выше стоимость' },
        icon: '✨',
        maxTokens: 500,
        temperature: 0.7,
        cacheDuration: 1 * 24 * 60 * 60 * 1000, // 1 day
        enableBatching: false
    }
};

// Maximum history items to keep
const MAX_HISTORY_ITEMS = 50;

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        translations,
        API_CONFIG,
        DEFAULT_SETTINGS,
        STORAGE_KEYS,
        MAX_HISTORY_ITEMS,
        THEMES,
        API_MODES
    };
}