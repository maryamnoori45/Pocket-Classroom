import { loadCap, loadProg, saveProg } from './storage.js';
import { showNotification, getTranslation, escapeHtml } from './main.js';

let currentCapsule = null;
let currentProgress = null;
let currentFlashcardIndex = 0;
let filteredFlashcards = [];
let quizState = {
    currentQuestionIndex: 0,
    userAnswers: [],
    showResults: false,
    currentScore: 0
};

// DOM elements
const $ = (selector) => document.querySelector(selector);

// Initialize learn view
export function initLearn() {
    console.log('Initializing learn view...');
    populateCapsuleSelector();
    setupEventListeners();
    setupKeyboardShortcuts();
    setupTabSystem();
}

// Setup tab system 
function setupTabSystem() {
    console.log('Setting up tab system...');
    
    // Add click event listeners to tab buttons
    document.querySelectorAll('.modern-tabs .nav-link').forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetTab = tab.getAttribute('data-bs-target');
            console.log('Tab clicked:', targetTab);
            
            // Remove active class from all tabs and panes
            document.querySelectorAll('.modern-tabs .nav-link').forEach(navLink => {
                navLink.classList.remove('active');
            });
            document.querySelectorAll('.tab-pane').forEach(tabContent => {
                tabContent.classList.remove('show', 'active');
            });
            
            // Add active class to clicked tab and corresponding pane
            tab.classList.add('active');
            const activeTab = document.querySelector(targetTab);
            if (activeTab) {
                activeTab.classList.add('show', 'active');
            }
            
            // Initialize tab content if needed
            if (targetTab === '#flashcardsTab' && currentCapsule) {
                setupFlashcards();
            } else if (targetTab === '#quizTab' && currentCapsule) {
                setupQuiz();
            } else if (targetTab === '#notesTab' && currentCapsule) {
                renderNotes();
            }
        });
    });
}

// Populate capsule selector dropdown
function populateCapsuleSelector() {
    const selector = $('#capsuleSelector');
    const capsules = JSON.parse(localStorage.getItem('pc_capsules_index') || '[]');
    
    console.log('Populating capsule selector with:', capsules.length, 'capsules');
    
    selector.innerHTML = `<option value="">${getTranslation('selectCapsule')}</option>`;
    capsules.forEach(capsule => {
        const option = document.createElement('option');
        option.value = capsule.id;
        option.textContent = capsule.title;
        selector.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up learn event listeners');
    
    // Capsule selector change
    $('#capsuleSelector').addEventListener('change', (e) => {
        const capsuleId = e.target.value;
        console.log('Capsule selected:', capsuleId);
        if (capsuleId) {
            loadCapsuleForLearning(capsuleId);
        } else {
            showLearnEmptyState();
        }
    });
    
    // Export current capsule
    $('#exportCurrentBtn').addEventListener('click', () => {
        if (currentCapsule) {
            console.log('Exporting current capsule');
            window.dispatchEvent(new CustomEvent('exportCapsule', { detail: currentCapsule.id }));
        }
    });
    
    // Flashcard controls
    $('#prevFlashcardBtn').addEventListener('click', showPreviousFlashcard);
    $('#nextFlashcardBtn').addEventListener('click', showNextFlashcard);
    $('#markKnownBtn').addEventListener('click', markFlashcardAsKnown);
    $('#markUnknownBtn').addEventListener('click', markFlashcardAsUnknown);
    
    // Flashcard flip
    $('#flashcard').addEventListener('click', () => {
        console.log('Flashcard clicked');
        $('#flashcard').classList.toggle('flipped');
    });
    
    // Notes search
    const notesSearch = $('#notesSearch');
    let searchTimeout;
    notesSearch.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => filterNotes(e.target.value), 300);
    });
    
    console.log('Learn event listeners setup complete');
}

