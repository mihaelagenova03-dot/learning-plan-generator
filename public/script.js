// Learning Plan Generator JavaScript
'use strict';

// Sample learning plan data for demo
const sampleLearningPlan = {
    title: "Climate Change and Global Warming",
    overview: "A comprehensive learning module covering the science behind climate change, its causes, effects, and potential solutions.",
    objectives: [
        "Understand the greenhouse effect and how it leads to global warming",
        "Identify the main sources of greenhouse gas emissions",
        "Analyze the environmental and economic impacts of climate change",
        "Evaluate potential mitigation and adaptation strategies"
    ],
    vocabulary: [
        {
            term: "Greenhouse Effect",
            definition: "The process by which radiation from a planet's atmosphere warms the planet's surface to a temperature above what it would be without this atmosphere."
        },
        {
            term: "Carbon Footprint",
            definition: "The amount of carbon dioxide and other carbon compounds emitted due to the consumption of fossil fuels by a particular person, group, or activity."
        },
        {
            term: "Renewable Energy",
            definition: "Energy from a source that is not depleted when used, such as wind, solar, or hydroelectric power."
        },
        {
            term: "Mitigation",
            definition: "Actions taken to reduce or prevent the emission of greenhouse gases and limit the magnitude of future climate change."
        }
    ],
    quiz: [
        {
            question: "What is the primary cause of current climate change?",
            options: [
                "Natural climate cycles",
                "Human activities releasing greenhouse gases",
                "Solar radiation changes",
                "Volcanic activity"
            ],
            correct: 1
        },
        {
            question: "Which greenhouse gas is most abundant in Earth's atmosphere?",
            options: [
                "Carbon dioxide (CO2)",
                "Methane (CH4)",
                "Water vapor (H2O)",
                "Nitrous oxide (N2O)"
            ],
            correct: 2
        },
        {
            question: "What is the Paris Agreement's main goal?",
            options: [
                "To eliminate all fossil fuel use by 2030",
                "To limit global warming to well below 2°C above pre-industrial levels",
                "To plant one trillion trees worldwide",
                "To ban all carbon emissions immediately"
            ],
            correct: 1
        }
    ]
};

// DOM Elements
let elements = {};

// Initialize the application
function initApp() {
    try {
        elements = {
            articleUrl: document.getElementById('articleUrl'),
            generateBtn: document.getElementById('generateBtn'),
            demoBtn: document.getElementById('demoBtn'),
            loading: document.getElementById('loading'),
            results: document.getElementById('results')
        };

        // Validate all elements exist
        for (const [key, element] of Object.entries(elements)) {
            if (!element) {
                throw new Error(`Required element not found: ${key}`);
            }
        }

        setupEventListeners();
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showError('Application failed to initialize. Please refresh the page.');
    }
}

// Set up event listeners
function setupEventListeners() {
    try {
        // Generate button click
        elements.generateBtn.addEventListener('click', handleGenerateClick);

        // Demo button click
        elements.demoBtn.addEventListener('click', handleDemoClick);

        // Enter key support for URL input
        elements.articleUrl.addEventListener('keypress', handleUrlKeyPress);

        // Input validation
        elements.articleUrl.addEventListener('input', handleUrlInput);

        // Focus management for accessibility
        elements.articleUrl.addEventListener('focus', () => {
            elements.articleUrl.setAttribute('aria-expanded', 'false');
        });

    } catch (error) {
        console.error('Failed to setup event listeners:', error);
    }
}

// Handle generate button click
async function handleGenerateClick() {
    await generateLearningPlan();
}

// Handle demo button click
async function handleDemoClick() {
    await runDemo();
}

// Handle URL input keypress
function handleUrlKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        generateLearningPlan();
    }
}

// Handle URL input changes
function handleUrlInput() {
    const url = elements.articleUrl.value.trim();
    const isValid = isValidUrl(url);
    
    elements.generateBtn.disabled = !isValid || url === '';
    elements.articleUrl.setAttribute('aria-invalid', isValid ? 'false' : 'true');
}

