import { loadCap, saveCap, loadIndex, saveIndex, generateId } from './storage.js';
import { showNotification, getTranslation, escapeHtml } from './main.js';

let currentCapsuleId = null;

// DOM elements
const $ = (selector) => document.querySelector(selector);

// Initialize author view
export function initAuthor() {
    setupEventListeners();
    console.log('Author view initialized');
}

// Load capsule for editing
export function loadCapsuleForEdit(id) {
    console.log('Loading capsule for edit:', id);
    
    if (id) {
        // Edit existing capsule
        const capsule = loadCap(id);
        if (capsule) {
            currentCapsuleId = id;
            populateForm(capsule);
            showNotification('Capsule loaded for editing', 'success');
        } else {
            showNotification('Capsule not found', 'error');
            window.dispatchEvent(new CustomEvent('viewChange', { detail: 'library' }));
        }
    } else {
        // Create new capsule
        currentCapsuleId = null;
        resetForm();
        console.log('New capsule form ready');
    }
}

// Populate form with capsule data
function populateForm(capsule) {
    console.log('Populating form with capsule:', capsule);
    
    const meta = capsule.meta;
    
    $('#title').value = meta.title || '';
    $('#subject').value = meta.subject || '';
    $('#level').value = meta.level || 'Beginner';
    $('#description').value = meta.desc || '';
    
    // Populate notes
    $('#notesText').value = capsule.notes ? capsule.notes.join('\n') : '';
    
    // Populate flashcards
    const flashcardsEditor = $('#flashcardsEditor');
    flashcardsEditor.innerHTML = '';
    if (capsule.flashcards && capsule.flashcards.length > 0) {
        capsule.flashcards.forEach(card => {
            addFlashcardRow(card.front, card.back);
        });
    } else {
        addFlashcardRow(); // Add one empty row
    }
    
    // Populate quiz
    const quizEditor = $('#quizEditor');
    quizEditor.innerHTML = '';
    if (capsule.quiz && capsule.quiz.length > 0) {
        capsule.quiz.forEach(q => {
            addQuestionRow(q.q, q.choices, q.answerIndex, q.explain);
        });
    } else {
        addQuestionRow(); // Add one empty question
    }
    
    console.log('Form populated successfully');
}

// Reset form to empty state
function resetForm() {
    $('#capsuleForm').reset();
    $('#flashcardsEditor').innerHTML = '';
    $('#quizEditor').innerHTML = '';
    
    // Add initial empty rows
    addFlashcardRow();
    addQuestionRow();
    
    console.log('Form reset to empty state');
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up author event listeners');
    
    // Save button
    $('#saveCapsuleBtn').addEventListener('click', saveCapsule);
    
    // Cancel button
    $('#cancelEditBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to cancel? Unsaved changes will be lost.')) {
            window.dispatchEvent(new CustomEvent('viewChange', { detail: 'library' }));
        }
    });
    
    // Add flashcard button
    $('#addFlashcardBtn').addEventListener('click', () => {
        addFlashcardRow();
    });
    
    // Add question button
    $('#addQuestionBtn').addEventListener('click', () => {
        addQuestionRow();
    });
    
    // Add note button
    $('#addNoteBtn').addEventListener('click', () => {
        $('#notesText').focus();
    });
    
    console.log('Author event listeners setup complete');
}

