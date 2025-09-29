// UI management - menu, navigation, language switching

let currentLang = 'en';
let currentPage = 'translate';

// Initialize UI
function initUI() {
    currentLang = getInterfaceLang();
    setupMenuListeners();
    setupLanguageToggle();
    updateInterfaceLanguage(currentLang);
    checkApiKey();
}

// Setup menu listeners
function setupMenuListeners() {
    const menuToggle = document.getElementById('menuToggle');
    const menuClose = document.getElementById('menuClose');
    const menuOverlay = document.getElementById('menuOverlay');
    const sideMenu = document.getElementById('sideMenu');
    const menuItems = document.querySelectorAll('.menu-item');

    // Open menu
    menuToggle.addEventListener('click', () => {
        sideMenu.classList.add('open');
        menuOverlay.classList.add('visible');
    });

    // Close menu
    const closeMenu = () => {
        sideMenu.classList.remove('open');
        menuOverlay.classList.remove('visible');
    };

    menuClose.addEventListener('click', closeMenu);
    menuOverlay.addEventListener('click', closeMenu);

    // Menu item navigation
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            navigateToPage(page);
            closeMenu();
        });
    });
}

// Navigate to a page
function navigateToPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const selectedPage = document.getElementById(`page-${pageName}`);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }

    // Update menu active state
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });

    currentPage = pageName;

    // Load page-specific content
    if (pageName === 'word-of-day') {
        loadWordOfDayPage();
    } else if (pageName === 'saved-phrases') {
        loadSavedPhrasesPage();
    } else if (pageName === 'history') {
        loadHistoryPage();
    } else if (pageName === 'settings') {
        loadSettingsPage();
    }
}

// Setup language toggle
function setupLanguageToggle() {
    const langOptions = document.querySelectorAll('.lang-option');
    
    langOptions.forEach(option => {
        option.addEventListener('click', () => {
            const lang = option.dataset.lang;
            updateInterfaceLanguage(lang);
        });
    });
}

// Update interface language
function updateInterfaceLanguage(lang) {
    currentLang = lang;
    saveInterfaceLang(lang);
    
    const texts = translations[lang];

    // Update all text elements
    const updateElement = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    // Header
    updateElement('headerSubtitle', texts.headerSubtitle);

    // Menu
    const menuTitle = document.querySelector('.menu-header h2');
    if (menuTitle) menuTitle.textContent = texts.menuTitle;

    // Language labels
    updateElement('langLabelEn', texts.langLabelEn);
    updateElement('langLabelRu', texts.langLabelRu);

    // Main page
    updateElement('apiWarningText', texts.apiWarningText);
    updateElement('autoDetectText', texts.autoDetectText);
    updateElement('contextToggleText', texts.contextToggleText);
    updateElement('contextLabel', texts.contextLabel);
    updateElement('inputLabel', texts.inputLabel);
    updateElement('translateBtnText', texts.translateBtnText);
    updateElement('resultLabel', texts.resultLabel);
    updateElement('copyBtnText', texts.copyBtnText);
    updateElement('reverseBtnText', texts.reverseBtnText);
    updateElement('reverseLabel', texts.reverseLabel);

    // Word of Day page
    updateElement('wodTitle', texts.wodTitle);
    updateElement('refreshWordText', texts.refreshWordText);

    // Saved Phrases page
    updateElement('savedPhrasesTitle', texts.savedPhrasesTitle);

    // History page
    updateElement('historyTitle', texts.historyTitle);

    // Settings page
    updateElement('settingsTitle', texts.settingsTitle);
    updateElement('apiKeySettingTitle', texts.apiKeySettingTitle);
    updateElement('apiHintText', texts.apiHintText);
    updateElement('defaultContextTitle', texts.defaultContextTitle);
    updateElement('defaultContextDesc', texts.defaultContextDesc);
    updateElement('featuresTitle', texts.featuresTitle);
    updateElement('settingConfidence', texts.settingConfidence);
    updateElement('settingConfidenceDesc', texts.settingConfidenceDesc);
    updateElement('settingAutoReverse', texts.settingAutoReverse);
    updateElement('settingAutoReverseDesc', texts.settingAutoReverseDesc);
    updateElement('settingHistory', texts.settingHistory);
    updateElement('settingHistoryDesc', texts.settingHistoryDesc);
    updateElement('settingAnimations', texts.settingAnimations);
    updateElement('settingAnimationsDesc', texts.settingAnimationsDesc);

    // Update active language option
    document.querySelectorAll('.lang-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.lang === lang) {
            opt.classList.add('active');
        }
    });

    // Update menu items text
    const menuItemsText = {
        'translate': texts.menuTranslate,
        'word-of-day': texts.menuWordOfDay,
        'saved-phrases': texts.menuSavedPhrases,
        'history': texts.menuHistory,
        'settings': texts.menuSettings
    };

    document.querySelectorAll('.menu-item').forEach(item => {
        const page = item.dataset.page;
        const textSpan = item.querySelector('span:last-child');
        if (textSpan && menuItemsText[page]) {
            textSpan.textContent = menuItemsText[page];
        }
    });
}

