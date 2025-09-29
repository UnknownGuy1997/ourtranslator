// Enhanced Learning System - Word of the Day functionality

// Learning categories with themes
const LEARNING_CATEGORIES = {
    romantic: {
        name: { en: "Romantic", ru: "Романтическое" },
        icon: "💕",
        topics: ["love expressions", "sweet messages", "intimate phrases", "affection"]
    },
    daily: {
        name: { en: "Daily Life", ru: "Повседневная жизнь" },
        icon: "🏠",
        topics: ["everyday activities", "greetings", "common expressions", "routine"]
    },
    emotions: {
        name: { en: "Emotions", ru: "Эмоции" },
        icon: "😊",
        topics: ["feelings", "mood expressions", "emotional states", "reactions"]
    },
    support: {
        name: { en: "Support", ru: "Поддержка" },
        icon: "🤗",
        topics: ["encouragement", "comfort", "motivation", "empathy"]
    },
    future: {
        name: { en: "Future Plans", ru: "Планы на будущее" },
        icon: "✨",
        topics: ["dreams", "goals", "plans", "hopes"]
    },
    communication: {
        name: { en: "Communication", ru: "Общение" },
        icon: "💬",
        topics: ["conversation starters", "questions", "responses", "clarifications"]
    }
};

// Difficulty levels
const DIFFICULTY_LEVELS = {
    beginner: { name: { en: "Beginner", ru: "Новичок" }, color: "#81c784" },
    intermediate: { name: { en: "Intermediate", ru: "Средний" }, color: "#ffb74d" },
    advanced: { name: { en: "Advanced", ru: "Продвинутый" }, color: "#e57373" }
};