// Add flashcard row
function addFlashcardRow(front = '', back = '') {
    const row = document.createElement('div');
    row.className = 'flashcard-row';
    row.innerHTML = `
        <div class="form-group flashcard-input">
            <label class="form-label">Front</label>
            <input type="text" class="form-control modern-input fc-front" value="${escapeHtml(front)}" 
                   placeholder="Enter front text">
        </div>
        <div class="form-group flashcard-input">
            <label class="form-label">Back</label>
            <input type="text" class="form-control modern-input fc-back" value="${escapeHtml(back)}" 
                   placeholder="Enter back text">
        </div>
        <div class="form-group">
            <button type="button" class="btn btn-outline-glow btnDel" title="Delete flashcard" style="margin-top: 1.75rem;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    row.querySelector('.btnDel').onclick = () => {
        if ($('#flashcardsEditor').children.length > 1) {
            row.remove();
        } else {
            showNotification('At least one flashcard is required', 'warning');
        }
    };
    
    $('#flashcardsEditor').appendChild(row);
    console.log('Flashcard row added');
}

// Add question row
function addQuestionRow(question = '', choices = ['', '', '', ''], answerIndex = 0, explanation = '') {
    const row = document.createElement('div');
    row.className = 'quiz-question-editor';
    row.innerHTML = `
        <div class="form-group">
            <label class="form-label">Question</label>
            <input type="text" class="form-control modern-input q-question" value="${escapeHtml(question)}" 
                   placeholder="Enter your question">
        </div>
        
        <div class="form-group">
            <label class="form-label">Choices</label>
            ${['A', 'B', 'C', 'D'].map((letter, index) => `
                <div class="input-group mb-2">
                    <span class="input-group-text">${letter}</span>
                    <input type="text" class="form-control modern-input q-choice" 
                           value="${escapeHtml(choices[index] || '')}" 
                           placeholder="Choice ${letter}">
                </div>
            `).join('')}
        </div>
        
        <div class="row g-3">
            <div class="col-md-6">
                <div class="form-group">
                    <label class="form-label">Correct Answer</label>
                    <select class="form-select modern-input q-answer">
                        <option value="0" ${answerIndex === 0 ? 'selected' : ''}>A</option>
                        <option value="1" ${answerIndex === 1 ? 'selected' : ''}>B</option>
                        <option value="2" ${answerIndex === 2 ? 'selected' : ''}>C</option>
                        <option value="3" ${answerIndex === 3 ? 'selected' : ''}>D</option>
                    </select>
                </div>
            </div>
            <div class="col-md-6">
                <div class="form-group">
                    <label class="form-label">Explanation (Optional)</label>
                    <input type="text" class="form-control modern-input q-explain" 
                           value="${escapeHtml(explanation || '')}" 
                           placeholder="Why this is correct">
                </div>
            </div>
        </div>
        
        <div class="mt-3">
            <button type="button" class="btn btn-outline-glow btnDelQ">
                <i class="fas fa-trash me-1"></i>
                Delete Question
            </button>
        </div>
    `;
    
    row.querySelector('.btnDelQ').onclick = () => {
        if ($('#quizEditor').children.length > 1) {
            row.remove();
        } else {
            showNotification('At least one question is required', 'warning');
        }
    };
    
    $('#quizEditor').appendChild(row);
    console.log('Question row added');
}

// Save capsule 
function saveCapsule() {
    console.log('Saving capsule...');
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Build capsule object
    const capsule = buildCapsuleObject();
    if (!capsule) {
        showNotification('Error building capsule object', 'error');
        return;
    }
    
    console.log('Capsule object built:', capsule);
    
    // Save to localStorage
    if (!saveCap(capsule)) {
        showNotification('Error saving capsule to storage', 'error');
        return;
    }
    
    // Update index
    const index = loadIndex();
    const indexEntry = {
        id: capsule.id,
        title: capsule.meta.title,
        subject: capsule.meta.subject,
        level: capsule.meta.level,
        updatedAt: capsule.meta.updatedAt
    };
    
    let indexUpdated = false;
    
    if (currentCapsuleId) {
        // Update existing
        const existingIndex = index.findIndex(item => item.id === currentCapsuleId);
        if (existingIndex !== -1) {
            index[existingIndex] = indexEntry;
            indexUpdated = true;
            console.log('Updated existing capsule in index');
        }
    } else {
        // Add new
        index.push(indexEntry);
        currentCapsuleId = capsule.id;
        indexUpdated = true;
        console.log('Added new capsule to index');
    }
    
    if (indexUpdated && saveIndex(index)) {
        showNotification(getTranslation('capsuleSaved'), 'success');
        console.log('Capsule saved successfully:', capsule.id);
        
        //  Immediately refresh the library view
        if (window.refreshLibrary) {
            window.refreshLibrary();
        }
        
        // Navigate back to library after a short delay
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('viewChange', { detail: 'library' }));
        }, 500);
    } else {
        showNotification('Error updating index', 'error');
        console.error('Failed to update index');
    }
}

// Validate form
function validateForm() {
    const title = $('#title').value.trim();
    if (!title) {
        showNotification(getTranslation('requiredField'), 'error');
        $('#title').focus();
        return false;
    }
    
    // Check if at least one content type exists
    const hasNotes = $('#notesText').value.trim().length > 0;
    
    const hasFlashcards = Array.from($('#flashcardsEditor').querySelectorAll('.flashcard-row'))
        .some(row => {
            const front = row.querySelector('.fc-front').value.trim();
            const back = row.querySelector('.fc-back').value.trim();
            return front && back;
        });
    
    const hasQuiz = Array.from($('#quizEditor').querySelectorAll('.quiz-question-editor'))
        .some(card => {
            const question = card.querySelector('.q-question').value.trim();
            const choices = Array.from(card.querySelectorAll('.q-choice'))
                .map(input => input.value.trim())
                .filter(c => c);
            return question && choices.length >= 2;
        });
    
    console.log('Validation - Notes:', hasNotes, 'Flashcards:', hasFlashcards, 'Quiz:', hasQuiz);
    
    if (!hasNotes && !hasFlashcards && !hasQuiz) {
        showNotification(getTranslation('atLeastOneContent'), 'error');
        return false;
    }
    
    return true;
}

// Build capsule object from form data
function buildCapsuleObject() {
    const now = new Date().toISOString();
    const id = currentCapsuleId || generateId();
    
    console.log('Building capsule with ID:', id);
    
    const meta = {
        title: $('#title').value.trim(),
        subject: $('#subject').value.trim(),
        level: $('#level').value,
        desc: $('#description').value.trim(),
        createdAt: currentCapsuleId ? (loadCap(id)?.meta?.createdAt || now) : now,
        updatedAt: now
    };
    
    // Get notes
    const notesText = $('#notesText').value.trim();
    const notes = notesText ? notesText.split('\n').filter(line => line.trim()) : [];
    console.log('Notes extracted:', notes.length);
    
    // Get flashcards
    const flashcards = [];
    $('#flashcardsEditor').querySelectorAll('.flashcard-row').forEach(row => {
        const front = row.querySelector('.fc-front').value.trim();
        const back = row.querySelector('.fc-back').value.trim();
        if (front && back) {
            flashcards.push({ front, back });
        }
    });
    console.log('Flashcards extracted:', flashcards.length);
    
    // Get quiz questions
    const quiz = [];
    $('#quizEditor').querySelectorAll('.quiz-question-editor').forEach(card => {
        const question = card.querySelector('.q-question').value.trim();
        const choices = Array.from(card.querySelectorAll('.q-choice')).map(input => input.value.trim());
        const answerIndex = parseInt(card.querySelector('.q-answer').value);
        const explanation = card.querySelector('.q-explain').value.trim();
        
        // Only add if question and at least two choices are provided
        if (question && choices.filter(c => c).length >= 2) {
            quiz.push({
                q: question,
                choices: choices,
                answerIndex: answerIndex,
                explain: explanation
            });
        }
    });
    console.log('Quiz questions extracted:', quiz.length);
    
    const capsule = {
        schema: 'pocket-classroom/v1',
        id: id,
        meta: meta,
        notes: notes,
        flashcards: flashcards,
        quiz: quiz
    };
    
    console.log('Final capsule object:', capsule);
    return capsule;
}



