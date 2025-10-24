import { loadTheme, saveTheme, loadLanguage, saveLanguage } from './storage.js';
import { initLibrary } from './library.js';
import { initAuthor, loadCapsuleForEdit } from './author.js';
import { initLearn } from './learn.js';

// DOM elements
const $ = (selector) => document.querySelector(selector);

// Translation dictionary
const translations = {
    en: {
        appTitle: "Pocket Classroom",
        language: "FA",
        library: "Library",
        author: "Author",
        learn: "Learn",
        myCapsules: "My Learning Capsules",
        newCapsule: "New Capsule",
        import: "Import JSON",
        noCapsules: "No learning capsules yet",
        createFirst: "Create your first capsule to get started!",
        createCapsule: "Create New Capsule",
        authorCapsule: "Author Capsule",
        cancel: "Cancel",
        saveCapsule: "Save Capsule",
        basicInfo: "Basic Information",
        title: "Title",
        subject: "Subject",
        level: "Level",
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
        description: "Description",
        notes: "Notes",
        addNote: "Add Note",
        notesPlaceholder: "Enter your notes, one per line...",
        flashcards: "Flashcards",
        addFlashcard: "Add Flashcard",
        quiz: "Quiz Questions",
        addQuestion: "Add Question",
        learnMode: "Learn Mode",
        selectCapsule: "Select a capsule...",
        export: "Export",
        searchNotes: "Search notes...",
        clickToFlip: "Click to flip",
        previous: "Previous",
        next: "Next",
        markKnown: "Mark Known",
        markUnknown: "Mark Unknown",
        selectToLearn: "Select a capsule to start learning",
        notification: "Notification",
        learn: "Learn",
        edit: "Edit",
        delete: "Delete",
        requiredField: "This field is required",
        atLeastOneContent: "Please add at least some notes, flashcards, or quiz questions",
        capsuleSaved: "Capsule saved successfully",
        capsuleDeleted: "Capsule deleted successfully",
        capsuleExported: "Capsule exported successfully",
        capsuleImported: "Capsule imported successfully",
        importError: "Error importing capsule",
        allFlashcardsCompleted: "All flashcards completed!",
        greatJob: "Great job!",
        flashcardMarkedKnown: "Flashcard marked as known",
        quizResults: "Quiz Results",
        youScored: "You scored",
        bestScore: "Best score",
        keyboardShortcuts: "Keyboard Shortcuts",
        flipFlashcard: "Flip flashcard",
        navigateFlashcards: "Navigate flashcards",
        switchTabs: "Switch between tabs",
        choices: "Choices",
        correctAnswer: "Correct Answer",
        explanation: "Explanation",
        optional: "Optional",
        libraryDesc: "Create and manage your learning capsules",
        authorDesc: "Create amazing learning content",
        learnDesc: "Study and test your knowledge"
    },
    fa: {
        appTitle: "کلاس درس جیبی",
        language: "EN",
        library: "کتابخانه",
        author: "نویسنده",
        learn: "یادگیری",
        myCapsules: "کپسول‌های یادگیری من",
        newCapsule: "کپسول جدید",
        import: "ورود JSON",
        noCapsules: "هنوز کپسول یادگیری ندارید",
        createFirst: "برای شروع، اولین کپسول خود را ایجاد کنید!",
        createCapsule: "ایجاد کپسول جدید",
        authorCapsule: "نویسنده کپسول",
        cancel: "انصراف",
        saveCapsule: "ذخیره کپسول",
        basicInfo: "اطلاعات پایه",
        title: "عنوان",
        subject: "موضوع",
        level: "سطح",
        beginner: "مبتدی",
        intermediate: "متوسط",
        advanced: "پیشرفته",
        description: "توضیحات",
        notes: "یادداشت‌ها",
        addNote: "افزودن یادداشت",
        notesPlaceholder: "یادداشت‌های خود را وارد کنید، هر خط یک یادداشت...",
        flashcards: "فلش کارت‌ها",
        addFlashcard: "افزودن فلش کارت",
        quiz: "سوالات آزمون",
        addQuestion: "افزودن سوال",
        learnMode: "حالت یادگیری",
        selectCapsule: "انتخاب کپسول...",
        export: "خروجی",
        searchNotes: "جستجو در یادداشت‌ها...",
        clickToFlip: "برای برگرداندن کلیک کنید",
        previous: "قبلی",
        next: "بعدی",
        markKnown: "علامت‌گذاری به عنوان بلد",
        markUnknown: "علامت‌گذاری به عنوان نابلد",
        selectToLearn: "یک کپسول برای شروع یادگیری انتخاب کنید",
        notification: "اعلان",
        learn: "یادگیری",
        edit: "ویرایش",
        delete: "حذف",
        requiredField: "این فیلد الزامی است",
        atLeastOneContent: "لطفاً حداقل چند یادداشت، فلش کارت یا سوال آزمون اضافه کنید",
        capsuleSaved: "کپسول با موفقیت ذخیره شد",
        capsuleDeleted: "کپسول با موفقیت حذف شد",
        capsuleExported: "کپسول با موفقیت صادر شد",
        capsuleImported: "کپسول با موفقیت وارد شد",
        importError: "خطا در وارد کردن کپسول",
        allFlashcardsCompleted: "همه فلش کارت‌ها تکمیل شد!",
        greatJob: "آفرین!",
        flashcardMarkedKnown: "فلش کارت به عنوان بلد علامت‌گذاری شد",
        quizResults: "نتایج آزمون",
        youScored: "امتیاز شما",
        bestScore: "بهترین امتیاز",
        keyboardShortcuts: "میانبرهای صفحه کلید",
        flipFlashcard: "برگرداندن فلش کارت",
        navigateFlashcards: "پیمایش فلش کارت‌ها",
        switchTabs: "تعویض بین تب‌ها",
        choices: "گزینه‌ها",
        correctAnswer: "پاسخ صحیح",
        explanation: "توضیح",
        optional: "اختیاری",
        libraryDesc: "ایجاد و مدیریت کپسول‌های یادگیری شما",
        authorDesc: "محتوای یادگیری فوق‌العاده ایجاد کنید",
        learnDesc: "مطالعه و آزمایش دانش خود"
    }
};

