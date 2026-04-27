// Typing Text Animation for Hero Section
document.addEventListener('DOMContentLoaded', () => {
    const typingElement = document.querySelector('.typing-text');
    if (typingElement) {
        const words = ['ITIN', 'EIN/ TAX ID', 'TAXES FILED', 'NEW COMPANY FILED'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 150;

        function type() {
            const currentWord = words[wordIndex];
            
            if (isDeleting) {
                typingElement.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
                typingSpeed = 100;
            } else {
                typingElement.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
                typingSpeed = 150;
            }

            if (!isDeleting && charIndex === currentWord.length) {
                // Pause at end of word
                typingSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typingSpeed = 500;
            }

            setTimeout(type, typingSpeed);
        }

        // Start typing after initial page load animation
        setTimeout(() => {
            type();
        }, 1000);
    }
    
    // Service Tabs Functionality
    const serviceTabs = document.querySelectorAll('.service-tab');
    const serviceContents = document.querySelectorAll('.service-content');
    
    serviceTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const serviceId = tab.getAttribute('data-service');
            
            // Remove active class from all tabs and contents
            serviceTabs.forEach(t => t.classList.remove('active'));
            serviceContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            const activeContent = document.querySelector(`.service-content[data-content="${serviceId}"]`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });
    
    // Accordion Functionality
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const accordionItem = header.parentElement;
            const isActive = accordionItem.classList.contains('active');
            
            // Close all accordion items
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                accordionItem.classList.add('active');
            }
        });
    });
});

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navAuthButtons = document.querySelector('.nav-auth-buttons');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
        if (navAuthButtons) {
            navAuthButtons.classList.toggle('active');
        }
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when clicking on a NON-DROPDOWN link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', (e) => {
            // Don't close menu if it's a dropdown toggle
            const isDropdownToggle = link.parentElement.classList.contains('dropdown') || 
                                     link.parentElement.classList.contains('dropdown-submenu');
            
            // Only close menu if it's a regular link (not a dropdown)
            if (!isDropdownToggle && window.innerWidth <= 968) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
                if (navAuthButtons) {
                    navAuthButtons.classList.remove('active');
                }
                document.body.style.overflow = '';
            }
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        const isAuthButton = navAuthButtons && navAuthButtons.contains(e.target);
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target) && !isAuthButton) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            if (navAuthButtons) {
                navAuthButtons.classList.remove('active');
            }
            document.body.style.overflow = '';
        }
    });

    // Close menu on window resize if it becomes desktop view
    window.addEventListener('resize', () => {
        if (window.innerWidth > 968) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// Smooth Scrolling for Anchor Links (both same-page and cross-page)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '') {
            // Check if it's a cross-page link (e.g., index.html#home)
            const isCrossPage = href.includes('.html');
            
            if (!isCrossPage) {
                // Same-page anchor link
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            } else {
                // Cross-page link - let browser handle navigation, then scroll
                const [page, anchor] = href.split('#');
                if (page === window.location.pathname.split('/').pop() || page === 'index.html' && window.location.pathname.endsWith('index.html')) {
                    e.preventDefault();
                    const target = document.querySelector('#' + anchor);
                    if (target) {
                        const headerOffset = 80;
                        const elementPosition = target.getBoundingClientRect().top;
                        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                        window.scrollTo({
                            top: offsetPosition,
                            behavior: 'smooth'
                        });
                    }
                }
            }
        }
    });
});

// Handle page load with anchor hash
window.addEventListener('load', () => {
    if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
            setTimeout(() => {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }, 100);
        }
    }
});

// Newsletter Form Handling
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector('input[type="email"]').value;
        
        // Simple validation
        if (email && email.includes('@')) {
            alert('Thank you for subscribing to our newsletter!');
            newsletterForm.reset();
        } else {
            alert('Please enter a valid email address.');
        }
    });
}

// Scroll Animation for Cards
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

// Observe all cards for animation
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.feature-card, .service-card, .service-detailed-card, .more-service-card, .use-case-card, .testimonial-card');
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Sticky Header Effect
let lastScroll = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
    }
    
    lastScroll = currentScroll;
});