// Generate learning content from Gemini
async function generateLearningContent(category = 'romantic', difficulty = 'beginner') {
    const apiKey = getApiKey();

    if (!apiKey) {
        throw new Error('Please enter your Gemini API key in Settings');
    }

    const currentLang = getCurrentLang();
    const categoryInfo = LEARNING_CATEGORIES[category];
    const topics = categoryInfo.topics.join(', ');

    // Determine learning direction based on interface language
    const isLearningEnglish = currentLang === 'ru';
    const sourceLanguage = isLearningEnglish ? 'Russian' : 'English';
    const targetLanguage = isLearningEnglish ? 'English' : 'Russian';
    const sourceCode = isLearningEnglish ? 'ru' : 'en';
    const targetCode = isLearningEnglish ? 'en' : 'ru';

    const prompt = `You are a language teacher helping a ${sourceLanguage} speaker learn ${targetLanguage}. Generate ${difficulty} level content for a couple in a long distance relationship, focused on "${categoryInfo.name.en}" theme.

IMPORTANT LANGUAGE RULES:
- ALL explanations must be written ONLY in ${sourceLanguage}
- ALL grammar tips must be written ONLY in ${sourceLanguage}
- ALL vocabulary definitions must be written ONLY in ${sourceLanguage}
- Practice question must be written ONLY in ${sourceLanguage}
- Practice options A, C, D must be WRONG answers in ${targetLanguage}
- Practice option B must be the CORRECT answer in ${targetLanguage}
- Generate EXACTLY 4 options (A, B, C, D) - no more, no less

Provide the response in this EXACT format:

CATEGORY: ${category}
DIFFICULTY: ${difficulty}

${sourceLanguage}: [romantic phrase in ${sourceLanguage}]
${targetLanguage}: [exact translation in ${targetLanguage}]
Pronunciation: [${targetLanguage} phrase written phonetically for ${sourceLanguage} speakers]

MEANING:
[Explain what this phrase means and when to use it - write ONLY in ${sourceLanguage}]

CULTURAL CONTEXT:
[Explain cultural differences and usage notes - write ONLY in ${sourceLanguage}]

EXAMPLES:
[Show 3 example sentences with translations - format as: "${sourceLanguage} example" = "${targetLanguage} translation"]

GRAMMAR TIP:
[Explain relevant grammar rules - write ONLY in ${sourceLanguage}]

VOCABULARY:
[List 2-3 key words with definitions - format as: "word (${targetLanguage}) = definition in ${sourceLanguage}"]

PRACTICE:
${sourceLanguage === 'Russian' ? 'Что означает' : 'What does'} "[the ${sourceLanguage} phrase]" ${sourceLanguage === 'Russian' ? 'на английском языке' : 'mean in Russian'}?
A) [wrong ${targetLanguage} answer]
B) [correct ${targetLanguage} translation]
C) [wrong ${targetLanguage} answer]
D) [wrong ${targetLanguage} answer]

Make content romantic and appropriate for couples. Keep ${difficulty} difficulty level.`;

    const response = await fetch(`${API_CONFIG.baseUrl}?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }]
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to generate learning content');
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text.trim();

    return parseLearningContent(text, category, difficulty);
}

// Parse enhanced learning content response
function parseLearningContent(text, category, difficulty) {
    const currentLang = getCurrentLang();
    const isLearningEnglish = currentLang === 'ru';

    const lines = text.split('\n');
    let sourcePhrase = '';
    let targetPhrase = '';
    let englishPhrase = '';
    let russianPhrase = '';
    let pronunciation = '';
    let meaning = '';
    let culturalContext = '';
    let examples = '';
    let grammarTip = '';
    let vocabulary = '';
    let practiceQuestion = '';
    let practiceOptions = [];

    let currentSection = '';

    lines.forEach(line => {
        const trimmedLine = line.trim();

        // Handle dynamic language labels with better validation
        if (trimmedLine.startsWith('English:')) {
            englishPhrase = trimmedLine.replace('English:', '').trim();
            if (isLearningEnglish) {
                targetPhrase = englishPhrase;
            } else {
                sourcePhrase = englishPhrase;
            }
        } else if (trimmedLine.startsWith('Russian:')) {
            russianPhrase = trimmedLine.replace('Russian:', '').trim();
            if (isLearningEnglish) {
                sourcePhrase = russianPhrase;
            } else {
                targetPhrase = russianPhrase;
            }
        } else if (trimmedLine.startsWith('Pronunciation:')) {
            pronunciation = trimmedLine.replace('Pronunciation:', '').trim();
        } else if (trimmedLine.startsWith('MEANING:')) {
            currentSection = 'meaning';
        } else if (trimmedLine.startsWith('CULTURAL CONTEXT:')) {
            currentSection = 'cultural';
        } else if (trimmedLine.startsWith('EXAMPLES:')) {
            currentSection = 'examples';
        } else if (trimmedLine.startsWith('GRAMMAR TIP:')) {
            currentSection = 'grammar';
        } else if (trimmedLine.startsWith('VOCABULARY:')) {
            currentSection = 'vocabulary';
        } else if (trimmedLine.startsWith('PRACTICE:')) {
            currentSection = 'practice';
            // Reset practice arrays for new question
            practiceOptions = [];
            practiceQuestion = '';
        } else if (trimmedLine && currentSection) {
            if (currentSection === 'meaning') {
                meaning += trimmedLine + ' ';
            } else if (currentSection === 'cultural') {
                culturalContext += trimmedLine + ' ';
            } else if (currentSection === 'examples') {
                examples += trimmedLine + '\n';
            } else if (currentSection === 'grammar') {
                grammarTip += trimmedLine + ' ';
            } else if (currentSection === 'vocabulary') {
                vocabulary += trimmedLine + '\n';
            } else if (currentSection === 'practice') {
                if (trimmedLine.includes('?')) {
                    practiceQuestion = trimmedLine;
                } else if (trimmedLine.match(/^[A-D]\)/) && practiceOptions.length < 4) {
                    // Only take the first 4 options to prevent duplicates
                    practiceOptions.push(trimmedLine);
                }
            }
        }
    });

    // Validate and clean practice options
    if (practiceOptions.length > 4) {
        practiceOptions = practiceOptions.slice(0, 4); // Keep only first 4
    }

    // Determine correct answer (usually option B based on our prompt)
    const correctAnswer = practiceOptions.findIndex(option => option.startsWith('B)'));

    // Set fallbacks based on learning direction
    const defaultSource = isLearningEnglish ? 'Привет, моя любовь' : 'Hello my love';
    const defaultTarget = isLearningEnglish ? 'Hello my love' : 'Привет, моя любовь';
    const defaultPronunciation = isLearningEnglish ? 'HE-lo mai LAV' : 'PREE-vyet, ma-YA lyu-BOFF';

    // Provide language-appropriate fallbacks
    const fallbackMeaning = isLearningEnglish ?
        'Тёплое приветствие для любимого человека.' :
        'A warm greeting for someone you love.';

    const fallbackCulturalContext = isLearningEnglish ?
        'Обычно используется между романтическими партнёрами.' :
        'Commonly used between romantic partners.';

    const fallbackGrammarTip = isLearningEnglish ?
        'Советы по грамматике появятся здесь.' :
        'Grammar tips will appear here.';

    const fallbackVocabulary = isLearningEnglish ?
        'Ключевые слова появятся здесь.' :
        'Key vocabulary will appear here.';

    const fallbackExamples = isLearningEnglish ?
        'Пример: Привет, моя любовь, как дела? = Hello my love, how are you?' :
        'Example: Hello my love, how was your day? = Привет, моя любовь, как прошёл день?';

    // Generate fallback practice question
    const fallbackQuestion = isLearningEnglish ?
        `Что означает "${sourcePhrase || defaultSource}" на английском языке?` :
        `What does "${sourcePhrase || defaultSource}" mean in Russian?`;

    const fallbackOptions = isLearningEnglish ? [
        'A) Good morning',
        'B) Hello my love',
        'C) Goodbye',
        'D) Thank you'
    ] : [
        'A) Доброе утро',
        'B) Привет, моя любовь',
        'C) До свидания',
        'D) Спасибо'
    ];

    return {
        category,
        difficulty,
        isLearningEnglish,
        sourcePhrase: sourcePhrase || defaultSource,
        targetPhrase: targetPhrase || defaultTarget,
        // Keep these for backwards compatibility
        englishPhrase: englishPhrase || (isLearningEnglish ? defaultTarget : defaultSource),
        russianPhrase: russianPhrase || (isLearningEnglish ? defaultSource : defaultTarget),
        pronunciation: pronunciation || defaultPronunciation,
        meaning: meaning.trim() || fallbackMeaning,
        culturalContext: culturalContext.trim() || fallbackCulturalContext,
        examples: examples.trim() || fallbackExamples,
        grammarTip: grammarTip.trim() || fallbackGrammarTip,
        vocabulary: vocabulary.trim() || fallbackVocabulary,
        practice: {
            question: practiceQuestion || fallbackQuestion,
            options: (practiceOptions.length === 4) ? practiceOptions : fallbackOptions,
            correctAnswer: (correctAnswer >= 0 && practiceOptions.length === 4) ? correctAnswer : 1
        },
        timestamp: new Date().toISOString()
    };
}

// Legacy function for backwards compatibility
function parseWordOfDay(text) {
    return parseLearningContent(text, 'romantic', 'beginner');
}

// Display enhanced learning content
function displayLearningContent(contentData) {
    const wordDisplay = document.getElementById('wordDisplay');
    if (!wordDisplay) return;

    const currentLang = getCurrentLang();
    const categoryInfo = LEARNING_CATEGORIES[contentData.category] || LEARNING_CATEGORIES.romantic;
    const difficultyInfo = DIFFICULTY_LEVELS[contentData.difficulty] || DIFFICULTY_LEVELS.beginner;

    const html = `
        <!-- Progress indicator -->
        <div class="learning-progress">
            <div class="progress-stats">
                <span>${categoryInfo.icon} ${categoryInfo.name[currentLang]}</span>
                <span style="color: ${difficultyInfo.color}">${difficultyInfo.name[currentLang]}</span>
            </div>
        </div>

        <!-- Main phrase display -->
        <div class="word-header">
            <div class="word-phrases">
                <div class="word-phrase" data-lang="source">
                    <div class="phrase-text">${contentData.sourcePhrase || contentData.englishPhrase}</div>
                    <div class="phrase-lang">${contentData.isLearningEnglish ? 'Русский' : 'English'} ${currentLang === 'ru' ? '(знаю)' : '(I know)'}</div>
                </div>
                <div class="word-divider">⟷</div>
                <div class="word-phrase" data-lang="target">
                    <div class="phrase-text">${contentData.targetPhrase || contentData.russianPhrase}</div>
                    <div class="phrase-lang">${contentData.isLearningEnglish ? 'English' : 'Русский'} ${currentLang === 'ru' ? '(изучаю)' : '(learning)'}</div>
                    ${contentData.pronunciation ? `<div class="phrase-pronunciation">[${contentData.pronunciation}]</div>` : ''}
                </div>
            </div>

            <!-- Action buttons -->
            <div class="learning-actions">
                <button class="learning-btn primary" id="playSourceBtn">
                    🔊 <span>${currentLang === 'ru' ? 'Воспроизвести знакомое' : 'Play Known'}</span>
                </button>
                <button class="learning-btn primary" id="playTargetBtn">
                    🔊 <span>${currentLang === 'ru' ? 'Воспроизвести изучаемое' : 'Play Learning'}</span>
                </button>
                <button class="learning-btn" id="savePhraseBtn">
                    💾 <span>${currentLang === 'ru' ? 'Сохранить фразу' : 'Save Phrase'}</span>
                </button>
            </div>
        </div>

        <!-- Learning sections -->
        <div class="word-section">
            <h3 class="section-title">💡 Meaning</h3>
            <p class="section-content">${contentData.meaning}</p>
        </div>

        <div class="word-section">
            <h3 class="section-title">🌍 Cultural Context</h3>
            <p class="section-content">${contentData.culturalContext}</p>
        </div>

        <div class="word-section">
            <h3 class="section-title">📝 Examples</h3>
            <p class="section-content examples">${contentData.examples.replace(/\n/g, '<br>')}</p>
        </div>

        ${contentData.grammarTip ? `
        <div class="word-section">
            <h3 class="section-title">📚 Grammar Tip</h3>
            <p class="section-content">${contentData.grammarTip}</p>
        </div>
        ` : ''}

        ${contentData.vocabulary ? `
        <div class="word-section">
            <h3 class="section-title">🔤 Vocabulary</h3>
            <p class="section-content examples">${contentData.vocabulary.replace(/\n/g, '<br>')}</p>
        </div>
        ` : ''}

        <!-- Practice exercise -->
        ${contentData.practice ? `
        <div class="practice-exercise">
            <h3 class="section-title">🎯 Practice Quiz</h3>
            <div class="exercise-question">${contentData.practice.question}</div>
            <div class="exercise-options" id="practiceOptions">
                ${contentData.practice.options.map((option, index) =>
                    `<div class="exercise-option" data-index="${index}">${option}</div>`
                ).join('')}
            </div>
        </div>
        ` : ''}
    `;

    wordDisplay.innerHTML = html;

    // Setup event listeners for the new interactive elements
    setupLearningInteractions(contentData);
}

// Legacy function for backwards compatibility
function displayWordOfDay(wordData) {
    displayLearningContent(wordData);
}

// Setup interactive learning features
function setupLearningInteractions(contentData) {
    // Audio playback buttons with adaptive language logic
    const playSourceBtn = document.getElementById('playSourceBtn');
    const playTargetBtn = document.getElementById('playTargetBtn');
    const savePhraseBtn = document.getElementById('savePhraseBtn');

    const sourceLang = contentData.isLearningEnglish ? 'ru-RU' : 'en-US';
    const targetLang = contentData.isLearningEnglish ? 'en-US' : 'ru-RU';

    if (playSourceBtn) {
        playSourceBtn.addEventListener('click', () => {
            playText(contentData.sourcePhrase || contentData.englishPhrase, sourceLang);
        });
    }

    if (playTargetBtn) {
        playTargetBtn.addEventListener('click', () => {
            playText(contentData.targetPhrase || contentData.russianPhrase, targetLang);
        });
    }

    if (savePhraseBtn) {
        savePhraseBtn.addEventListener('click', () => {
            saveLearningPhrase(contentData);
        });
    }

    // Practice exercise interaction
    const practiceOptions = document.querySelectorAll('.exercise-option');
    practiceOptions.forEach((option, index) => {
        option.addEventListener('click', () => {
            handlePracticeAnswer(index, contentData.practice.correctAnswer, practiceOptions);
        });
    });
}

// Play text using speech synthesis
function playText(text, language) {
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.8;

    const voices = window.speechSynthesis.getVoices();
    const targetVoice = voices.find(voice => voice.lang.startsWith(language.split('-')[0]));
    if (targetVoice) {
        utterance.voice = targetVoice;
    }

    window.speechSynthesis.speak(utterance);
}

// Save learning content as a phrase
function saveLearningPhrase(contentData) {
    const currentLang = getCurrentLang();

    const phrase = {
        original: contentData.sourcePhrase || contentData.englishPhrase,
        translation: contentData.targetPhrase || contentData.russianPhrase,
        sourceLang: contentData.isLearningEnglish ? 'Russian' : 'English',
        targetLang: contentData.isLearningEnglish ? 'English' : 'Russian',
        context: `${currentLang === 'ru' ? 'Изучение' : 'Learning'}: ${contentData.category} (${contentData.difficulty})`
    };

    savePhrase(phrase);

    const message = currentLang === 'ru' ? 'Фраза сохранена!' : 'Phrase saved!';
    showError(`✅ ${message}`);
}

// Handle practice exercise answers
function handlePracticeAnswer(selectedIndex, correctIndex, options) {
    options.forEach((option, index) => {
        option.style.pointerEvents = 'none'; // Disable further clicks

        if (index === correctIndex) {
            option.classList.add('correct');
        } else if (index === selectedIndex && index !== correctIndex) {
            option.classList.add('incorrect');
        }
    });

    // Show feedback
    setTimeout(() => {
        const currentLang = getCurrentLang();
        if (selectedIndex === correctIndex) {
            const message = currentLang === 'ru' ? 'Правильно! Отлично!' : 'Correct! Well done!';
            showError(`🎉 ${message}`);
        } else {
            const message = currentLang === 'ru' ?
                'Не совсем так. Правильный ответ выделен зелёным.' :
                'Not quite right. The correct answer is highlighted in green.';
            showError(`❌ ${message}`);
        }
    }, 500);
}

// Enhanced loading with categories
async function loadWordOfDayPage(category = null, difficulty = null) {
    const wordDisplay = document.getElementById('wordDisplay');
    if (!wordDisplay) return;

    // Add category selection interface
    if (!category) {
        displayCategorySelection();
        return;
    }

    // Show loading state
    showLearningLoading(wordDisplay);

    try {
        const contentData = await generateLearningContent(category, difficulty || 'beginner');
        saveLearningContent(contentData);
        displayLearningContent(contentData);
    } catch (error) {
        wordDisplay.innerHTML = `<div class="word-loading">❌ ${error.message}</div>`;
    }
}

// Display category selection interface
function displayCategorySelection() {
    const wordDisplay = document.getElementById('wordDisplay');
    if (!wordDisplay) return;

    const currentLang = getCurrentLang();

    const learningDirection = currentLang === 'ru' ?
        'Выберите тему изучения английского' : 'Choose Learning Topic';

    const howItWorksTitle = currentLang === 'ru' ? 'Как это работает' : 'How it works';
    const howItWorksContent = currentLang === 'ru' ?
        `Выберите категорию выше, чтобы получить персонализированный контент для изучения:
        <br>• Интерактивные фразы с аудио
        <br>• Культурный контекст и примеры
        <br>• Грамматические советы и словарь
        <br>• Упражнения для проверки знаний` :
        `Choose a category above to get personalized learning content with:
        <br>• Interactive phrases with audio
        <br>• Cultural context and examples
        <br>• Grammar tips and vocabulary
        <br>• Practice exercises to test your knowledge`;

    const html = `
        <div class="learning-progress">
            <div class="progress-stats">
                <span>📚 ${learningDirection}</span>
            </div>
        </div>

        <div class="learning-categories">
            ${Object.entries(LEARNING_CATEGORIES).map(([key, category]) => `
                <div class="category-btn" data-category="${key}">
                    <span class="category-icon">${category.icon}</span>
                    <span class="category-name">${category.name[currentLang]}</span>
                </div>
            `).join('')}
        </div>

        <div class="word-section">
            <h3 class="section-title">💡 ${howItWorksTitle}</h3>
            <p class="section-content">
                ${howItWorksContent}
            </p>
        </div>
    `;

    wordDisplay.innerHTML = html;

    // Setup category selection
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            loadWordOfDayPage(category, 'beginner');
        });
    });
}

// Show enhanced loading state
function showLearningLoading(container) {
    container.innerHTML = `
        <div class="learning-skeleton">
            <div class="skeleton-line title"></div>
            <div class="skeleton-line content"></div>
            <div class="skeleton-line content"></div>
            <div class="skeleton-line short"></div>
        </div>
    `;
}

// Setup refresh word button with enhanced functionality
function setupRefreshWord() {
    const refreshBtn = document.getElementById('refreshWord');

    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            // Show category selection for new content
            displayCategorySelection();
        });
    }
}

// Storage functions for learning content
function saveLearningContent(contentData) {
    const data = {
        ...contentData,
        date: new Date().toDateString()
    };
    localStorage.setItem(STORAGE_KEYS.lastWordOfDay, JSON.stringify(data));
}

function getLastLearningContent() {
    const stored = localStorage.getItem(STORAGE_KEYS.lastWordOfDay);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            return null;
        }
    }
    return null;
}

// Add pronunciation display styles
function addPronunciationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .phrase-pronunciation {
            font-size: 0.75rem;
            color: #b89dd1;
            font-style: italic;
            margin-top: 4px;
            opacity: 0.8;
        }
    `;
    document.head.appendChild(style);
}

// Initialize learning system
function initLearningSystem() {
    addPronunciationStyles();

    // Initialize with category selection on first load
    const lastContent = getLastLearningContent();
    if (lastContent && lastContent.date === new Date().toDateString()) {
        displayLearningContent(lastContent);
    } else {
        displayCategorySelection();
    }
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateLearningContent,
        displayLearningContent,
        loadWordOfDayPage,
        setupRefreshWord,
        initLearningSystem,
        LEARNING_CATEGORIES,
        DIFFICULTY_LEVELS,
        // Legacy exports for backwards compatibility
        generateWordOfDay: generateLearningContent,
        displayWordOfDay: displayLearningContent
    };
}