// Check if API key exists and show warning
function checkApiKey() {
    const apiKey = getApiKey();
    const apiWarning = document.getElementById('apiWarning');
    
    if (!apiKey && apiWarning) {
        apiWarning.classList.remove('hidden');
    } else if (apiWarning) {
        apiWarning.classList.add('hidden');
    }
}

// Setup context toggle
function setupContextToggle() {
    const contextToggleBtn = document.getElementById('contextToggleBtn');
    const contextSection = document.getElementById('contextSection');
    let contextVisible = false;

    if (contextToggleBtn && contextSection) {
        contextToggleBtn.addEventListener('click', () => {
            contextVisible = !contextVisible;
            if (contextVisible) {
                contextSection.classList.add('visible');
                contextToggleBtn.classList.add('active');
            } else {
                contextSection.classList.remove('visible');
                contextToggleBtn.classList.remove('active');
            }
        });
    }
}

// Show loading state
function showLoading(element, loadingText) {
    if (element) {
        element.innerHTML = `<div class="word-loading">${loadingText || translations[currentLang].loading}</div>`;
    }
}

// Show error message
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = `❌ ${message}`;
        errorMessage.classList.remove('hidden');
        
        setTimeout(() => {
            errorMessage.classList.add('hidden');
        }, 5000);
    }
}

// Hide error message
function hideError() {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.classList.add('hidden');
    }
}

// Apply animation settings
function applyAnimationSettings() {
    const settings = getSettings();
    if (settings.animationsEnabled) {
        document.body.classList.remove('no-animations');
    } else {
        document.body.classList.add('no-animations');
    }
}

// Initialize theme system
function initThemeSystem() {
    const settings = getSettings();
    applyTheme(settings.theme || 'midnight-rose');
    setupThemeSelector();
}

// Apply theme by updating CSS custom properties
function applyTheme(themeId) {
    const theme = THEMES[themeId];
    if (!theme) return;

    const root = document.documentElement;
    root.style.setProperty('--theme-primary', theme.colors.primary);
    root.style.setProperty('--theme-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-tertiary', theme.colors.tertiary);
    root.style.setProperty('--theme-accent', theme.colors.accent);

    // Update active theme card
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('active');
        if (card.dataset.theme === themeId) {
            card.classList.add('active');
        }
    });
}

// Setup theme selector UI
function setupThemeSelector() {
    const themeGrid = document.getElementById('themeGrid');
    if (!themeGrid) return;

    const currentLang = getCurrentLang();
    const settings = getSettings();

    // Clear existing content
    themeGrid.innerHTML = '';

    // Create theme cards
    Object.entries(THEMES).forEach(([themeId, theme]) => {
        const card = document.createElement('div');
        card.className = 'theme-card';
        card.dataset.theme = themeId;

        if (settings.theme === themeId) {
            card.classList.add('active');
        }

        card.innerHTML = `
            <div class="theme-preview">
                <div class="theme-color" style="background-color: ${theme.colors.primary}"></div>
                <div class="theme-color" style="background-color: ${theme.colors.secondary}"></div>
                <div class="theme-color" style="background-color: ${theme.colors.tertiary}"></div>
                <div class="theme-color" style="background-color: ${theme.colors.accent}"></div>
            </div>
            <div class="theme-name">${theme.name[currentLang] || theme.name.en}</div>
            <div class="theme-description">${theme.description[currentLang] || theme.description.en}</div>
        `;

        card.addEventListener('click', () => {
            applyTheme(themeId);
            saveThemePreference(themeId);
        });

        themeGrid.appendChild(card);
    });
}