// Dropdown Menu Enhancement for Mobile and Desktop
const dropdowns = document.querySelectorAll('.dropdown');
dropdowns.forEach(dropdown => {
    const dropdownToggle = dropdown.querySelector('a');
    const dropdownMenu = dropdown.querySelector('.dropdown-menu');
    
    if (dropdownToggle && dropdownMenu) {
        // Mobile: Click to toggle
        dropdownToggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 968) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                const isOpen = dropdownMenu.classList.contains('show');
                
                // Close all other dropdowns
                document.querySelectorAll('.dropdown-menu').forEach(menu => {
                    if (menu !== dropdownMenu) {
                        menu.classList.remove('show');
                        menu.style.display = 'none';
                    }
                });
                
                // Toggle current dropdown
                if (isOpen) {
                    dropdownMenu.classList.remove('show');
                    dropdownMenu.style.display = 'none';
                } else {
                    dropdownMenu.classList.add('show');
                    dropdownMenu.style.display = 'block';
                }
                
                // Prevent any scrolling
                return false;
            }
        });

        // Desktop: Keep hover behavior, but also handle click for accessibility
        if (window.innerWidth > 968) {
            dropdownToggle.addEventListener('click', (e) => {
                // Allow navigation if it's a link to a page
                if (dropdownToggle.getAttribute('href') && !dropdownToggle.getAttribute('href').startsWith('#')) {
                    return; // Let browser handle navigation
                }
            });
        }

        // Close dropdown when clicking outside (but not inside the menu)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 968 && !dropdown.contains(e.target)) {
                dropdownMenu.classList.remove('show');
                dropdownMenu.style.display = 'none';
            }
        });
    }
});

// Handle nested dropdown submenus
const submenus = document.querySelectorAll('.dropdown-submenu');
submenus.forEach(submenu => {
    const submenuToggle = submenu.querySelector('a');
    const submenuMenu = submenu.querySelector('.dropdown-submenu-menu');

    if (submenuToggle && submenuMenu) {
        // Mobile behavior (click to toggle)
        submenuToggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 968) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                const isOpen = submenuMenu.classList.contains('show');
                
                // Close all other submenus at the same level
                if (submenu.parentElement) {
                    submenu.parentElement.querySelectorAll('.dropdown-submenu-menu').forEach(menu => {
                        if (menu !== submenuMenu) {
                            menu.classList.remove('show');
                            menu.style.display = 'none';
                        }
                    });
                }

                // Toggle current submenu
                if (isOpen) {
                    submenuMenu.classList.remove('show');
                    submenuMenu.style.display = 'none';
                } else {
                    submenuMenu.classList.add('show');
                    submenuMenu.style.display = 'block';
                }
                
                // Prevent any scrolling
                return false;
            }
        });
    }
});

// Form Validation Helper
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Add active state to navigation links based on scroll position
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 100) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Counter Animation for Statistics (if needed)
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target.toLocaleString() + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start).toLocaleString() + '+';
        }
    }, 16);
}

// Initialize counters if they exist
const counterElements = document.querySelectorAll('[data-count]');
counterElements.forEach(element => {
    const target = parseInt(element.getAttribute('data-count'));
    observer.observe(element);
    element.addEventListener('intersect', () => {
        animateCounter(element, target);
    });
});

// Add loading state to buttons
document.querySelectorAll('.btn').forEach(button => {
    if (button.type === 'submit' || button.href === '#file-now') {
        button.addEventListener('click', function(e) {
            if (this.href && this.href.includes('#file-now')) {
                // You can add custom logic here for file-now action
                console.log('File Now clicked');
            }
        });
    }
});

// Lazy Loading for Images (if images are added later)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Active Page Highlighting
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref) {
            // Remove active class from all links first
            link.classList.remove('active');
            
            // Check if this link matches current page
            if (linkHref === currentPage || 
                (currentPage === 'index.html' && (linkHref === 'index.html' || linkHref === 'index.html#home')) ||
                (linkHref.includes(currentPage) && currentPage !== 'index.html')) {
                link.classList.add('active');
                // Also highlight parent if it's in a dropdown
                const parentLi = link.closest('li');
                if (parentLi) {
                    parentLi.classList.add('active');
                }
            }
        }
    });
});

// Enhanced Navigation Helper
function navigateToPage(url) {
    if (url.includes('#')) {
        const [page, anchor] = url.split('#');
        window.location.href = page;
        // Scroll to anchor after page loads
        setTimeout(() => {
            const target = document.querySelector('#' + anchor);
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }, 100);
    } else {
        window.location.href = url;
    }
}