// Current language
let currentLanguage = 'en';

// Initialize application
function initApp() {
    console.log('Initializing Pocket Classroom...');
    setupTheme();
    setupLanguage();
    setupEventListeners();
    initLibrary();
    initAuthor();
    initLearn();
    
    // Show library view by default
    showView('library');
    console.log('Pocket Classroom initialized successfully');
}

// Setup theme
function setupTheme() {
    const savedTheme = loadTheme();
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggleButton(savedTheme);
    console.log('Theme setup:', savedTheme);
}

// Setup language
function setupLanguage() {
    const savedLanguage = loadLanguage();
    currentLanguage = savedLanguage;
    updateLanguageDirection();
    translatePage();
    updateLanguageToggleButton();
    console.log('Language setup:', savedLanguage);
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Navigation
    document.querySelectorAll('[data-view]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = e.target.closest('[data-view]').dataset.view;
            console.log('Navigation to view:', view);
            showView(view);
        });
    });
    
    // Theme toggle
    $('#themeToggle').addEventListener('click', toggleTheme);
    
    // Language toggle
    $('#languageToggle').addEventListener('click', toggleLanguage);
    
    // Global keyboard shortcuts
    document.addEventListener('keydown', handleGlobalShortcuts);
    
    // Global events
    window.addEventListener('viewChange', (e) => {
        console.log('View change event:', e.detail);
        showView(e.detail);
    });
    
    window.addEventListener('editCapsule', (e) => {
        console.log('Edit capsule event:', e.detail);
        loadCapsuleForEdit(e.detail);
        showView('author');
    });
    
    window.addEventListener('selectCapsule', (e) => {
        console.log('Select capsule event:', e.detail);
        const selector = $('#capsuleSelector');
        selector.value = e.detail;
        selector.dispatchEvent(new Event('change'));
        showView('learn');
    });
    
    window.addEventListener('exportCapsule', (e) => {
        console.log('Export capsule event:', e.detail);
        window.dispatchEvent(new CustomEvent('viewChange', { detail: 'library' }));
        setTimeout(() => {
            const exportBtn = document.querySelector(`.export-btn[data-id="${e.detail}"]`);
            if (exportBtn) exportBtn.click();
        }, 100);
    });
    
    console.log('Event listeners setup complete');
}

// Handle global keyboard shortcuts
function handleGlobalShortcuts(e) {
    // Don't trigger when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
    }
    
    // Ctrl/Cmd + S to save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        const saveBtn = $('#saveCapsuleBtn');
        if (saveBtn && !saveBtn.disabled) {
            console.log('Ctrl+S pressed - saving capsule');
            saveBtn.click();
        }
    }
    
    // Escape to cancel
    if (e.key === 'Escape') {
        const cancelBtn = $('#cancelEditBtn');
        if (cancelBtn) {
            console.log('Escape pressed - cancelling');
            cancelBtn.click();
        }
    }
    
    // Space to flip flashcard
    if (e.key === ' ' && $('#flashcardsTab').classList.contains('active')) {
        e.preventDefault();
        const flashcard = $('#flashcard');
        if (flashcard) {
            console.log('Space pressed - flipping flashcard');
            flashcard.classList.toggle('flipped');
        }
    }
}

