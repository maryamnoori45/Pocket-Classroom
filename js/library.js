import { loadIndex, saveIndex, loadCap, saveCap, loadProg, timeAgo, generateId, validateCapsule } from './storage.js';
import { showNotification, getTranslation, escapeHtml } from './main.js';

let currentCapsules = [];

// DOM elements
const $ = (selector) => document.querySelector(selector);
const capsulesGrid = $('#capsulesGrid');
const emptyState = $('#emptyState');
const importFileInput = $('#importFileInput');

// Initialize library view
export function initLibrary() {
    renderCapsules();
    setupEventListeners();
}

// Render capsules grid
export function renderCapsules() {
    console.log('Rendering capsules...');
    
    try {
        currentCapsules = loadIndex();
        console.log('Loaded capsules:', currentCapsules);
        
        if (!currentCapsules || currentCapsules.length === 0) {
            capsulesGrid.style.display = 'none';
            emptyState.style.display = 'block';
            console.log('No capsules found, showing empty state');
            return;
        }
        
        capsulesGrid.style.display = 'grid';
        emptyState.style.display = 'none';
        
        capsulesGrid.innerHTML = '';
        
        currentCapsules.forEach((capsule, index) => {
            try {
                const progress = loadProg(capsule.id);
                const capsuleFull = loadCap(capsule.id);
                
                if (!capsuleFull) {
                    console.warn('Capsule data not found for:', capsule.id);
                    return;
                }
                
                const knownCount = progress.knownFlashcards ? progress.knownFlashcards.length : 0;
                const totalFlashcards = capsuleFull.flashcards ? capsuleFull.flashcards.length : 0;
                const hasQuiz = capsuleFull.quiz && capsuleFull.quiz.length > 0;
                const quizScore = progress.bestScore || 0;
                
                
                const flashcardProgress = totalFlashcards > 0 ? (knownCount / totalFlashcards) * 100 : 0;
                const isComplete = flashcardProgress === 100 && (!hasQuiz || quizScore >= 80);
                
                const card = document.createElement('div');
                card.className = 'capsule-card';
                card.style.animationDelay = `${index * 0.1}s`;
                card.innerHTML = `
                    <div class="capsule-card-content">
                        <h3 class="capsule-card-title">${escapeHtml(capsule.title)}</h3>
                        
                        <div class="capsule-card-meta">
                            <span class="capsule-badge capsule-badge-subject">${escapeHtml(capsule.subject || 'General')}</span>
                            <span class="capsule-badge capsule-badge-level">${escapeHtml(capsule.level)}</span>
                        </div>
                        
                        <div class="capsule-card-time">
                            <i class="fas fa-clock"></i>
                            Updated ${timeAgo(capsule.updatedAt)}
                        </div>
                        
                        ${totalFlashcards > 0 ? `
                            <div class="capsule-progress">
                                <div class="progress-label">
                                    <span>Flashcards Progress</span>
                                    <span>${Math.round(flashcardProgress)}%</span>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar ${isComplete ? 'progress-bar-success' : ''}" 
                                         style="width: ${flashcardProgress}%"></div>
                                </div>
                                <small class="text-muted">${knownCount}/${totalFlashcards} known</small>
                            </div>
                        ` : ''}
                        
                        ${hasQuiz ? `
                            <div class="capsule-progress">
                                <div class="progress-label">
                                    <span>Best Quiz Score</span>
                                    <span>${quizScore}%</span>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar progress-bar-info" style="width: ${quizScore}%"></div>
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="capsule-card-actions">
                            <button class="btn btn-primary-glow learn-btn" data-id="${capsule.id}">
                                <i class="fas fa-brain"></i>
                                Learn
                            </button>
                            <button class="btn btn-outline-glow edit-btn" data-id="${capsule.id}">
                                <i class="fas fa-edit"></i>
                                Edit
                            </button>
                            <button class="btn btn-outline-glow export-btn" data-id="${capsule.id}">
                                <i class="fas fa-file-export"></i>
                                Export
                            </button>
                            <button class="btn btn-outline-glow delete-btn" data-id="${capsule.id}">
                                <i class="fas fa-trash"></i>
                                Delete
                            </button>
                        </div>
                    </div>
                `;
                
                capsulesGrid.appendChild(card);
                console.log('Capsule card rendered:', capsule.title);
                
            } catch (error) {
                console.error('Error rendering capsule:', capsule.id, error);
            }
        });
        
        console.log('Capsules rendering completed');
        
    } catch (error) {
        console.error('Error in renderCapsules:', error);
        capsulesGrid.style.display = 'none';
        emptyState.style.display = 'block';
    }
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up library event listeners');
    
    // New capsule button
    $('#newCapsuleBtn').addEventListener('click', () => {
        console.log('New capsule button clicked');
        window.dispatchEvent(new CustomEvent('viewChange', { detail: 'author' }));
        window.dispatchEvent(new CustomEvent('editCapsule', { detail: null }));
    });
    
    $('#emptyNewCapsuleBtn').addEventListener('click', () => {
        console.log('Empty state new capsule button clicked');
        window.dispatchEvent(new CustomEvent('viewChange', { detail: 'author' }));
        window.dispatchEvent(new CustomEvent('editCapsule', { detail: null }));
    });
    
    // Import button
    $('#importJsonBtn').addEventListener('click', () => {
        console.log('Import button clicked');
        importFileInput.click();
    });
    
    // File input change
    importFileInput.addEventListener('change', handleFileImport);
    
    // Event delegation for capsule actions
    capsulesGrid.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        
        const capsuleId = target.dataset.id;
        console.log('Capsule action clicked:', target.className, capsuleId);
        
        if (target.classList.contains('learn-btn')) {
            window.dispatchEvent(new CustomEvent('viewChange', { detail: 'learn' }));
            window.dispatchEvent(new CustomEvent('selectCapsule', { detail: capsuleId }));
        } else if (target.classList.contains('edit-btn')) {
            window.dispatchEvent(new CustomEvent('viewChange', { detail: 'author' }));
            window.dispatchEvent(new CustomEvent('editCapsule', { detail: capsuleId }));
        } else if (target.classList.contains('export-btn')) {
            exportCapsule(capsuleId);
        } else if (target.classList.contains('delete-btn')) {
            deleteCapsule(capsuleId);
        }
    });
    
    console.log('Library event listeners setup complete');
}

// Export capsule as JSON
function exportCapsule(id) {
    console.log('Exporting capsule:', id);
    
    const capsule = loadCap(id);
    if (!capsule) {
        showNotification(getTranslation('importError'), 'error');
        return;
    }
    
    try {
        const dataStr = JSON.stringify(capsule, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${capsule.meta.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showNotification(getTranslation('capsuleExported'), 'success');
        console.log('Capsule exported successfully');
    } catch (error) {
        console.error('Export error:', error);
        showNotification(getTranslation('importError'), 'error');
    }
}

// Delete capsule
function deleteCapsule(id) {
    console.log('Deleting capsule:', id);
    
    if (!confirm('Are you sure you want to delete this capsule?')) {
        return;
    }
    
    try {
        const index = loadIndex();
        const updatedIndex = index.filter(capsule => capsule.id !== id);
        
        if (saveIndex(updatedIndex)) {
            localStorage.removeItem(`pc_capsule_${id}`);
            localStorage.removeItem(`pc_progress_${id}`);
            renderCapsules();
            showNotification(getTranslation('capsuleDeleted'), 'success');
            console.log('Capsule deleted successfully');
        } else {
            throw new Error('Failed to save index');
        }
    } catch (error) {
        console.error('Delete error:', error);
        showNotification('Error deleting capsule', 'error');
    }
}

// Handle file import
function handleFileImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    console.log('Importing file:', file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedData = JSON.parse(event.target.result);
            console.log('Imported data:', importedData);
            
            // Validate imported capsule
            const validationError = validateCapsule(importedData);
            if (validationError) {
                throw new Error(validationError);
            }
            
            // Generate new ID to avoid collisions
            const newId = generateId();
            importedData.id = newId;
            importedData.meta.createdAt = importedData.meta.createdAt || new Date().toISOString();
            importedData.meta.updatedAt = new Date().toISOString();
            
            // Save capsule
            if (!saveCap(importedData)) {
                throw new Error('Failed to save capsule');
            }
            
            // Update index
            const index = loadIndex();
            index.push({
                id: newId,
                title: importedData.meta.title,
                subject: importedData.meta.subject,
                level: importedData.meta.level,
                updatedAt: importedData.meta.updatedAt
            });
            
            if (saveIndex(index)) {
                // Reset file input
                e.target.value = '';
                renderCapsules();
                showNotification(getTranslation('capsuleImported'), 'success');
                console.log('Capsule imported successfully');
            } else {
                throw new Error('Failed to update index');
            }
            
        } catch (error) {
            console.error('Import error:', error);
            showNotification(`${getTranslation('importError')}: ${error.message}`, 'error');
        }
    };
    
    reader.onerror = () => {
        showNotification(`${getTranslation('importError')}: File reading failed`, 'error');
    };
    
    reader.readAsText(file);
}

// Global function for refresh
window.refreshLibrary = renderCapsules;