// Advanced About Us Section - Counter Animation
function animateCounter(element, target, suffix = '', duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target + suffix;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + suffix;
        }
    }, 16);
}

// Initialize About Us Section Animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate stat cards on scroll
    const statCards = document.querySelectorAll('.stat-card');
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate');
                    
                    // Animate counter if it has data-count attribute
                    const statValue = entry.target.querySelector('.stat-value');
                    if (statValue && statValue.dataset.count) {
                        const target = parseInt(statValue.dataset.count);
                        const suffix = statValue.dataset.suffix || '';
                        animateCounter(statValue, target, suffix);
                    }
                }, index * 100);
                statObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    });

    statCards.forEach(card => {
        statObserver.observe(card);
    });

    // Animate closing statement
    const closingStatement = document.querySelector('.about-us-closing');
    if (closingStatement) {
        const closingObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('animate');
                    }, 300);
                    closingObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3
        });
        closingObserver.observe(closingStatement);
    }

    // Subtle parallax effect for about us section background
    const aboutUsSection = document.querySelector('.about-us-section');
    if (aboutUsSection) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrolled = window.pageYOffset;
                    const rate = scrolled * 0.1;
                    const sectionTop = aboutUsSection.offsetTop;
                    const sectionHeight = aboutUsSection.offsetHeight;
                    const windowHeight = window.innerHeight;
                    
                    // Only apply parallax when section is in view
                    if (scrolled + windowHeight > sectionTop && scrolled < sectionTop + sectionHeight) {
                        aboutUsSection.style.backgroundPosition = `center ${rate}px`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
});

// Enhanced scroll animations for all elements
const scrollAnimations = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('.fade-in-up').forEach(el => {
    scrollAnimations.observe(el);
});

// Advanced hover effects for stat cards
document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Enhanced image loading with error handling
document.addEventListener('DOMContentLoaded', () => {
    // Handle image loading errors
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('error', function() {
            this.style.display = 'none';
            // Create a fallback placeholder
            const placeholder = document.createElement('div');
            placeholder.className = 'image-placeholder';
            placeholder.innerHTML = '<i class="fas fa-image"></i>';
            this.parentNode.insertBefore(placeholder, this);
        });
    });
    
    // Lazy load images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
    
    // Performance monitoring
    if ('performance' in window && 'PerformanceObserver' in window) {
        try {
            const perfObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.entryType === 'largest-contentful-paint') {
                        console.log('LCP:', entry.renderTime || entry.loadTime);
                    }
                }
            });
            perfObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
            // Performance observer not supported
        }
    }
});

// Universal Page Enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all interactive elements
    initializeAnimations();
    initializeFormValidation();
    initializeTooltips();
    initializeBackToTop();
});

// Initialize scroll animations
function initializeAnimations() {
    // Animate elements on scroll
    const animatedElements = document.querySelectorAll('.fade-in-up, .stat-card, .feature-card, .service-card, .service-detailed-card');
    
    if (animatedElements.length > 0 && 'IntersectionObserver' in window) {
        const animationObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible', 'animate');
                    }, index * 50);
                    animationObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        animatedElements.forEach(el => {
            animationObserver.observe(el);
        });
    }
}

// Initialize form validation
function initializeFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = form.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('error');
                    
                    // Remove error class after user starts typing
                    field.addEventListener('input', function() {
                        this.classList.remove('error');
                    }, { once: true });
                } else {
                    field.classList.remove('error');
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                // Show error message
                const firstError = form.querySelector('.error');
                if (firstError) {
                    firstError.focus();
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });
}

// Initialize tooltips
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.getAttribute('data-tooltip');
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
            tooltip.style.left = (rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2)) + 'px';
            
            setTimeout(() => tooltip.classList.add('show'), 10);
        });
        
        element.addEventListener('mouseleave', function() {
            const tooltip = document.querySelector('.tooltip');
            if (tooltip) {
                tooltip.remove();
            }
        });
    });
}

