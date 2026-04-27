// Forms & Templates Advanced JavaScript

// Forms Data
const formsData = {
    taxForms: [
        {
            id: 'form-1040',
            title: 'Form 1040',
            number: 'IRS Form 1040',
            description: 'U.S. Individual Income Tax Return - The standard form for filing individual federal income tax returns.',
            icon: 'fa-file-invoice',
            tags: ['popular', 'individual'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-w2',
            title: 'Form W-2',
            number: 'IRS Form W-2',
            description: 'Wage and Tax Statement - Reports wages paid and taxes withheld from employees.',
            icon: 'fa-money-check-alt',
            tags: ['popular', 'employer'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-1099',
            title: 'Form 1099-MISC',
            number: 'IRS Form 1099-MISC',
            description: 'Miscellaneous Income - Used to report various types of income other than wages, salaries, and tips.',
            icon: 'fa-receipt',
            tags: ['popular', 'contractor'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-w4',
            title: 'Form W-4',
            number: 'IRS Form W-4',
            description: 'Employee\'s Withholding Certificate - Determines the amount of federal income tax withheld from your paycheck.',
            icon: 'fa-user-check',
            tags: ['employee'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-1120',
            title: 'Form 1120',
            number: 'IRS Form 1120',
            description: 'U.S. Corporation Income Tax Return - Used by C corporations to report income, gains, losses, deductions, and credits.',
            icon: 'fa-building',
            tags: ['corporation'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-1065',
            title: 'Form 1065',
            number: 'IRS Form 1065',
            description: 'U.S. Return of Partnership Income - Used by partnerships to report income, deductions, gains, and losses.',
            icon: 'fa-handshake',
            tags: ['partnership'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'schedule-c',
            title: 'Schedule C',
            number: 'IRS Schedule C',
            description: 'Profit or Loss from Business - Used to report income or loss from a business operated as a sole proprietor.',
            icon: 'fa-chart-line',
            tags: ['popular', 'self-employed'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'form-941',
            title: 'Form 941',
            number: 'IRS Form 941',
            description: 'Employer\'s Quarterly Federal Tax Return - Used to report income taxes, Social Security tax, and Medicare tax.',
            icon: 'fa-calendar-alt',
            tags: ['employer', 'quarterly'],
            downloadUrl: '#',
            previewUrl: '#'
        }
    ],
    businessForms: [
        {
            id: 'ss4',
            title: 'Form SS-4',
            number: 'IRS Form SS-4',
            description: 'Application for Employer Identification Number (EIN) - Required for businesses to obtain a federal tax ID.',
            icon: 'fa-id-card',
            tags: ['popular', 'new'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'articles-incorporation',
            title: 'Articles of Incorporation',
            number: 'State Form',
            description: 'Legal document establishing a corporation - Required to form a corporation in your state.',
            icon: 'fa-file-contract',
            tags: ['corporation', 'formation'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'llc-operating-agreement',
            title: 'LLC Operating Agreement',
            number: 'Template',
            description: 'Internal document outlining LLC ownership and operating procedures - Essential for multi-member LLCs.',
            icon: 'fa-file-signature',
            tags: ['popular', 'llc'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'bylaws',
            title: 'Corporate Bylaws',
            number: 'Template',
            description: 'Rules and regulations for corporate governance - Defines how the corporation will be run.',
            icon: 'fa-gavel',
            tags: ['corporation'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'partnership-agreement',
            title: 'Partnership Agreement',
            number: 'Template',
            description: 'Legal agreement between partners - Outlines rights, responsibilities, and profit sharing.',
            icon: 'fa-users',
            tags: ['partnership'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'annual-report',
            title: 'Annual Report Form',
            number: 'State Form',
            description: 'Required annual filing for corporations and LLCs - Maintains good standing with the state.',
            icon: 'fa-clipboard-list',
            tags: ['compliance'],
            downloadUrl: '#',
            previewUrl: '#'
        }
    ],
    templates: [
        {
            id: 'invoice-template',
            title: 'Invoice Template',
            number: 'Business Template',
            description: 'Professional invoice template - Customizable for your business needs with automatic calculations.',
            icon: 'fa-file-invoice-dollar',
            tags: ['popular', 'new'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'receipt-template',
            title: 'Receipt Template',
            number: 'Business Template',
            description: 'Professional receipt template - Perfect for documenting sales and payments.',
            icon: 'fa-receipt',
            tags: ['popular'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'contract-template',
            title: 'Service Contract',
            number: 'Legal Template',
            description: 'Service agreement template - Customizable contract for service-based businesses.',
            icon: 'fa-file-contract',
            tags: ['legal'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'nda-template',
            title: 'Non-Disclosure Agreement',
            number: 'Legal Template',
            description: 'NDA template - Protect confidential information shared with employees or contractors.',
            icon: 'fa-user-secret',
            tags: ['legal', 'popular'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'employment-agreement',
            title: 'Employment Agreement',
            number: 'HR Template',
            description: 'Employee contract template - Outlines terms of employment, compensation, and responsibilities.',
            icon: 'fa-user-tie',
            tags: ['hr'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'business-plan',
            title: 'Business Plan Template',
            number: 'Planning Template',
            description: 'Comprehensive business plan template - Includes financial projections and market analysis sections.',
            icon: 'fa-briefcase',
            tags: ['planning', 'new'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'meeting-minutes',
            title: 'Meeting Minutes Template',
            number: 'Corporate Template',
            description: 'Board meeting minutes template - Document decisions and actions from corporate meetings.',
            icon: 'fa-clipboard',
            tags: ['corporate'],
            downloadUrl: '#',
            previewUrl: '#'
        },
        {
            id: 'expense-report',
            title: 'Expense Report',
            number: 'Accounting Template',
            description: 'Employee expense report template - Track and reimburse business expenses.',
            icon: 'fa-calculator',
            tags: ['accounting'],
            downloadUrl: '#',
            previewUrl: '#'
        }
    ]
};

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeForms();
    initializeSearch();
    initializeTabs();
    addAnimations();
});

// Initialize and render all forms
function initializeForms() {
    renderForms('taxForms', formsData.taxForms);
    renderForms('businessForms', formsData.businessForms);
    renderForms('templates', formsData.templates);
}

// Render forms to the grid
function renderForms(category, forms) {
    const grid = document.getElementById(`${category}Grid`);
    if (!grid) return;

    grid.innerHTML = '';
    
    forms.forEach((form, index) => {
        const card = createFormCard(form, index);
        grid.appendChild(card);
    });
}

// Create a form card element
function createFormCard(form, index) {
    const card = document.createElement('div');
    card.className = 'form-card';
    card.style.animationDelay = `${index * 0.1}s`;
    card.dataset.formId = form.id;
    card.dataset.title = form.title.toLowerCase();
    card.dataset.description = form.description.toLowerCase();
    card.dataset.tags = form.tags.join(' ').toLowerCase();

    const tagsHTML = form.tags.map(tag => 
        `<span class="form-tag ${tag === 'popular' || tag === 'new' ? tag : ''}">${tag}</span>`
    ).join('');

    card.innerHTML = `
        <div class="form-card-header">
            <div class="form-icon">
                <i class="fas ${form.icon}"></i>
            </div>
            <div class="form-card-title">
                <h3>${form.title}</h3>
                <span class="form-number">${form.number}</span>
            </div>
        </div>
        <p class="form-card-description">${form.description}</p>
        <div class="form-card-footer">
            ${tagsHTML}
        </div>
        <div class="form-card-actions">
            <button class="btn-download" onclick="downloadForm('${form.id}')">
                <i class="fas fa-download"></i> Download
            </button>
            <button class="btn-preview" onclick="previewForm('${form.id}')">
                <i class="fas fa-eye"></i> Preview
            </button>
        </div>
    `;

    return card;
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;

    searchInput.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch(e.target.value);
        }, 300);
    });
}

// Perform search
function performSearch(query) {
    const searchTerm = query.toLowerCase().trim();
    const allCards = document.querySelectorAll('.form-card');
    const categorySections = document.querySelectorAll('.category-section');
    let visibleCount = 0;

    if (searchTerm === '') {
        // Show all cards and sections
        allCards.forEach(card => {
            card.style.display = 'block';
            card.style.animation = 'scaleIn 0.4s ease-out';
        });
        categorySections.forEach(section => {
            section.classList.remove('hidden');
        });
        document.getElementById('noResults').style.display = 'none';
        return;
    }

    // Filter cards
    allCards.forEach(card => {
        const title = card.dataset.title;
        const description = card.dataset.description;
        const tags = card.dataset.tags;
        
        if (title.includes(searchTerm) || description.includes(searchTerm) || tags.includes(searchTerm)) {
            card.style.display = 'block';
            card.style.animation = 'scaleIn 0.4s ease-out';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    // Show/hide category sections based on visible cards
    categorySections.forEach(section => {
        const visibleCards = section.querySelectorAll('.form-card[style*="display: block"]');
        if (visibleCards.length === 0) {
            section.classList.add('hidden');
        } else {
            section.classList.remove('hidden');
        }
    });

    // Show no results message
    const noResults = document.getElementById('noResults');
    if (visibleCount === 0) {
        noResults.style.display = 'block';
    } else {
        noResults.style.display = 'none';
    }
}

// Tab functionality
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active tab
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter forms
            filterByCategory(category);
        });
    });
}

// Filter forms by category
function filterByCategory(category) {
    const sections = document.querySelectorAll('.category-section');
    const searchInput = document.getElementById('searchInput');
    searchInput.value = '';
    
    if (category === 'all') {
        sections.forEach(section => {
            section.classList.remove('hidden');
            const cards = section.querySelectorAll('.form-card');
            cards.forEach((card, index) => {
                card.style.display = 'block';
                card.style.animation = 'scaleIn 0.4s ease-out';
                card.style.animationDelay = `${index * 0.05}s`;
            });
        });
    } else {
        sections.forEach(section => {
            if (section.id === category) {
                section.classList.remove('hidden');
                const cards = section.querySelectorAll('.form-card');
                cards.forEach((card, index) => {
                    card.style.display = 'block';
                    card.style.animation = 'scaleIn 0.4s ease-out';
                    card.style.animationDelay = `${index * 0.05}s`;
                });
            } else {
                section.classList.add('hidden');
            }
        });
    }
    
    document.getElementById('noResults').style.display = 'none';
    
    // Smooth scroll to first visible section
    const firstVisible = document.querySelector('.category-section:not(.hidden)');
    if (firstVisible) {
        firstVisible.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Download form function
function downloadForm(formId) {
    // Show download animation
    const button = event.target.closest('.btn-download');
    const originalHTML = button.innerHTML;
    
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Downloading...';
    button.disabled = true;
    
    // Simulate download
    setTimeout(() => {
        button.innerHTML = '<i class="fas fa-check"></i> Downloaded!';
        button.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
            button.style.background = '';
        }, 2000);
        
        // In a real application, trigger actual download here
        console.log(`Downloading form: ${formId}`);
        showNotification('Form downloaded successfully!', 'success');
    }, 1500);
}

// Preview form function
function previewForm(formId) {
    // In a real application, open a modal or new window with form preview
    console.log(`Previewing form: ${formId}`);
    showNotification('Opening form preview...', 'info');
    
    // Simulate preview opening
    setTimeout(() => {
        alert(`Preview for ${formId} would open here.\n\nIn a production environment, this would display a PDF preview or open a modal with the form details.`);
    }, 500);
}



// Add scroll animations
function addAnimations() {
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
    
    // Observe category sections
    document.querySelectorAll('.category-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: 600;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add notification animations to document
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Escape to clear search
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('searchInput');
        if (searchInput.value) {
            searchInput.value = '';
            performSearch('');
        }
    }
});

// Add keyboard shortcut hint
window.addEventListener('load', function() {
    const searchInput = document.getElementById('searchInput');
    const originalPlaceholder = searchInput.placeholder;
    
    // Detect if Mac or Windows
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const modifier = isMac ? '⌘' : 'Ctrl';
    
    searchInput.placeholder = `${originalPlaceholder} (${modifier}+K)`;
});
