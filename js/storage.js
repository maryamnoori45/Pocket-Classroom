// Storage keys
export const IDX_KEY = 'pc_capsules_index';
export const CAP_KEY = id => `pc_capsule_${id}`;
export const PROG_KEY = id => `pc_progress_${id}`;
export const THEME_KEY = 'pc_theme';
export const LANGUAGE_KEY = 'pc_language';

// Index management
export const loadIndex = () => {
    try {
        const data = localStorage.getItem(IDX_KEY);
        console.log('Loading index from storage:', data);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading index:', error);
        return [];
    }
};

export const saveIndex = (idx) => {
    try {
        console.log('Saving index to storage:', idx);
        localStorage.setItem(IDX_KEY, JSON.stringify(idx));
        return true;
    } catch (error) {
        console.error('Error saving index:', error);
        return false;
    }
};

// Capsule management
export const loadCap = (id) => {
    try {
        const data = localStorage.getItem(CAP_KEY(id));
        console.log(`Loading capsule ${id}:`, data ? 'Found' : 'Not found');
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading capsule:', error);
        return null;
    }
};

export const saveCap = (cap) => {
    try {
        if (!cap || !cap.id) {
            throw new Error('Invalid capsule data');
        }
        console.log('Saving capsule:', cap.id, cap.meta.title);
        localStorage.setItem(CAP_KEY(cap.id), JSON.stringify(cap));
        return true;
    } catch (error) {
        console.error('Error saving capsule:', error);
        return false;
    }
};

// Progress management
export const loadProg = (id) => {
    try {
        const data = localStorage.getItem(PROG_KEY(id));
        return data ? JSON.parse(data) : { bestScore: 0, knownFlashcards: [] };
    } catch (error) {
        console.error('Error loading progress:', error);
        return { bestScore: 0, knownFlashcards: [] };
    }
};

export const saveProg = (id, p) => {
    try {
        localStorage.setItem(PROG_KEY(id), JSON.stringify(p));
        return true;
    } catch (error) {
        console.error('Error saving progress:', error);
        return false;
    }
};

// Theme management
export const loadTheme = () => {
    const theme = localStorage.getItem(THEME_KEY) || 'dark';
    console.log('Loading theme:', theme);
    return theme;
};

export const saveTheme = (theme) => {
    console.log('Saving theme:', theme);
    localStorage.setItem(THEME_KEY, theme);
};

// Language management
export const loadLanguage = () => {
    const lang = localStorage.getItem(LANGUAGE_KEY) || 'en';
    console.log('Loading language:', lang);
    return lang;
};

export const saveLanguage = (language) => {
    console.log('Saving language:', language);
    localStorage.setItem(LANGUAGE_KEY, language);
};

// Utility functions
export const generateId = () => {
    const id = 'cap_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    console.log('Generated ID:', id);
    return id;
};

export const timeAgo = (isoString) => {
    if (!isoString) return 'Unknown';
    
    try {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        
        return date.toLocaleDateString();
    } catch (error) {
        console.error('Error formatting time:', error);
        return 'Unknown';
    }
};

// Validation functions
export const validateCapsule = (capsule) => {
    if (!capsule) return 'Capsule is null or undefined';
    if (!capsule.schema || capsule.schema !== 'pocket-classroom/v1') return 'Invalid schema';
    if (!capsule.meta || !capsule.meta.title || capsule.meta.title.trim() === '') return 'Title is required';
    if (!capsule.notes && !capsule.flashcards && !capsule.quiz) return 'At least one content type is required';
    return null;
};

// Clean up orphaned data
export const cleanupStorage = () => {
    try {
        const index = loadIndex();
        const indexIds = new Set(index.map(item => item.id));
        
        // Remove orphaned capsules
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('pc_capsule_')) {
                const id = key.replace('pc_capsule_', '');
                if (!indexIds.has(id)) {
                    localStorage.removeItem(key);
                    localStorage.removeItem(PROG_KEY(id));
                }
            }
        }
        
        return true;
    } catch (error) {
        console.error('Error cleaning up storage:', error);
        return false;
    }
};