// Initialize back to top button
function initializeBackToTop() {
    // Create back to top button if it doesn't exist
    if (!document.getElementById('backToTop')) {
        const backToTop = document.createElement('button');
        backToTop.id = 'backToTop';
        backToTop.className = 'back-to-top';
        backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
        backToTop.setAttribute('aria-label', 'Back to top');
        document.body.appendChild(backToTop);
        
        // Show/hide button on scroll
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        
        // Scroll to top on click
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// Contact Modal Functionality
document.addEventListener('DOMContentLoaded', () => {
    const contactModal = document.getElementById('contactModal');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const closeModal = document.getElementById('closeModal');
    const contactForm = document.getElementById('contactForm');
    const getStartedButtons = document.querySelectorAll('.btn-primary, a[href="#file-now"]');

    // Open modal function
    function openModal() {
        if (contactModal) {
            contactModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // Close modal function
    function closeModalFunc() {
        if (contactModal) {
            contactModal.classList.remove('active');
            document.body.style.overflow = '';
            if (contactForm) {
                contactForm.reset();
            }
        }
    }

    // Open modal when "Get Started" is clicked
    getStartedButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    });
    
    // Also handle buttons with "Get Started" text
    document.querySelectorAll('button, a').forEach(element => {
        const text = element.textContent.trim().toLowerCase();
        if (text.includes('get started') || 
            text.includes('file now') || 
            text.includes('start now') ||
            element.classList.contains('btn-get-started')) {
            
            element.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openModal();
            });
        }
    });

    // Close modal when close button is clicked
    if (closeModal) {
        closeModal.addEventListener('click', closeModalFunc);
    }

    // Close modal when backdrop is clicked
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', closeModalFunc);
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && contactModal && contactModal.classList.contains('active')) {
            closeModalFunc();
        }
    });

    // Handle form submission
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form data
            const fullName = document.getElementById('fullName').value;
            const phone = document.getElementById('phone').value;
            const email = document.getElementById('email').value;
            const serviceOption = document.getElementById('serviceOption').value;

            // Validate form fields
            if (!fullName || !phone || !email || !serviceOption) {
                alert('Please fill in all required fields.');
                return;
            }

            // Disable submit button
            const submitBtn = contactForm.querySelector('.btn-submit');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'SENDING...';
            }

            // Send to WhatsApp
            sendToWhatsApp(fullName, phone, email, serviceOption);
            
            // Close modal and reset form after a short delay
            setTimeout(() => {
                closeModalFunc();
                
                // Re-enable submit button
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'SUBMIT';
                }
            }, 500);
        });
    }
});

// Universal Utilities
const Utils = {
    // Debounce function for performance
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function for scroll events
    throttle: function(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Check if element is in viewport
    isInViewport: function(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
};

// Optimized scroll handler
const optimizedScrollHandler = Utils.throttle(() => {
    // Update back to top button
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        if (window.pageYOffset > 300) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    }
    
    // Update sticky header
    const header = document.querySelector('.header');
    if (header) {
        if (window.pageYOffset > 100) {
            header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
        }
    }
}, 100);

window.addEventListener('scroll', optimizedScrollHandler);

// Initialize page load animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // Remove loading states
    const loadingElements = document.querySelectorAll('.is-loading');
    loadingElements.forEach(el => el.classList.remove('is-loading'));
});

