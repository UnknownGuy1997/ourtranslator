// Storage management for translator app

// Get API key
function getApiKey() {
    return localStorage.getItem(STORAGE_KEYS.apiKey) || '';
}

// Save API key
function saveApiKey(apiKey) {
    localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);
}

// Get settings
function getSettings() {
    const stored = localStorage.getItem(STORAGE_KEYS.settings);
    if (stored) {
        try {
            return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
        } catch (e) {
            console.error('Error parsing settings:', e);
            return { ...DEFAULT_SETTINGS };
        }
    }
    return { ...DEFAULT_SETTINGS };
}

// Save settings
function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

// Update a single setting
function updateSetting(key, value) {
    const settings = getSettings();
    settings[key] = value;
    saveSettings(settings);
    return settings;
}

// Get interface language
function getInterfaceLang() {
    return localStorage.getItem(STORAGE_KEYS.interfaceLang) || 'en';
}

// Save interface language
function saveInterfaceLang(lang) {
    localStorage.setItem(STORAGE_KEYS.interfaceLang, lang);
}

// Get translation history
function getHistory() {
    const stored = localStorage.getItem(STORAGE_KEYS.history);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing history:', e);
            return [];
        }
    }
    return [];
}

// Add item to history
function addToHistory(item) {
    const settings = getSettings();
    if (!settings.saveHistory) return;

    const history = getHistory();
    
    // Add timestamp
    item.timestamp = new Date().toISOString();
    
    // Add to beginning
    history.unshift(item);
    
    // Keep only MAX_HISTORY_ITEMS
    if (history.length > MAX_HISTORY_ITEMS) {
        history.splice(MAX_HISTORY_ITEMS);
    }
    
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
}

// Clear history
function clearHistory() {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify([]));
}

// Get saved phrases
function getSavedPhrases() {
    const stored = localStorage.getItem(STORAGE_KEYS.savedPhrases);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing saved phrases:', e);
            return [];
        }
    }
    return [];
}

// Save a phrase
function savePhrase(phrase) {
    const phrases = getSavedPhrases();
    
    // Add timestamp and ID
    phrase.id = Date.now().toString();
    phrase.timestamp = new Date().toISOString();
    
    // Add to beginning
    phrases.unshift(phrase);
    
    localStorage.setItem(STORAGE_KEYS.savedPhrases, JSON.stringify(phrases));
    return phrase;
}

// Delete a saved phrase
function deletePhrase(phraseId) {
    const phrases = getSavedPhrases();
    const filtered = phrases.filter(p => p.id !== phraseId);
    localStorage.setItem(STORAGE_KEYS.savedPhrases, JSON.stringify(filtered));
}

// Get last word of the day
function getLastWordOfDay() {
    const stored = localStorage.getItem(STORAGE_KEYS.lastWordOfDay);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing word of day:', e);
            return null;
        }
    }
    return null;
}

// Save word of the day
function saveWordOfDay(wordData) {
    wordData.date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    localStorage.setItem(STORAGE_KEYS.lastWordOfDay, JSON.stringify(wordData));
}

// Check if we need a new word of the day
function needsNewWordOfDay() {
    const lastWord = getLastWordOfDay();
    if (!lastWord) return true;
    
    const today = new Date().toISOString().split('T')[0];
    return lastWord.date !== today;
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getApiKey,
        saveApiKey,
        getSettings,
        saveSettings,
        updateSetting,
        getInterfaceLang,
        saveInterfaceLang,
        getHistory,
        addToHistory,
        clearHistory,
        getSavedPhrases,
        savePhrase,
        deletePhrase,
        getLastWordOfDay,
        saveWordOfDay,
        needsNewWordOfDay
    };
}