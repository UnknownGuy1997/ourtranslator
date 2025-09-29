// Page-specific functionality: Saved Phrases, History, Settings

// Load Saved Phrases Page
function loadSavedPhrasesPage() {
    const phrasesList = document.getElementById('savedPhrasesList');
    if (!phrasesList) return;

    const phrases = getSavedPhrases();
    const currentLang = getCurrentLang();

    if (phrases.length === 0) {
        phrasesList.innerHTML = `<div class="empty-state">${translations[currentLang].savedPhrasesEmpty}</div>`;
        return;
    }

    let html = '';
    phrases.forEach(phrase => {
        html += `
            <div class="phrase-item" data-id="${phrase.id}">
                <div class="phrase-content">
                    <div class="phrase-original">
                        <span class="phrase-lang-label">${phrase.sourceLang}:</span>
                        <span class="phrase-text">${phrase.original}</span>
                    </div>
                    <div class="phrase-translation">
                        <span class="phrase-lang-label">${phrase.targetLang}:</span>
                        <span class="phrase-text">${phrase.translation}</span>
                    </div>
                    ${phrase.context ? `<div class="phrase-context">Context: ${phrase.context}</div>` : ''}
                </div>
                <div class="phrase-actions">
                    <button class="phrase-btn use-phrase-btn" data-id="${phrase.id}">
                        <span>🔄</span>
                        <span>Use</span>
                    </button>
                    <button class="phrase-btn delete-phrase-btn" data-id="${phrase.id}">
                        <span>🗑️</span>
                        <span>${translations[currentLang].deletePhrase}</span>
                    </button>
                </div>
            </div>
        `;
    });

    phrasesList.innerHTML = html;

    // Setup button listeners
    setupPhraseButtons();
}

// Setup phrase button listeners
function setupPhraseButtons() {
    // Use phrase buttons
    document.querySelectorAll('.use-phrase-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const phraseId = e.currentTarget.dataset.id;
            useSavedPhrase(phraseId);
        });
    });

    // Delete phrase buttons
    document.querySelectorAll('.delete-phrase-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const phraseId = e.currentTarget.dataset.id;
            if (confirm('Delete this phrase?')) {
                deletePhrase(phraseId);
                loadSavedPhrasesPage();
            }
        });
    });
}

// Use a saved phrase (navigate to translate page and fill it in)
function useSavedPhrase(phraseId) {
    const phrases = getSavedPhrases();
    const phrase = phrases.find(p => p.id === phraseId);
    
    if (!phrase) return;

    // Navigate to translate page
    navigateToPage('translate');

    // Fill in the input
    const inputText = document.getElementById('inputText');
    const contextInput = document.getElementById('contextInput');
    
    if (inputText) {
        inputText.value = phrase.original;
    }
    
    if (contextInput && phrase.context) {
        contextInput.value = phrase.context;
        // Open context section if it has context
        const contextSection = document.getElementById('contextSection');
        const contextToggleBtn = document.getElementById('contextToggleBtn');
        if (contextSection && contextToggleBtn) {
            contextSection.classList.add('visible');
            contextToggleBtn.classList.add('active');
        }
    }
}

// Load History Page
function loadHistoryPage() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;

    const history = getHistory();
    const currentLang = getCurrentLang();

    if (history.length === 0) {
        historyList.innerHTML = `<div class="empty-state">${translations[currentLang].historyEmpty}</div>`;
        return;
    }

    let html = `<button class="refresh-btn" id="clearHistoryBtn">🗑️ <span>${translations[currentLang].clearHistory}</span></button>`;
    
    history.forEach((item, index) => {
        const date = new Date(item.timestamp);
        const dateStr = date.toLocaleDateString(currentLang === 'ru' ? 'ru-RU' : 'en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        html += `
            <div class="history-item">
                <div class="history-header">
                    <span class="history-date">${dateStr}</span>
                    <span class="history-langs">${item.sourceLang} → ${item.targetLang}</span>
                </div>
                <div class="history-content">
                    <div class="history-original">${item.original}</div>
                    <div class="history-arrow">↓</div>
                    <div class="history-translation">${item.translation}</div>
                </div>
                ${item.context ? `<div class="history-context">Context: ${item.context}</div>` : ''}
            </div>
        `;
    });

    historyList.innerHTML = html;

    // Setup clear history button
    const clearBtn = document.getElementById('clearHistoryBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Clear all translation history?')) {
                clearHistory();
                loadHistoryPage();
            }
        });
    }
}

// Load Settings Page
function loadSettingsPage() {
    const apiKeySettings = document.getElementById('apiKeySettings');
    const defaultContext = document.getElementById('defaultContext');
    const toggleConfidence = document.getElementById('toggleConfidence');
    const toggleAutoReverse = document.getElementById('toggleAutoReverse');
    const toggleHistory = document.getElementById('toggleHistory');
    const toggleAnimations = document.getElementById('toggleAnimations');

    // Load current settings
    const settings = getSettings();
    const apiKey = getApiKey();

    // Load API key
    if (apiKeySettings) {
        apiKeySettings.value = apiKey;
        
        // Save on change
        apiKeySettings.addEventListener('change', () => {
            saveApiKey(apiKeySettings.value);
            checkApiKey();
        });
    }

    // Load default context
    if (defaultContext) {
        defaultContext.value = settings.defaultContext || '';
        
        // Save on change
        defaultContext.addEventListener('change', () => {
            updateSetting('defaultContext', defaultContext.value);
        });
    }

    // Load toggle states
    if (toggleConfidence) {
        toggleConfidence.checked = settings.showConfidence;
        toggleConfidence.addEventListener('change', () => {
            updateSetting('showConfidence', toggleConfidence.checked);
        });
    }

    if (toggleAutoReverse) {
        toggleAutoReverse.checked = settings.autoReverse;
        toggleAutoReverse.addEventListener('change', () => {
            updateSetting('autoReverse', toggleAutoReverse.checked);
            updateReverseButton();
        });
    }

    if (toggleHistory) {
        toggleHistory.checked = settings.saveHistory;
        toggleHistory.addEventListener('change', () => {
            updateSetting('saveHistory', toggleHistory.checked);
        });
    }

    if (toggleAnimations) {
        toggleAnimations.checked = settings.animationsEnabled;
        toggleAnimations.addEventListener('change', () => {
            updateSetting('animationsEnabled', toggleAnimations.checked);
            applyAnimationSettings();
        });
    }
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadSavedPhrasesPage,
        loadHistoryPage,
        loadSettingsPage
    };
}