// Testimonials Slider Functionality
document.addEventListener('DOMContentLoaded', () => {
    const sliderWrapper = document.querySelector('.testimonials-slider-wrapper');
    if (!sliderWrapper) return;
    
    const track = sliderWrapper.querySelector('.testimonials-track');
    const cards = track.querySelectorAll('.testimonial-card');
    const prevBtn = sliderWrapper.querySelector('.slider-prev');
    const nextBtn = sliderWrapper.querySelector('.slider-next');
    const dotsContainer = sliderWrapper.querySelector('.slider-dots');
    
    if (!track || cards.length === 0) return;
    
    let currentIndex = 0;
    let slidesPerView = 1;
    let autoplayInterval;
    
    // Determine slides per view based on screen size
    function updateSlidesPerView() {
        const width = window.innerWidth;
        if (width >= 992) {
            slidesPerView = 3;
        } else if (width >= 768) {
            slidesPerView = 2;
        } else {
            slidesPerView = 1;
        }
    }
    
    // Create dots
    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        const totalSlides = Math.ceil(cards.length / slidesPerView);
        
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'slider-dot';
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
    }
    
    // Update slider position
    function updateSlider() {
        const cardWidth = cards[0].offsetWidth;
        const gap = 30;
        const translateX = -(currentIndex * (cardWidth + gap));
        track.style.transform = `translateX(${translateX}px)`;
        
        // Update dots
        const dots = dotsContainer?.querySelectorAll('.slider-dot');
        if (dots) {
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });
        }
        
        // Update button states
        if (prevBtn) {
            prevBtn.disabled = currentIndex === 0;
        }
        if (nextBtn) {
            const maxIndex = Math.ceil(cards.length / slidesPerView) - 1;
            nextBtn.disabled = currentIndex >= maxIndex;
        }
    }
    
    // Go to specific slide
    function goToSlide(index) {
        const maxIndex = Math.ceil(cards.length / slidesPerView) - 1;
        currentIndex = Math.max(0, Math.min(index, maxIndex));
        updateSlider();
        resetAutoplay();
    }
    
    // Next slide
    function nextSlide() {
        const maxIndex = Math.ceil(cards.length / slidesPerView) - 1;
        if (currentIndex < maxIndex) {
            currentIndex++;
        } else {
            currentIndex = 0; // Loop back to start
        }
        updateSlider();
        resetAutoplay();
    }
    
    // Previous slide
    function prevSlide() {
        if (currentIndex > 0) {
            currentIndex--;
        } else {
            const maxIndex = Math.ceil(cards.length / slidesPerView) - 1;
            currentIndex = maxIndex; // Loop to end
        }
        updateSlider();
        resetAutoplay();
    }
    
    // Autoplay functionality
    function startAutoplay() {
        autoplayInterval = setInterval(() => {
            nextSlide();
        }, 5000); // Change slide every 5 seconds
    }
    
    function stopAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
        }
    }
    
    function resetAutoplay() {
        stopAutoplay();
        startAutoplay();
    }
    
    // Event listeners
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', prevSlide);
    }
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoplay();
    }, { passive: true });
    
    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        startAutoplay();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }
    
    // Keyboard navigation
    track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            prevSlide();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            nextSlide();
        }
    });
    
    // Pause autoplay on hover
    sliderWrapper.addEventListener('mouseenter', stopAutoplay);
    sliderWrapper.addEventListener('mouseleave', startAutoplay);
    
    // Handle window resize
    window.addEventListener('resize', () => {
        updateSlidesPerView();
        createDots();
        currentIndex = 0;
        updateSlider();
    });
    
    // Initialize
    updateSlidesPerView();
    createDots();
    updateSlider();
    startAutoplay();
});

// WhatsApp Contact Function - This will be called after form submission
function sendToWhatsApp(fullName, phone, email, serviceOption) {
    const whatsappNumber = '918096618260';
    
    // Create formatted message
    const message = `*New Contact Form Submission*\n\n` +
                  `*Name:* ${fullName}\n` +
                  `*Phone:* ${phone}\n` +
                  `*Email:* ${email}\n` +
                  `*Service:* ${serviceOption}`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    // Open WhatsApp in new tab
    window.open(whatsappURL, '_blank');
}

// Handle all "Book a Call" buttons to make them call the phone number
document.addEventListener('DOMContentLoaded', () => {
    // Find all buttons and links with "Book a Call" text
    const bookCallElements = document.querySelectorAll('button, a');
    
    bookCallElements.forEach(element => {
        const text = element.textContent.trim();
        if (text.includes('Book a Call') || text.includes('Book a call')) {
            // If it's a button, convert click to phone call
            if (element.tagName === 'BUTTON') {
                element.style.cursor = 'pointer';
                element.addEventListener('click', (e) => {
                    e.preventDefault();
                    // Use U.S. number as primary
                    window.location.href = 'tel:+13072698527';
                });
            }
            // If it's already a link but not a phone link, update it
            else if (element.tagName === 'A' && !element.href.includes('tel:')) {
                element.href = 'tel:+13072698527';
            }
        }
    });
});

// Console welcome message
console.log('%cEPA - EVOLVE Professional Alliance', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cWelcome to EPA - EVOLVE Professional Alliance!', 'color: #6b7280; font-size: 14px;');
console.log('%cAll pages are optimized with enhanced CSS and JavaScript.', 'color: #10b981; font-size: 12px;');