// Show specific view
function showView(viewName) {
    console.log('Showing view:', viewName);
    
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
        view.style.display = 'none';
    });
    
    // Show selected view
    const targetView = $(`#${viewName}-view`);
    if (targetView) {
        targetView.style.display = 'block';
        setTimeout(() => targetView.classList.add('active'), 50);
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        const navLink = document.querySelector(`[data-view="${viewName}"]`);
        if (navLink) {
            navLink.classList.add('active');
        }
        
        // Refresh library if needed
        if (viewName === 'library') {
            setTimeout(() => {
                if (window.refreshLibrary) {
                    window.refreshLibrary();
                }
            }, 100);
        }
        
        console.log('View displayed:', viewName);
    } else {
        console.error('View not found:', viewName);
    }
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    console.log('Toggling theme from', currentTheme, 'to', newTheme);
    
    document.documentElement.setAttribute('data-theme', newTheme);
    saveTheme(newTheme);
    updateThemeToggleButton(newTheme);
    
    // Show notification
    const themeName = newTheme === 'light' ? 'Light' : 'Dark';
    showNotification(`${themeName} theme activated`, 'success');
}

// Update theme toggle button
function updateThemeToggleButton(theme) {
    const button = $('#themeToggle');
    const icon = button.querySelector('i');
    
    if (theme === 'light') {
        icon.className = 'fas fa-sun';
        button.title = 'Switch to dark mode';
    } else {
        icon.className = 'fas fa-moon';
        button.title = 'Switch to light mode';
    }
}

// Toggle language
function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'fa' : 'en';
    console.log('Toggling language to:', currentLanguage);
    
    saveLanguage(currentLanguage);
    updateLanguageDirection();
    translatePage();
    updateLanguageToggleButton();
    
    // Show notification
    const langName = currentLanguage === 'en' ? 'English' : 'Persian';
    showNotification(`Language changed to ${langName}`, 'success');
}

// Update language direction
function updateLanguageDirection() {
    document.documentElement.dir = currentLanguage === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLanguage;
    console.log('Language direction set to:', document.documentElement.dir);
}

// Translate the page
function translatePage() {
    console.log('Translating page to:', currentLanguage);
    
    const elements = document.querySelectorAll('[data-translate]');
    
    elements.forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[currentLanguage][key]) {
            element.textContent = translations[currentLanguage][key];
        }
    });
    
    // Translate placeholders
    const placeholderElements = document.querySelectorAll('[data-translate-placeholder]');
    placeholderElements.forEach(element => {
        const key = element.getAttribute('data-translate-placeholder');
        if (translations[currentLanguage][key]) {
            element.placeholder = translations[currentLanguage][key];
        }
    });
    
    // Update select options
    const levelSelect = $('#level');
    if (levelSelect) {
        Array.from(levelSelect.options).forEach(option => {
            const key = option.getAttribute('data-translate');
            if (key && translations[currentLanguage][key]) {
                option.textContent = translations[currentLanguage][key];
            }
        });
    }
    
    console.log('Page translation complete');
}

// Update language toggle button
function updateLanguageToggleButton() {
    const button = $('#languageToggle');
    const span = button.querySelector('span');
    
    if (currentLanguage === 'en') {
        span.textContent = 'FA';
        button.title = 'Switch to Persian';
    } else {
        span.textContent = 'EN';
        button.title = 'Switch to English';
    }
}

// Get translated text
export function getTranslation(key) {
    const translation = translations[currentLanguage][key] || key;
    return translation;
}

// Show notification
export function showNotification(message, type = 'info') {
    console.log('Showing notification:', message, type);
    
    const toast = $('#notificationToast');
    const toastMessage = $('#toastMessage');
    
    if (!toast || !toastMessage) {
        console.error('Toast elements not found');
        return;
    }
    
    // Set message and style
    toastMessage.textContent = message;
    toast.className = 'toast modern-toast';
    
    // Add type-specific styling
    const header = toast.querySelector('.toast-header');
    if (header) {
        header.className = 'toast-header';
        
        switch (type) {
            case 'success':
                header.style.background = 'linear-gradient(135deg, var(--accent), var(--accent-dark))';
                break;
            case 'error':
                header.style.background = 'linear-gradient(135deg, var(--danger), var(--danger-dark))';
                break;
            case 'warning':
                header.style.background = 'linear-gradient(135deg, var(--warning), var(--warning-dark))';
                break;
            default:
                header.style.background = 'linear-gradient(135deg, var(--primary), var(--primary-dark))';
        }
    }
    
    // Show toast
    try {
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    } catch (error) {
        console.error('Error showing toast:', error);
    }
}

// Utility function to escape HTML
export function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);