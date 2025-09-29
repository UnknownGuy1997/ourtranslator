// Additional features: text-to-speech, copy, confidence indicator

// Show confidence indicator
function updateConfidenceIndicator(confidence) {
    const confidenceBadge = document.getElementById('confidenceBadge');
    if (!confidenceBadge) return;
    
    confidenceBadge.classList.add('visible');
    
    if (confidence >= 0.8) {
        confidenceBadge.textContent = '😊';
        confidenceBadge.title = 'High confidence';
    } else if (confidence >= 0.5) {
        confidenceBadge.textContent = '😐';
        confidenceBadge.title = 'Medium confidence';
    } else if (confidence > 0) {
        confidenceBadge.textContent = '😕';
        confidenceBadge.title = 'Low confidence - mixed languages?';
    } else {
        confidenceBadge.textContent = '';
        confidenceBadge.classList.remove('visible');
    }
}

// Setup copy button
function setupCopyButton() {
    const copyBtn = document.getElementById('copyBtn');
    
    if (copyBtn) {
        copyBtn.addEventListener('click', handleCopy);
    }
}

// Handle copy
async function handleCopy() {
    const resultText = document.getElementById('resultText');
    const copyBtn = document.getElementById('copyBtn');
    const copyBtnText = document.getElementById('copyBtnText');
    
    if (!resultText || !copyBtn) return;
    
    const text = resultText.textContent;
    
    try {
        await navigator.clipboard.writeText(text);
        copyBtn.classList.add('copied');
        
        const currentLang = getCurrentLang();
        copyBtnText.textContent = translations[currentLang].copiedText;
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtnText.textContent = translations[currentLang].copyBtnText;
        }, 2000);
    } catch (error) {
        showError('Failed to copy to clipboard');
    }
}

// Setup text-to-speech
function setupTextToSpeech() {
    const speakerBtn = document.getElementById('speakerBtn');
    
    if (speakerBtn) {
        speakerBtn.addEventListener('click', handleTextToSpeech);
    }
}

// Handle text-to-speech
function handleTextToSpeech() {
    const resultText = document.getElementById('resultText');
    const detectedLang = document.getElementById('detectedLang');

    if (!resultText || !resultText.textContent) return;

    const text = resultText.textContent.trim();
    if (!text) return;

    // Cancel any ongoing speech first
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        return;
    }

    const detectedLangText = detectedLang ? detectedLang.textContent : '';

    // Determine the language for speech based on what was detected
    let speechLang = 'en-US'; // default

    // Check what language was detected in the input
    if (detectedLangText.includes('Russian') || detectedLangText.includes('Русский')) {
        // Input was Russian, so translation result is in English
        speechLang = 'en-US';
    } else if (detectedLangText.includes('English') || detectedLangText.includes('Английский')) {
        // Input was English, so translation result is in Russian
        speechLang = 'ru-RU';
    } else {
        // Try to auto-detect from the text content itself
        const cyrillicCount = (text.match(/[а-яА-ЯЁё]/g) || []).length;
        const latinCount = (text.match(/[a-zA-Z]/g) || []).length;

        if (cyrillicCount > latinCount) {
            speechLang = 'ru-RU';
        } else {
            speechLang = 'en-US';
        }
    }

    // Create speech synthesis utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang;
    utterance.rate = 0.8; // Slightly slower for clarity
    utterance.volume = 0.9;

    // Wait for voices to load, then find appropriate voice
    const speakWithVoice = () => {
        const voices = window.speechSynthesis.getVoices();

        if (voices.length > 0) {
            // Find a voice for the target language
            let targetVoice = voices.find(voice => voice.lang === speechLang);

            // Fallback: find any voice that starts with the language code
            if (!targetVoice) {
                const langCode = speechLang.split('-')[0];
                targetVoice = voices.find(voice => voice.lang.startsWith(langCode));
            }

            // Prefer native/local voices over remote ones
            if (targetVoice) {
                utterance.voice = targetVoice;
            } else if (speechLang === 'ru-RU') {
                // Fallback for Russian - try to find any Russian voice
                const russianVoice = voices.find(voice =>
                    voice.lang.includes('ru') ||
                    voice.name.toLowerCase().includes('russian') ||
                    voice.name.toLowerCase().includes('русский')
                );
                if (russianVoice) utterance.voice = russianVoice;
            }
        }

        // Add event handlers for better UX
        const speakerBtn = document.getElementById('speakerBtn');

        utterance.onstart = () => {
            console.log('Speech started');
            if (speakerBtn) {
                speakerBtn.style.color = '#d4a5c7';
                speakerBtn.style.transform = 'scale(1.1)';
            }
        };

        utterance.onerror = (event) => {
            console.error('Speech error:', event.error);
            if (speakerBtn) {
                speakerBtn.style.color = '';
                speakerBtn.style.transform = '';
            }
            if (event.error === 'network') {
                showError('Speech synthesis failed - network error');
            } else if (event.error === 'not-allowed') {
                showError('Speech not allowed - please check permissions');
            } else {
                showError(`Speech error: ${event.error}`);
            }
        };

        utterance.onend = () => {
            console.log('Speech ended');
            if (speakerBtn) {
                speakerBtn.style.color = '';
                speakerBtn.style.transform = '';
            }
        };

        // Speak the text
        window.speechSynthesis.speak(utterance);
    };

    // Check if voices are already loaded
    if (window.speechSynthesis.getVoices().length > 0) {
        speakWithVoice();
    } else {
        // Wait for voices to load
        window.speechSynthesis.onvoiceschanged = speakWithVoice;
        // Fallback timeout in case onvoiceschanged doesn't fire
        setTimeout(speakWithVoice, 100);
    }
}