// Setup keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Only process if not typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        const activeTab = document.querySelector('.modern-tabs .nav-link.active');
        if (!activeTab) return;
        
        const activeTabText = activeTab.textContent.toLowerCase();
        
        switch(e.key) {
            case ' ':
                // Space to flip flashcard
                if (activeTabText.includes('flashcards')) {
                    e.preventDefault();
                    $('#flashcard').classList.toggle('flipped');
                }
                break;
            case 'ArrowLeft':
                // Left arrow for previous
                if (activeTabText.includes('flashcards')) {
                    e.preventDefault();
                    showPreviousFlashcard();
                }
                break;
            case 'ArrowRight':
                // Right arrow for next
                if (activeTabText.includes('flashcards')) {
                    e.preventDefault();
                    showNextFlashcard();
                }
                break;
            case '[':
                // Cycle through tabs backward
                e.preventDefault();
                cycleTabs(-1);
                break;
            case ']':
                // Cycle through tabs forward
                e.preventDefault();
                cycleTabs(1);
                break;
        }
    });
}

// Cycle through tabs
function cycleTabs(direction) {
    const tabs = Array.from(document.querySelectorAll('.modern-tabs .nav-link'));
    const activeTabIndex = tabs.findIndex(tab => tab.classList.contains('active'));
    let nextTabIndex = (activeTabIndex + direction + tabs.length) % tabs.length;
    
    const nextTab = tabs[nextTabIndex];
    nextTab.click();
    
    console.log('Cycled to tab:', nextTab.textContent);
}

// Load capsule for learning
function loadCapsuleForLearning(id) {
    console.log('Loading capsule for learning:', id);
    
    currentCapsule = loadCap(id);
    currentProgress = loadProg(id);
    
    if (!currentCapsule) {
        showNotification('Capsule not found', 'error');
        return;
    }
    
    console.log('Capsule loaded successfully:', currentCapsule.meta.title);
    showLearnContent();
    renderCapsuleInfo();
    initializeCurrentTab();
}

// Initialize current active tab
function initializeCurrentTab() {
    const activeTab = document.querySelector('.modern-tabs .nav-link.active');
    if (!activeTab) return;
    
    const targetTab = activeTab.getAttribute('data-bs-target');
    console.log('Initializing current tab:', targetTab);
    
    if (targetTab === '#notesTab') {
        renderNotes();
    } else if (targetTab === '#flashcardsTab') {
        setupFlashcards();
    } else if (targetTab === '#quizTab') {
        setupQuiz();
    }
}

// Show learn content
function showLearnContent() {
    $('#learnContent').style.display = 'block';
    $('#learnEmptyState').style.display = 'none';
    console.log('Learn content shown');
}

// Show empty state
function showLearnEmptyState() {
    $('#learnContent').style.display = 'none';
    $('#learnEmptyState').style.display = 'block';
    console.log('Learn empty state shown');
}

// Render capsule info
function renderCapsuleInfo() {
    const meta = currentCapsule.meta;
    
    $('#learnTitle').textContent = meta.title;
    $('#learnSubject').textContent = meta.subject || 'General';
    $('#learnLevel').textContent = meta.level;
    $('#learnDescription').textContent = meta.desc || 'No description provided.';
    
    console.log('Capsule info rendered');
}

// Render notes
function renderNotes() {
    const notesContent = $('#notesContent');
    
    if (!currentCapsule.notes || currentCapsule.notes.length === 0) {
        notesContent.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-sticky-note"></i>
                </div>
                <p>No notes available in this capsule.</p>
            </div>
        `;
        return;
    }
    
    const notesHtml = currentCapsule.notes.map((note, index) => `
        <div class="note-item" data-index="${index}">
            <div class="note-content">
                <p>${escapeHtml(note)}</p>
            </div>
        </div>
    `).join('');
    
    notesContent.innerHTML = notesHtml;
    console.log('Notes rendered:', currentCapsule.notes.length, 'notes');
}

// Filter notes based on search
function filterNotes(searchTerm) {
    const noteItems = document.querySelectorAll('.note-item');
    let visibleCount = 0;
    
    noteItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm.toLowerCase())) {
            item.style.display = 'block';
            visibleCount++;
        } else {
            item.style.display = 'none';
        }
    });
    
    console.log('Notes filtered. Visible:', visibleCount, 'Total:', noteItems.length);
}

// Setup flashcards
function setupFlashcards() {
    console.log('Setting up flashcards');
    
    if (!currentCapsule.flashcards || currentCapsule.flashcards.length === 0) {
        $('#flashcardsTab').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-layer-group"></i>
                </div>
                <p>No flashcards available in this capsule.</p>
            </div>
        `;
        return;
    }
    
    // Reset to all flashcards
    filteredFlashcards = [...currentCapsule.flashcards];
    currentFlashcardIndex = 0;
    
    showCurrentFlashcard();
    console.log('Flashcards setup complete. Total:', currentCapsule.flashcards.length);
}

