// Set current year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu toggle - Removed to avoid conflict with main script.js
// The hamburger menu functionality is handled by script.js

// State search functionality
const stateSearch = document.getElementById('stateSearch');
const searchBtn = document.querySelector('.search-btn');
const stateCards = document.querySelectorAll('.state-card');

function performSearch() {
    const searchTerm = stateSearch.value.toLowerCase().trim();

    if (searchTerm === '') {
        stateCards.forEach(card => {
            card.style.display = 'block';
        });
        return;
    }

    let found = false;
    stateCards.forEach(card => {
        const stateName = card.querySelector('h3').textContent.toLowerCase();
        
        if (stateName.includes(searchTerm)) {
            card.style.display = 'block';
            card.style.animation = 'slideUp 0.6s ease forwards';
            found = true;
        } else {
            card.style.display = 'none';
        }
    });

    if (!found) {
        alert('State not found. Please try another search term.');
    }
}

searchBtn.addEventListener('click', performSearch);

stateSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Clear search
stateSearch.addEventListener('input', () => {
    if (stateSearch.value === '') {
        stateCards.forEach(card => {
            card.style.display = 'block';
        });
    }
});

// Filter functionality
const filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        stateCards.forEach(card => {
            const cardType = card.getAttribute('data-type');
            
            if (filter === 'all') {
                card.style.display = 'block';
                card.style.animation = 'slideUp 0.6s ease forwards';
            } else if (cardType === filter) {
                card.style.display = 'block';
                card.style.animation = 'slideUp 0.6s ease forwards';
            } else {
                card.style.display = 'none';
            }
        });

        // Clear search when filtering
        stateSearch.value = '';
    });
});

// View All States button
const viewAllBtn = document.getElementById('viewAllBtn');
let showingAll = false;

// Additional states data (would be loaded from API in production)
const additionalStates = [
    { name: 'Washington', type: 'annual', dueDate: 'Anniversary date', fee: '$60', penalty: '$25 + dissolution' },
    { name: 'Oregon', type: 'annual', dueDate: 'Anniversary date', fee: '$100', penalty: 'Dissolution' },
    { name: 'Michigan', type: 'annual', dueDate: 'May 15', fee: '$25', penalty: 'Dissolution' },
    { name: 'Ohio', type: 'annual', dueDate: 'Anniversary date', fee: '$0', penalty: 'Cancellation' },
    { name: 'Pennsylvania', type: 'annual', dueDate: 'Anniversary date', fee: '$70', penalty: 'Dissolution' },
    { name: 'Virginia', type: 'annual', dueDate: 'Last day of anniversary month', fee: '$50', penalty: 'Termination' },
    { name: 'North Carolina', type: 'annual', dueDate: 'April 15', fee: '$200', penalty: 'Dissolution' },
    { name: 'Massachusetts', type: 'annual', dueDate: 'Anniversary date', fee: '$500', penalty: 'Dissolution' },
    { name: 'Wisconsin', type: 'annual', dueDate: 'End of quarter after anniversary', fee: '$25', penalty: 'Dissolution' },
    { name: 'Minnesota', type: 'annual', dueDate: 'December 31', fee: '$0', penalty: 'Dissolution' }
];

if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
        if (!showingAll) {
            // Add more states
            const statesGrid = document.getElementById('statesGrid');
            
            additionalStates.forEach(state => {
                const stateCard = document.createElement('div');
                stateCard.className = 'state-card';
                stateCard.setAttribute('data-type', state.type);
                stateCard.innerHTML = `
                    <div class="state-header">
                        <h3>${state.name}</h3>
                        <span class="state-badge ${state.type}">${state.type}</span>
                    </div>
                    <div class="state-details">
                        <div class="detail-row">
                            <span class="label">Due Date:</span>
                            <span class="value">${state.dueDate}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Filing Fee:</span>
                            <span class="value">${state.fee}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Late Penalty:</span>
                            <span class="value penalty">${state.penalty}</span>
                        </div>
                    </div>
                    <button class="btn-file">File Now →</button>
                `;
                statesGrid.appendChild(stateCard);
            });

            viewAllBtn.textContent = 'Show Less';
            showingAll = true;
        } else {
            // Remove additional states
            const statesGrid = document.getElementById('statesGrid');
            const allCards = statesGrid.querySelectorAll('.state-card');
            
            // Keep only first 12 cards
            allCards.forEach((card, index) => {
                if (index >= 12) {
                    card.remove();
                }
            });

            viewAllBtn.textContent = 'View All 50 States';
            showingAll = false;
        }
    });
}

// FAQ accordion
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    item.addEventListener('click', () => {
        // Close other items
        faqItems.forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('open');
            }
        });
        // Toggle current item
        item.classList.toggle('open');
    });
});

// File Now button handlers
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-file')) {
        const stateName = e.target.closest('.state-card').querySelector('h3').textContent;
        alert(`Filing annual report for ${stateName}. In production, this would redirect to the filing form.`);
    }
});

// CTA button handlers
const ctaButtons = document.querySelectorAll('.btn-primary, .btn-secondary');
ctaButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.textContent.includes('Get Started')) {
            alert('Redirecting to filing form...');
        } else if (btn.textContent.includes('Speak with')) {
            alert('Connecting you with an expert...');
        }
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.info-card, .notice-box, .state-card');
    
    animatedElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `opacity 0.6s ease ${index * 0.05}s, transform 0.6s ease ${index * 0.05}s`;
        observer.observe(element);
    });
});

// Add scroll effect to navbar
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
    } else {
        navbar.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    }
    
    lastScroll = currentScroll;
});

// Highlight urgent deadlines (within 30 days)
function highlightUrgentDeadlines() {
    const today = new Date();
    const currentMonth = today.getMonth();
    const urgentMonths = [currentMonth, (currentMonth + 1) % 12];

    stateCards.forEach(card => {
        const dueDate = card.querySelector('.detail-row .value').textContent.toLowerCase();
        
        // Check if due date contains current or next month
        const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 
                          'july', 'august', 'september', 'october', 'november', 'december'];
        
        urgentMonths.forEach(monthIndex => {
            if (dueDate.includes(monthNames[monthIndex])) {
                card.style.borderColor = '#f59e0b';
                card.style.borderWidth = '3px';
            }
        });
    });
}

// Call on page load
highlightUrgentDeadlines();

// Console welcome message
console.log('%cFilingExpress Annual Reports', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cStay compliant with state filing requirements', 'color: #6b7280; font-size: 14px;');
