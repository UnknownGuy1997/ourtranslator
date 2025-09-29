// Translation functionality

// Detect if text is primarily Russian or English
function detectLanguage(text) {
    const cyrillicCount = (text.match(/[а-яА-ЯЁё]/g) || []).length;
    const latinCount = (text.match(/[a-zA-Z]/g) || []).length;
    const totalChars = cyrillicCount + latinCount;
    
    if (totalChars === 0) return { lang: 'Unknown', confidence: 0 };
    
    const cyrillicRatio = cyrillicCount / totalChars;
    const latinRatio = latinCount / totalChars;
    
    let lang, confidence;
    if (cyrillicCount > latinCount) {
        lang = 'Russian';
        confidence = cyrillicRatio;
    } else {
        lang = 'English';
        confidence = latinRatio;
    }
    
    return { lang, confidence };
}

// Translate text using Gemini API
async function translate(text, targetLang, context = '') {
    const apiKey = getApiKey();

    if (!apiKey) {
        throw new Error('Please enter your Gemini API key in Settings');
    }

    // Get current API mode settings
    const settings = getSettings();
    const apiMode = API_MODES[settings.apiMode || 'default'];

    let prompt;
    if (context.trim()) {
        prompt = `Translate the following text to ${targetLang}. Context: ${context}. Preserve line breaks and formatting. Only provide the translation, no explanations:\n\n${text}`;
    } else {
        prompt = `Translate the following text to ${targetLang}. Preserve line breaks and formatting. Only provide the translation, no explanations:\n\n${text}`;
    }

    // Apply API mode settings
    const requestBody = {
        contents: [{
            parts: [{
                text: prompt
            }]
        }],
        generationConfig: {
            maxOutputTokens: apiMode.maxTokens,
            temperature: apiMode.temperature
        }
    };

    const response = await fetch(`${API_CONFIG.baseUrl}?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Translation failed');
    }

    const data = await response.json();
    const result = data.candidates[0].content.parts[0].text.trim();

    // Track API usage
    trackApiUsage(text.length, result.length);

    return result;
}

// Setup translation listeners
function setupTranslator() {
    const translateBtn = document.getElementById('translateBtn');
    const inputText = document.getElementById('inputText');
    const contextInput = document.getElementById('contextInput');

    if (translateBtn) {
        translateBtn.addEventListener('click', handleTranslation);
    }

    // Ctrl/Cmd + Enter to translate
    if (inputText) {
        inputText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                handleTranslation();
            }
        });
    }

    if (contextInput) {
        contextInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                handleTranslation();
            }
        });
    }

    // Load default context from settings
    loadDefaultContext();
}

// Load default context from settings
function loadDefaultContext() {
    const settings = getSettings();
    const contextInput = document.getElementById('contextInput');
    
    if (contextInput && settings.defaultContext) {
        contextInput.value = settings.defaultContext;
    }
}

// Main translation handler
async function handleTranslation() {
    const inputText = document.getElementById('inputText');
    const contextInput = document.getElementById('contextInput');
    const resultSection = document.getElementById('resultSection');
    const resultText = document.getElementById('resultText');
    const detectedLang = document.getElementById('detectedLang');
    const translateBtn = document.getElementById('translateBtn');
    const translateBtnText = document.getElementById('translateBtnText');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const reverseSection = document.getElementById('reverseSection');
    
    const text = inputText.value.trim();
    const context = contextInput.value.trim();
    const settings = getSettings();
    
    if (!text) {
        return;
    }

    // Reset UI
    hideError();
    reverseSection.classList.add('hidden');
    if (confidenceBadge) confidenceBadge.classList.remove('visible');
    translateBtn.disabled = true;
    
    const currentLang = getCurrentLang();
    translateBtnText.textContent = translations[currentLang].translatingText;

    try {
        // Detect language
        const { lang: sourceLang, confidence } = detectLanguage(text);
        const targetLang = sourceLang === 'Russian' ? 'English' : 'Russian';
        
        // Format detected language text
        const sourceLangText = currentLang === 'ru' && sourceLang === 'Russian' ? 'Русский' : 
                               currentLang === 'ru' && sourceLang === 'English' ? 'Английский' : 
                               sourceLang;
        const targetLangText = currentLang === 'ru' && targetLang === 'Russian' ? 'Русский' : 
                               currentLang === 'ru' && targetLang === 'English' ? 'Английский' : 
                               targetLang;
        
        detectedLang.textContent = `${translations[currentLang].detectedText}: ${sourceLangText} → ${targetLangText}`;

        // Translate
        const translation = await translate(text, targetLang, context);
        
        resultText.textContent = translation;
        resultSection.classList.remove('hidden');
        
        // Show confidence indicator if enabled
        if (settings.showConfidence) {
            updateConfidenceIndicator(confidence);
        }

        // Save to history if enabled
        if (settings.saveHistory) {
            addToHistory({
                original: text,
                translation: translation,
                sourceLang: sourceLang,
                targetLang: targetLang,
                context: context
            });
        }

        // Auto reverse translation if enabled
        if (settings.autoReverse) {
            await handleAutoReverseTranslation(translation, sourceLang, context);
        }

    } catch (error) {
        showError(error.message);
    } finally {
        translateBtn.disabled = false;
        translateBtnText.textContent = translations[currentLang].translateBtnText;
    }
}

// Handle auto reverse translation
async function handleAutoReverseTranslation(translatedText, originalLang, context) {
    const reverseSection = document.getElementById('reverseSection');
    const reverseText = document.getElementById('reverseText');
    const reverseBtn = document.getElementById('reverseBtn');
    
    if (!reverseSection || !reverseText) return;

    try {
        const currentLang = getCurrentLang();
        reverseText.textContent = `⏳ ${translations[currentLang].reverseLoading}`;
        reverseSection.classList.remove('hidden');

        const backTranslation = await translate(translatedText, originalLang, context);
        reverseText.textContent = backTranslation;

        // Update reverse button to show auto is enabled
        if (reverseBtn) {
            reverseBtn.classList.add('disabled');
            const reverseBtnText = reverseBtn.querySelector('span:last-child');
            if (reverseBtnText) {
                reverseBtnText.textContent = translations[currentLang].reverseAutoEnabled;
            }
        }

    } catch (error) {
        reverseText.textContent = `❌ ${error.message}`;
    }
}

// Setup reverse translation button
function setupReverseTranslation() {
    const reverseBtn = document.getElementById('reverseBtn');
    
    if (reverseBtn) {
        reverseBtn.addEventListener('click', handleReverseTranslation);
    }
}

// Handle manual reverse translation
async function handleReverseTranslation() {
    const settings = getSettings();
    
    // If auto reverse is enabled, don't do anything
    if (settings.autoReverse) {
        return;
    }

    const reverseSection = document.getElementById('reverseSection');
    const reverseText = document.getElementById('reverseText');
    const reverseBtn = document.getElementById('reverseBtn');
    const resultText = document.getElementById('resultText');
    const detectedLang = document.getElementById('detectedLang');
    const contextInput = document.getElementById('contextInput');

    // Toggle visibility if already shown
    if (!reverseSection.classList.contains('hidden')) {
        reverseSection.classList.add('hidden');
        return;
    }

    reverseBtn.disabled = true;
    const originalText = resultText.textContent;
    const currentDetectedLang = detectedLang.textContent;
    const context = contextInput.value.trim();
    
    // Determine reverse target language
    const isRussianToEnglish = currentDetectedLang.includes('Russian') || currentDetectedLang.includes('Русский');
    const reverseTargetLang = isRussianToEnglish && (currentDetectedLang.includes('English') || currentDetectedLang.includes('Английский')) ? 'Russian' : 'English';

    try {
        const currentLang = getCurrentLang();
        reverseText.textContent = `⏳ ${translations[currentLang].reverseLoading}`;
        reverseSection.classList.remove('hidden');

        const backTranslation = await translate(originalText, reverseTargetLang, context);
        reverseText.textContent = backTranslation;

    } catch (error) {
        reverseText.textContent = `❌ ${error.message}`;
    } finally {
        reverseBtn.disabled = false;
    }
}

// Update reverse button based on settings
function updateReverseButton() {
    const settings = getSettings();
    const reverseBtn = document.getElementById('reverseBtn');
    
    if (reverseBtn) {
        if (settings.autoReverse) {
            reverseBtn.classList.add('disabled');
        } else {
            reverseBtn.classList.remove('disabled');
        }
        
        const reverseBtnText = reverseBtn.querySelector('span:last-child');
        if (reverseBtnText) {
            const currentLang = getCurrentLang();
            reverseBtnText.textContent = settings.autoReverse 
                ? translations[currentLang].reverseAutoEnabled 
                : translations[currentLang].reverseBtnText;
        }
    }
}

// Track API usage for cost monitoring
function trackApiUsage(inputLength, outputLength) {
    const settings = getSettings();

    // Estimate tokens (rough estimate: 1 token ≈ 4 characters)
    const estimatedTokens = Math.ceil((inputLength + outputLength) / 4);

    // Get current date
    const now = new Date();
    const today = now.toISOString().split('T')[0]; // YYYY-MM-DD format
    const thisWeek = getWeekKey(now);
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Initialize usage tracking if not exists
    if (!settings.apiUsage) {
        settings.apiUsage = { daily: {}, weekly: {}, monthly: {} };
    }

    // Track daily usage
    if (!settings.apiUsage.daily[today]) {
        settings.apiUsage.daily[today] = 0;
    }
    settings.apiUsage.daily[today] += estimatedTokens;

    // Track weekly usage
    if (!settings.apiUsage.weekly[thisWeek]) {
        settings.apiUsage.weekly[thisWeek] = 0;
    }
    settings.apiUsage.weekly[thisWeek] += estimatedTokens;

    // Track monthly usage
    if (!settings.apiUsage.monthly[thisMonth]) {
        settings.apiUsage.monthly[thisMonth] = 0;
    }
    settings.apiUsage.monthly[thisMonth] += estimatedTokens;

    // Save updated settings
    saveSettings(settings);

    // Check for budget alerts
    checkBudgetAlerts(settings);

    // Clean old usage data (keep last 3 months)
    cleanOldUsageData(settings);
}

// Get week key for usage tracking
function getWeekKey(date) {
    const year = date.getFullYear();
    const weekNumber = getWeekNumber(date);
    return `${year}-W${String(weekNumber).padStart(2, '0')}`;
}

// Get week number
function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((date - firstDayOfYear) / (24 * 60 * 60 * 1000));
    return Math.ceil((dayOfYear + firstDayOfYear.getDay() + 1) / 7);
}

// Check budget alerts and show friendly notifications
function checkBudgetAlerts(settings) {
    if (!settings.costAlerts) return;

    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthlyUsage = settings.apiUsage.monthly[thisMonth] || 0;
    const monthlyBudget = settings.monthlyBudget || 10;

    // Rough cost estimate: $0.002 per 1K tokens
    const estimatedCost = (monthlyUsage / 1000) * 0.002;
    const budgetUsed = (estimatedCost / monthlyBudget) * 100;

    // Show friendly alerts at different thresholds
    if (budgetUsed >= 90 && !hasShownAlert('90%', thisMonth)) {
        showBudgetAlert('🚨 You\'ve used 90% of your monthly budget! Consider switching to Cost-Effective mode.', 'warning');
        markAlertShown('90%', thisMonth);
    } else if (budgetUsed >= 75 && !hasShownAlert('75%', thisMonth)) {
        showBudgetAlert('⚠️ You\'ve used 75% of your monthly budget. Keep an eye on usage!', 'info');
        markAlertShown('75%', thisMonth);
    } else if (budgetUsed >= 50 && !hasShownAlert('50%', thisMonth)) {
        showBudgetAlert('💡 You\'re halfway through your monthly budget. All good!', 'info');
        markAlertShown('50%', thisMonth);
    }
}

// Show budget alert with friendly messaging
function showBudgetAlert(message, type) {
    showError(message);
}

// Check if alert has been shown this month
function hasShownAlert(threshold, month) {
    const shownAlerts = JSON.parse(localStorage.getItem('budgetAlerts') || '{}');
    return shownAlerts[month] && shownAlerts[month].includes(threshold);
}

// Mark alert as shown
function markAlertShown(threshold, month) {
    const shownAlerts = JSON.parse(localStorage.getItem('budgetAlerts') || '{}');
    if (!shownAlerts[month]) {
        shownAlerts[month] = [];
    }
    shownAlerts[month].push(threshold);
    localStorage.setItem('budgetAlerts', JSON.stringify(shownAlerts));
}

// Clean old usage data to prevent localStorage bloat
function cleanOldUsageData(settings) {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

    // Clean daily data older than 3 months
    Object.keys(settings.apiUsage.daily).forEach(date => {
        if (new Date(date) < threeMonthsAgo) {
            delete settings.apiUsage.daily[date];
        }
    });

    // Clean weekly data older than 3 months
    Object.keys(settings.apiUsage.weekly).forEach(week => {
        const [year, weekPart] = week.split('-W');
        const weekDate = new Date(parseInt(year), 0, 1 + (parseInt(weekPart) - 1) * 7);
        if (weekDate < threeMonthsAgo) {
            delete settings.apiUsage.weekly[week];
        }
    });

    // Clean monthly data older than 12 months
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 12, 1);
    Object.keys(settings.apiUsage.monthly).forEach(month => {
        const [year, monthNum] = month.split('-');
        const monthDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
        if (monthDate < twelveMonthsAgo) {
            delete settings.apiUsage.monthly[month];
        }
    });

    saveSettings(settings);
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        detectLanguage,
        translate,
        setupTranslator,
        handleTranslation,
        setupReverseTranslation,
        updateReverseButton,
        trackApiUsage,
        checkBudgetAlerts
    };
}