// Show current flashcard
function showCurrentFlashcard() {
    if (filteredFlashcards.length === 0) {
        $('#flashcardFront').textContent = 'No flashcards available';
        $('#flashcardBack').textContent = 'Add flashcards in Author mode';
        $('#flashcardCounter').textContent = '0/0';
        $('#markKnownBtn').disabled = true;
        $('#markUnknownBtn').disabled = true;
        $('#prevFlashcardBtn').disabled = true;
        $('#nextFlashcardBtn').disabled = true;
        $('#flashcard').style.cursor = 'default';
        return;
    }
    
    const card = filteredFlashcards[currentFlashcardIndex];
    $('#flashcardFront').textContent = card.front || 'Empty front';
    $('#flashcardBack').textContent = card.back || 'Empty back';
    $('#flashcardCounter').textContent = `${currentFlashcardIndex + 1}/${filteredFlashcards.length}`;
    
    // Reset flip state
    $('#flashcard').classList.remove('flipped');
    $('#flashcard').style.cursor = 'pointer';
    
    // Update button states
    $('#prevFlashcardBtn').disabled = currentFlashcardIndex === 0;
    $('#nextFlashcardBtn').disabled = currentFlashcardIndex === filteredFlashcards.length - 1;
    
    // Reset button states
    $('#markKnownBtn').disabled = false;
    $('#markUnknownBtn').disabled = false;
    
    console.log('Flashcard shown:', currentFlashcardIndex + 1, 'of', filteredFlashcards.length);
}

// Show previous flashcard
function showPreviousFlashcard() {
    if (currentFlashcardIndex > 0) {
        currentFlashcardIndex--;
        showCurrentFlashcard();
        console.log('Previous flashcard');
    }
}

// Show next flashcard
function showNextFlashcard() {
    if (currentFlashcardIndex < filteredFlashcards.length - 1) {
        currentFlashcardIndex++;
        showCurrentFlashcard();
        console.log('Next flashcard');
    }
}

// Mark flashcard as known
function markFlashcardAsKnown() {
    if (filteredFlashcards.length === 0) return;
    
    const currentCard = filteredFlashcards[currentFlashcardIndex];
    const originalIndex = currentCapsule.flashcards.findIndex(
        card => card.front === currentCard.front && 
                card.back === currentCard.back
    );
    
    if (originalIndex !== -1) {
        if (!currentProgress.knownFlashcards) {
            currentProgress.knownFlashcards = [];
        }
        if (!currentProgress.knownFlashcards.includes(originalIndex)) {
            currentProgress.knownFlashcards.push(originalIndex);
            saveProg(currentCapsule.id, currentProgress);
            console.log('Flashcard marked as known:', originalIndex);
        }
    }
    
    showNotification(getTranslation('flashcardMarkedKnown'), 'success');
    
    // Move to next card
    if (currentFlashcardIndex < filteredFlashcards.length - 1) {
        currentFlashcardIndex++;
        showCurrentFlashcard();
    }
}