// Load voices (needed for some browsers)
function loadVoices() {
    // Load voices when they're available
    if ('speechSynthesis' in window) {
        // Force load voices immediately
        window.speechSynthesis.getVoices();

        // Set up voice change handler
        window.speechSynthesis.onvoiceschanged = () => {
            const voices = window.speechSynthesis.getVoices();
            console.log('Available voices:', voices.length);

            // Log available Russian and English voices for debugging
            const russianVoices = voices.filter(v => v.lang.startsWith('ru'));
            const englishVoices = voices.filter(v => v.lang.startsWith('en'));
            console.log('Russian voices:', russianVoices.length);
            console.log('English voices:', englishVoices.length);
        };

        // Trigger voices loading on some browsers
        if (window.speechSynthesis.getVoices().length === 0) {
            setTimeout(() => {
                window.speechSynthesis.getVoices();
            }, 100);
        }
    } else {
        console.warn('Speech synthesis not supported in this browser');
    }
}

// Setup save phrase button (can be added to result section)
function setupSavePhrase() {
    const resultSection = document.getElementById('resultSection');
    
    if (resultSection) {
        // Check if save button already exists
        let saveBtn = resultSection.querySelector('.save-phrase-btn');
        
        if (!saveBtn) {
            saveBtn = document.createElement('button');
            saveBtn.className = 'copy-btn save-phrase-btn';
            saveBtn.innerHTML = '<span>💾</span><span class="save-phrase-text">Save phrase</span>';
            
            const buttonGroup = resultSection.querySelector('.button-group');
            if (buttonGroup) {
                buttonGroup.appendChild(saveBtn);
            }
        }
        
        saveBtn.addEventListener('click', handleSavePhrase);
        updateSavePhraseText();
    }
}

// Handle save phrase
function handleSavePhrase() {
    const inputText = document.getElementById('inputText');
    const resultText = document.getElementById('resultText');
    const detectedLang = document.getElementById('detectedLang');
    const contextInput = document.getElementById('contextInput');
    
    if (!inputText || !resultText) return;
    
    const original = inputText.value.trim();
    const translation = resultText.textContent;
    const context = contextInput ? contextInput.value.trim() : '';
    
    // Extract languages from detected text
    let sourceLang = 'Unknown';
    let targetLang = 'Unknown';
    
    if (detectedLang) {
        const detectedText = detectedLang.textContent;
        if (detectedText.includes('Russian') || detectedText.includes('Русский')) {
            sourceLang = 'Russian';
            targetLang = 'English';
        } else {
            sourceLang = 'English';
            targetLang = 'Russian';
        }
    }
    
    const phrase = {
        original,
        translation,
        sourceLang,
        targetLang,
        context
    };
    
    savePhrase(phrase);
    
    const currentLang = getCurrentLang();
    showError(`✅ ${translations[currentLang].savePhrase || 'Phrase saved!'}`);
}

// Update save phrase button text based on language
function updateSavePhraseText() {
    const savePhraseBtns = document.querySelectorAll('.save-phrase-text');
    const currentLang = getCurrentLang();
    
    savePhraseBtns.forEach(btn => {
        btn.textContent = translations[currentLang].savePhrase || 'Save phrase';
    });
}

// Initialize all features
function initFeatures() {
    setupCopyButton();
    setupTextToSpeech();
    setupSavePhrase();
    loadVoices();
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        updateConfidenceIndicator,
        setupCopyButton,
        setupTextToSpeech,
        setupSavePhrase,
        initFeatures
    };
}