// Save theme preference
function saveThemePreference(themeId) {
    const settings = getSettings();
    settings.theme = themeId;
    saveSettings(settings);
}

// Initialize API management system
function initApiManagement() {
    const settings = getSettings();
    setupApiModeSelector();
    setupBudgetControls();
}

// Setup API mode selector
function setupApiModeSelector() {
    const apiModesGrid = document.getElementById('apiModesGrid');
    if (!apiModesGrid) return;

    const currentLang = getCurrentLang();
    const settings = getSettings();

    // Clear existing content
    apiModesGrid.innerHTML = '';

    // Create API mode cards
    Object.entries(API_MODES).forEach(([modeId, mode]) => {
        const card = document.createElement('div');
        card.className = 'api-mode-card';
        card.dataset.mode = modeId;

        if (settings.apiMode === modeId) {
            card.classList.add('active');
        }

        card.innerHTML = `
            <div class="api-mode-icon">${mode.icon}</div>
            <div class="api-mode-name">${mode.name[currentLang] || mode.name.en}</div>
            <div class="api-mode-description">${mode.description[currentLang] || mode.description.en}</div>
        `;

        card.addEventListener('click', () => {
            setApiMode(modeId);
        });

        apiModesGrid.appendChild(card);
    });
}

// Set API mode
function setApiMode(modeId) {
    const settings = getSettings();
    settings.apiMode = modeId;
    saveSettings(settings);

    // Update active mode card
    document.querySelectorAll('.api-mode-card').forEach(card => {
        card.classList.remove('active');
        if (card.dataset.mode === modeId) {
            card.classList.add('active');
        }
    });

    // Show friendly notification
    const mode = API_MODES[modeId];
    const currentLang = getCurrentLang();
    showError(`✅ Switched to ${mode.name[currentLang] || mode.name.en} mode`);
}

// Setup budget controls
function setupBudgetControls() {
    const monthlyBudgetInput = document.getElementById('monthlyBudget');
    const costAlertsToggle = document.getElementById('toggleCostAlerts');

    if (monthlyBudgetInput) {
        const settings = getSettings();
        monthlyBudgetInput.value = settings.monthlyBudget || 10;

        monthlyBudgetInput.addEventListener('change', () => {
            const newBudget = parseInt(monthlyBudgetInput.value);
            if (newBudget >= 1 && newBudget <= 100) {
                const settings = getSettings();
                settings.monthlyBudget = newBudget;
                saveSettings(settings);
                showError(`💰 Monthly budget set to $${newBudget}`);
            }
        });
    }

    if (costAlertsToggle) {
        const settings = getSettings();
        costAlertsToggle.checked = settings.costAlerts !== false;

        costAlertsToggle.addEventListener('change', () => {
            const settings = getSettings();
            settings.costAlerts = costAlertsToggle.checked;
            saveSettings(settings);

            const message = costAlertsToggle.checked ?
                '🔔 Cost alerts enabled' :
                '🔕 Cost alerts disabled';
            showError(message);
        });
    }
}

// Get current language
function getCurrentLang() {
    return currentLang;
}

// Get current page
function getCurrentPage() {
    return currentPage;
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initUI,
        navigateToPage,
        updateInterfaceLanguage,
        checkApiKey,
        setupContextToggle,
        showLoading,
        showError,
        hideError,
        applyAnimationSettings,
        initThemeSystem,
        applyTheme,
        setupThemeSelector,
        saveThemePreference,
        initApiManagement,
        setupApiModeSelector,
        setApiMode,
        setupBudgetControls,
        getCurrentLang,
        getCurrentPage
    };
}