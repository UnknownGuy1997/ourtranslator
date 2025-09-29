// Main initialization file - ties everything together

// Initialize the entire application
function initApp() {
    console.log('Initializing translator app...');
    
    // Initialize UI (menu, navigation, language)
    initUI();
    
    // Setup context toggle
    setupContextToggle();
    
    // Setup translator functionality
    setupTranslator();
    
    // Setup reverse translation
    setupReverseTranslation();
    
    // Initialize additional features
    initFeatures();
    
    // Setup word of day refresh button
    setupRefreshWord();

    // Initialize enhanced learning system
    if (typeof initLearningSystem === 'function') {
        initLearningSystem();
    }

    // Apply animation settings
    applyAnimationSettings();

    // Initialize theme system
    initThemeSystem();

    // Initialize API management
    initApiManagement();

    // Update reverse button based on settings
    updateReverseButton();
    
    console.log('App initialized successfully!');
}

// Run when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    // DOM already loaded
    initApp();
}