// Validate URL format
function isValidUrl(string) {
    if (!string) return false;
    
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

// Main function to generate learning plan
async function generateLearningPlan() {
    const url = elements.articleUrl.value.trim();

    // Validation
    if (!url) {
        showError('Please enter a valid article URL');
        elements.articleUrl.focus();
        return;
    }

    if (!isValidUrl(url)) {
        showError('Please enter a valid URL starting with http:// or https://');
        elements.articleUrl.focus();
        return;
    }

    try {
        // Show loading state
        setLoadingState(true);

        // Simulate API call with timeout
        await simulateApiCall();
        
        // In a real implementation, you would:
        // 1. Call your backend API endpoint
        // 2. Pass the URL to extract and analyze content
        // 3. Generate learning plan using AI
        // const response = await fetch('/api/generate-plan', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ url })
        // });
        // const plan = await response.json();
        
        // For demo purposes, use sample data
        displayLearningPlan(sampleLearningPlan);
        
    } catch (error) {
        console.error('Error generating learning plan:', error);
        showError('Failed to generate learning plan. Please try again.');
    } finally {
        setLoadingState(false);
    }
}

// Run demo with sample data
async function runDemo() {
    try {
        setLoadingState(true);
        
        await simulateApiCall(2000);
        displayLearningPlan(sampleLearningPlan);
        
    } catch (error) {
        console.error('Error running demo:', error);
        showError('Demo failed to load. Please try again.');
    } finally {
        setLoadingState(false);
    }
}

// Simulate API call with promise
function simulateApiCall(delay = 3000) {
    return new Promise(resolve => setTimeout(resolve, delay));
}

// Set loading state
function setLoadingState(isLoading) {
    if (isLoading) {
        elements.generateBtn.disabled = true;
        elements.generateBtn.textContent = 'Generating...';
        elements.loading.classList.add('show');
        elements.results.classList.remove('show');
        elements.loading.setAttribute('aria-hidden', 'false');
        elements.results.setAttribute('aria-hidden', 'true');
    } else {
        elements.generateBtn.disabled = false;
        elements.generateBtn.textContent = 'Generate Plan';
        elements.loading.classList.remove('show');
        elements.loading.setAttribute('aria-hidden', 'true');
    }
}

// Display the learning plan
function displayLearningPlan(plan) {
    if (!plan) {
        showError('No learning plan data available');
        return;
    }

    try {
        const html = generateLearningPlanHTML(plan);
        elements.results.innerHTML = html;
        elements.results.classList.add('show');
        elements.results.setAttribute('aria-hidden', 'false');
        
        // Set up quiz interactions
        setupQuizInteractions(plan.quiz);
        
        // Smooth scroll to results with proper timing
        setTimeout(() => {
            elements.results.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
            
            // Focus management for screen readers
            const firstHeading = elements.results.querySelector('h3');
            if (firstHeading) {
                firstHeading.setAttribute('tabindex', '-1');
                firstHeading.focus();
            }
        }, 100);
        
    } catch (error) {
        console.error('Error displaying learning plan:', error);
        showError('Failed to display learning plan');
    }
}

// Generate HTML for learning plan
function generateLearningPlanHTML(plan) {
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    return `
        <div class="learning-module">
            <h3><span class="icon" aria-hidden="true">🎯</span> Learning Overview</h3>
            <h4 style="color: #2d3748; margin-bottom: 15px; font-size: 1.2rem;">${escapeHtml(plan.title)}</h4>
            <p>${escapeHtml(plan.overview)}</p>
        </div>

        <div class="learning-module learning-objectives">
            <h3><span class="icon" aria-hidden="true">📋</span> Learning Objectives</h3>
            <ul>
                ${plan.objectives.map(obj => `<li>${escapeHtml(obj)}</li>`).join('')}
            </ul>
        </div>

        <div class="learning-module vocabulary">
            <h3><span class="icon" aria-hidden="true">📖</span> Key Vocabulary</h3>
            ${plan.vocabulary.map(item => `
                <div class="vocab-term">
                    <strong>${escapeHtml(item.term)}:</strong>
                    <span>${escapeHtml(item.definition)}</span>
                </div>
            `).join('')}
        </div>

        <div class="learning-module quiz">
            <h3><span class="icon" aria-hidden="true">🧠</span> Knowledge Check Quiz</h3>
            ${plan.quiz.map((q, index) => `
                <div class="quiz-question">
                    <h4>Question ${index + 1}: ${escapeHtml(q.question)}</h4>
                    <ul class="quiz-options" role="listbox" aria-label="Answer options for question ${index + 1}">
                        ${q.options.map((option, optIndex) => `
                            <li role="option" 
                                tabindex="0"
                                data-question="${index}" 
                                data-option="${optIndex}"
                                aria-selected="false"
                                onkeydown="handleQuizKeyDown(event)"
                                onclick="selectAnswer(${index}, ${optIndex}, ${q.correct})">
                                ${String.fromCharCode(65 + optIndex)}. ${escapeHtml(option)}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
    `;
}

// Set up quiz interactions
function setupQuizInteractions(quizData) {
    // Store quiz data globally for event handlers
    window.currentQuizData = quizData;
}

// Handle keyboard navigation for quiz options
function handleQuizKeyDown(event) {
    const currentElement = event.target;
    const questionIndex = parseInt(currentElement.getAttribute('data-question'));
    const optionIndex = parseInt(currentElement.getAttribute('data-option'));
    
    switch (event.key) {
        case 'Enter':
        case ' ':
            event.preventDefault();
            const correctAnswer = window.currentQuizData[questionIndex].correct;
            selectAnswer(questionIndex, optionIndex, correctAnswer);
            break;
        case 'ArrowDown':
        case 'ArrowRight':
            event.preventDefault();
            focusNextOption(currentElement);
            break;
        case 'ArrowUp':
        case 'ArrowLeft':
            event.preventDefault();
            focusPreviousOption(currentElement);
            break;
    }
}

// Focus management for quiz options
function focusNextOption(currentElement) {
    const nextElement = currentElement.nextElementSibling;
    if (nextElement) {
        nextElement.focus();
    } else {
        const firstOption = currentElement.parentElement.firstElementChild;
        if (firstOption) {
            firstOption.focus();
        }
    }
}

function focusPreviousOption(currentElement) {
    const previousElement = currentElement.previousElementSibling;
    if (previousElement) {
        previousElement.focus();
    } else {
        const lastOption = currentElement.parentElement.lastElementChild;
        if (lastOption) {
            lastOption.focus();
        }
    }
}

// Handle quiz answer selection
function selectAnswer(questionIndex, selectedOption, correctOption) {
    try {
        const questionElement = document.querySelector(`[data-question="${questionIndex}"]`);
        if (!questionElement) return;

        const optionsContainer = questionElement.parentElement;
        const options = optionsContainer.querySelectorAll('.quiz-options li');
        
        // Remove previous selections
        options.forEach(option => {
            option.classList.remove('correct', 'incorrect');
            option.setAttribute('aria-selected', 'false');
        });
        
        // Mark correct answer
        const correctElement = options[correctOption];
        if (correctElement) {
            correctElement.classList.add('correct');
            correctElement.setAttribute('aria-selected', 'true');
        }
        
        // Mark incorrect answer if different from correct
        if (selectedOption !== correctOption) {
            const incorrectElement = options[selectedOption];
            if (incorrectElement) {
                incorrectElement.classList.add('incorrect');
                incorrectElement.setAttribute('aria-selected', 'true');
            }
        }

        // Provide feedback via screen reader
        const feedback = selectedOption === correctOption ? 
            'Correct answer!' : 
            `Incorrect. The correct answer is ${String.fromCharCode(65 + correctOption)}.`;
        
        announceToScreenReader(feedback);
        
    } catch (error) {
        console.error('Error selecting quiz answer:', error);
    }
}

// Announce messages to screen readers
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// Show error messages
function showError(message) {
    // Create or update error display
    let errorElement = document.getElementById('error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.id = 'error-message';
        errorElement.className = 'error-message';
        errorElement.setAttribute('role', 'alert');
        errorElement.setAttribute('aria-live', 'assertive');
        errorElement.style.cssText = `
            background: #fed7d7;
            border: 1px solid #e53e3e;
            color: #742a2a;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-weight: 500;
        `;
        
        // Insert error element before main card
        const mainCard = document.querySelector('.main-card');
        if (mainCard) {
            mainCard.parentNode.insertBefore(errorElement, mainCard);
        } else {
            document.body.appendChild(errorElement);
        }
    }
    
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    // Auto-hide error after 5 seconds
    setTimeout(() => {
        if (errorElement && errorElement.parentNode) {
            errorElement.style.display = 'none';
        }
    }, 5000);
    
    console.error('Error:', message);
}

// Clear error messages
function clearError() {
    const errorElement = document.getElementById('error-message');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Global error handler
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    showError('An unexpected error occurred. Please refresh the page and try again.');
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    showError('An error occurred while processing your request. Please try again.');
    event.preventDefault();
});