// Mark flashcard as unknown
function markFlashcardAsUnknown() {
    if (filteredFlashcards.length === 0) return;
    
    const currentCard = filteredFlashcards[currentFlashcardIndex];
    const originalIndex = currentCapsule.flashcards.findIndex(
        card => card.front === currentCard.front && 
                card.back === currentCard.back
    );
    
    if (originalIndex !== -1 && currentProgress.knownFlashcards) {
        const knownIndex = currentProgress.knownFlashcards.indexOf(originalIndex);
        if (knownIndex >= 0) {
            currentProgress.knownFlashcards.splice(knownIndex, 1);
            saveProg(currentCapsule.id, currentProgress);
            console.log('Flashcard marked as unknown:', originalIndex);
        }
    }
    
    showNotification('Flashcard marked as unknown', 'success');
    
    // Move to next card
    if (currentFlashcardIndex < filteredFlashcards.length - 1) {
        currentFlashcardIndex++;
        showCurrentFlashcard();
    }
}

// Setup quiz
function setupQuiz() {
    console.log('Setting up quiz');
    
    if (!currentCapsule.quiz || currentCapsule.quiz.length === 0) {
        $('#quizTab').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-question-circle"></i>
                </div>
                <p>No quiz questions available in this capsule.</p>
            </div>
        `;
        return;
    }
    
    quizState = {
        currentQuestionIndex: 0,
        userAnswers: new Array(currentCapsule.quiz.length).fill(null),
        showResults: false,
        currentScore: 0
    };
    
    renderQuizQuestion();
    console.log('Quiz setup complete. Questions:', currentCapsule.quiz.length);
}

// Render quiz question
function renderQuizQuestion() {
    const quizContent = $('#quizContent');
    
    if (quizState.showResults) {
        showQuizResults();
        return;
    }
    
    if (quizState.currentQuestionIndex >= currentCapsule.quiz.length) {
        showQuizResults();
        return;
    }
    
    const question = currentCapsule.quiz[quizState.currentQuestionIndex];
    const userAnswer = quizState.userAnswers[quizState.currentQuestionIndex];
    
    quizContent.innerHTML = `
        <div class="quiz-progress">
            <div class="d-flex justify-content-between align-items-center">
                <span class="text-muted">Question ${quizState.currentQuestionIndex + 1} of ${currentCapsule.quiz.length}</span>
                <div class="progress" style="width: 200px; height: 8px;">
                    <div class="progress-bar" style="width: ${((quizState.currentQuestionIndex) / currentCapsule.quiz.length) * 100}%"></div>
                </div>
            </div>
        </div>
        
        <div class="quiz-question">
            <h4 class="mb-4">${escapeHtml(question.q)}</h4>
            
            <div class="quiz-choices">
                ${question.choices.map((choice, choiceIndex) => `
                    <div class="quiz-choice ${userAnswer === choiceIndex ? 'selected' : ''}" 
                         data-choice="${choiceIndex}">
                        <span class="choice-letter">${String.fromCharCode(65 + choiceIndex)}</span>
                        <span class="choice-text">${escapeHtml(choice)}</span>
                    </div>
                `).join('')}
            </div>
            
            ${userAnswer !== null ? `
                <div class="quiz-feedback mt-4">
                    <div class="alert ${userAnswer === question.answerIndex ? 'alert-success' : 'alert-danger'}">
                        <strong>
                            ${userAnswer === question.answerIndex ? '✓ Correct!' : '✗ Incorrect'}
                        </strong>
                        ${question.explain ? `<p class="mb-0 mt-2">${escapeHtml(question.explain)}</p>` : ''}
                    </div>
                    <div class="text-center">
                        <button class="btn btn-primary-glow" id="nextQuestionBtn">
                            ${quizState.currentQuestionIndex < currentCapsule.quiz.length - 1 ? 'Next Question' : 'See Results'}
                        </button>
                    </div>
                </div>
            ` : ''}
        </div>
    `;
    
    // Add event listeners for quiz choices if not answered yet
    if (userAnswer === null) {
        const choices = quizContent.querySelectorAll('.quiz-choice');
        choices.forEach(choice => {
            choice.addEventListener('click', () => {
                const choiceIndex = parseInt(choice.dataset.choice);
                quizState.userAnswers[quizState.currentQuestionIndex] = choiceIndex;
                
                // Calculate current score
                calculateCurrentScore();
                renderQuizQuestion();
            });
        });
    } else {
        // Add event listener for next question button
        $('#nextQuestionBtn').addEventListener('click', () => {
            quizState.currentQuestionIndex++;
            renderQuizQuestion();
        });
    }
    
    console.log('Quiz question rendered:', quizState.currentQuestionIndex + 1);
}

// Calculate current score
function calculateCurrentScore() {
    let correctCount = 0;
    let answeredCount = 0;
    
    // Count only answered questions
    for (let i = 0; i <= quizState.currentQuestionIndex; i++) {
        if (quizState.userAnswers[i] !== null) {
            answeredCount++;
            if (quizState.userAnswers[i] === currentCapsule.quiz[i].answerIndex) {
                correctCount++;
            }
        }
    }
    
    // Calculate percentage based on answered questions only
    if (answeredCount > 0) {
        quizState.currentScore = Math.round((correctCount / answeredCount) * 100);
    } else {
        quizState.currentScore = 0;
    }
    
    console.log('Current score calculated:', quizState.currentScore, '% (', correctCount, '/', answeredCount, ')');
}

// Show quiz results 
function showQuizResults() {
    // Calculate final score based on ALL questions in current attempt
    let finalCorrectCount = 0;
    
    currentCapsule.quiz.forEach((question, index) => {
        if (quizState.userAnswers[index] === question.answerIndex) {
            finalCorrectCount++;
        }
    });
    
    const currentAttemptScore = Math.round((finalCorrectCount / currentCapsule.quiz.length) * 100);
    
    console.log('Quiz results - Correct:', finalCorrectCount, 'Total:', currentCapsule.quiz.length, 'Current Score:', currentAttemptScore);
    
    // Save best score only if current score is better
    const currentBestScore = currentProgress.bestScore || 0;
    if (currentAttemptScore > currentBestScore) {
        currentProgress.bestScore = currentAttemptScore;
        saveProg(currentCapsule.id, currentProgress);
        console.log('New best score saved:', currentAttemptScore, 'Previous best:', currentBestScore);
    }
    
    $('#quizContent').innerHTML = `
        <div class="quiz-results">
            <div class="result-icon mb-4">
                <i class="fas fa-trophy" style="font-size: 4rem; color: var(--warning);"></i>
            </div>
            <h3 class="mb-3">${getTranslation('quizResults')}</h3>
            <div class="score-display mb-4">
                <div class="score-circle" style="--percentage: ${currentAttemptScore}%">
                    <div style="
                        width: 100px; height: 100px; 
                        background: var(--bg-card); 
                        border-radius: 50%; 
                        display: flex; 
                        align-items: center; 
                        justify-content: center;
                        font-size: 1.5rem;
                        font-weight: bold;
                        position: relative;
                        z-index: 2;
                    ">
                        ${currentAttemptScore}%
                    </div>
                </div>
            </div>
            <p class="lead mb-2">${getTranslation('youScored')} ${finalCorrectCount}/${currentCapsule.quiz.length}</p>
            <p class="text-muted mb-4">${getTranslation('bestScore')}: ${currentProgress.bestScore || 0}%</p>
            <div class="d-flex justify-content-center gap-2">
                <button class="btn btn-outline-glow" id="retryQuizBtn">
                    <i class="fas fa-redo me-1"></i>
                    Retry Quiz
                </button>
                <button class="btn btn-primary-glow" id="backToLibraryBtn">
                    <i class="fas fa-home me-1"></i>
                    Back to Library
                </button>
            </div>
        </div>
    `;
    
    // Add event listeners for result buttons
    $('#retryQuizBtn').addEventListener('click', () => {
        setupQuiz();
    });
    
    $('#backToLibraryBtn').addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('viewChange', { detail: 'library' }));
    });
    
    console.log('Quiz results shown. Current Score:', currentAttemptScore, '%', 'Best Score:', currentProgress.bestScore || 0, '%');
    quizState.showResults = true;
}

// Refresh learn view when capsule changes
export function refreshLearnView() {
    if (currentCapsule) {
        populateCapsuleSelector();
        const selector = $('#capsuleSelector');
        selector.value = currentCapsule.id;
        loadCapsuleForLearning(currentCapsule.id);
    }
}