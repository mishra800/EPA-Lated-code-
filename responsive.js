/* ============================================
   RESPONSIVE JAVASCRIPT
   For EPA - EVOLVE Professional Alliance
   ============================================ */

(function() {
    'use strict';
    
    // Wait for DOM to be ready
    document.addEventListener('DOMContentLoaded', function() {
        
        // ============================================
        // MOBILE NAVIGATION
        // ============================================
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');
        
        if (hamburger && navMenu) {
            hamburger.addEventListener('click', function() {
                navMenu.classList.toggle('active');
                hamburger.classList.toggle('active');
                
                // Animate hamburger icon
                const spans = hamburger.querySelectorAll('span');
                if (hamburger.classList.contains('active')) {
                    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                    spans[1].style.opacity = '0';
                    spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
                } else {
                    spans[0].style.transform = 'none';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'none';
                }
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', function(event) {
                if (!hamburger.contains(event.target) && !navMenu.contains(event.target)) {
                    navMenu.classList.remove('active');
                    hamburger.classList.remove('active');
                    const spans = hamburger.querySelectorAll('span');
                    spans[0].style.transform = 'none';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'none';
                }
            });
        }
        
        // ============================================
        // DROPDOWN MENUS
        // ============================================
        const dropdowns = document.querySelectorAll('.dropdown');
        
        dropdowns.forEach(function(dropdown) {
            const link = dropdown.querySelector('a');
            
            if (link) {
                link.addEventListener('click', function(e) {
                    // On mobile, toggle dropdown
                    if (window.innerWidth < 768) {
                        e.preventDefault();
                        dropdown.classList.toggle('active');
                        
                        // Close other dropdowns
                        dropdowns.forEach(function(otherDropdown) {
                            if (otherDropdown !== dropdown) {
                                otherDropdown.classList.remove('active');
                            }
                        });
                    }
                });
            }
        });
        
        // ============================================
        // SMOOTH SCROLLING
        // ============================================
        const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
        
        smoothScrollLinks.forEach(function(link) {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Skip if it's just "#"
                if (href === '#') return;
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    
                    // Close mobile menu if open
                    if (navMenu) {
                        navMenu.classList.remove('active');
                    }
                    
                    // Smooth scroll to target
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
        
        // ============================================
        // RESPONSIVE IMAGES
        // ============================================
        function handleResponsiveImages() {
            const images = document.querySelectorAll('img[data-src-mobile], img[data-src-tablet], img[data-src-desktop]');
            
            images.forEach(function(img) {
                const width = window.innerWidth;
                let newSrc = '';
                
                if (width < 768 && img.dataset.srcMobile) {
                    newSrc = img.dataset.srcMobile;
                } else if (width < 968 && img.dataset.srcTablet) {
                    newSrc = img.dataset.srcTablet;
                } else if (img.dataset.srcDesktop) {
                    newSrc = img.dataset.srcDesktop;
                }
                
                if (newSrc && img.src !== newSrc) {
                    img.src = newSrc;
                }
            });
        }
        
        // ============================================
        // STICKY HEADER
        // ============================================
        const header = document.querySelector('.header');
        let lastScroll = 0;
        
        if (header) {
            window.addEventListener('scroll', function() {
                const currentScroll = window.pageYOffset;
                
                if (currentScroll > 100) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
                
                lastScroll = currentScroll;
            });
        }
        
        // ============================================
        // FORM VALIDATION
        // ============================================
        const forms = document.querySelectorAll('form');
        
        forms.forEach(function(form) {
            form.addEventListener('submit', function(e) {
                const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
                let isValid = true;
                
                inputs.forEach(function(input) {
                    if (!input.value.trim()) {
                        isValid = false;
                        input.classList.add('error');
                        
                        // Remove error class on input
                        input.addEventListener('input', function() {
                            this.classList.remove('error');
                        });
                    }
                });
                
                if (!isValid) {
                    e.preventDefault();
                    alert('Please fill in all required fields.');
                }
            });
        });
        
        // ============================================
        // MODAL HANDLING
        // ============================================
        const modalTriggers = document.querySelectorAll('[data-modal]');
        const modals = document.querySelectorAll('.modal, .contact-modal');
        const modalCloses = document.querySelectorAll('.modal-close, #closeModal');
        const modalBackdrops = document.querySelectorAll('.modal-backdrop, #modalBackdrop');
        
        // Open modal
        modalTriggers.forEach(function(trigger) {
            trigger.addEventListener('click', function(e) {
                e.preventDefault();
                const modalId = this.dataset.modal;
                const modal = document.getElementById(modalId) || document.querySelector('.contact-modal');
                
                if (modal) {
                    modal.style.display = 'flex';
                    document.body.style.overflow = 'hidden';
                }
            });
        });
        
        // Close modal
        modalCloses.forEach(function(closeBtn) {
            closeBtn.addEventListener('click', function() {
                const modal = this.closest('.modal, .contact-modal');
                if (modal) {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });
        
        // Close modal on backdrop click
        modalBackdrops.forEach(function(backdrop) {
            backdrop.addEventListener('click', function() {
                const modal = this.closest('.modal, .contact-modal');
                if (modal) {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });
        
        // Close modal on ESC key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                modals.forEach(function(modal) {
                    modal.style.display = 'none';
                });
                document.body.style.overflow = 'auto';
            }
        });
        
        // ============================================
        // RESIZE HANDLER
        // ============================================
        let resizeTimer;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                handleResponsiveImages();
                
                // Close mobile menu on resize to desktop
                if (window.innerWidth >= 768 && navMenu) {
                    navMenu.classList.remove('active');
                    if (hamburger) {
                        hamburger.classList.remove('active');
                    }
                }
            }, 250);
        });
        
        // ============================================
        // LAZY LOADING IMAGES
        // ============================================
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver(function(entries, observer) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.classList.add('loaded');
                            observer.unobserve(img);
                        }
                    }
                });
            });
            
            const lazyImages = document.querySelectorAll('img[data-src]');
            lazyImages.forEach(function(img) {
                imageObserver.observe(img);
            });
        }
        
        // ============================================
        // PREVENT LAYOUT SHIFT
        // ============================================
        function preventLayoutShift() {
            const images = document.querySelectorAll('img:not([width]):not([height])');
            
            images.forEach(function(img) {
                if (img.complete) {
                    setImageDimensions(img);
                } else {
                    img.addEventListener('load', function() {
                        setImageDimensions(this);
                    });
                }
            });
        }
        
        function setImageDimensions(img) {
            if (!img.hasAttribute('width') && !img.hasAttribute('height')) {
                const width = img.naturalWidth;
                const height = img.naturalHeight;
                
                if (width && height) {
                    img.setAttribute('width', width);
                    img.setAttribute('height', height);
                }
            }
        }
        
        // Initialize
        handleResponsiveImages();
        preventLayoutShift();
        
        // ============================================
        // ACCESSIBILITY IMPROVEMENTS
        // ============================================
        
        // Add keyboard navigation for dropdowns
        const dropdownLinks = document.querySelectorAll('.dropdown > a');
        dropdownLinks.forEach(function(link) {
            link.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });
        });
        
        // Focus trap for modals
        modals.forEach(function(modal) {
            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            if (focusableElements.length > 0) {
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                
                modal.addEventListener('keydown', function(e) {
                    if (e.key === 'Tab') {
                        if (e.shiftKey && document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement.focus();
                        } else if (!e.shiftKey && document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement.focus();
                        }
                    }
                });
            }
        });
        
        console.log('Responsive JavaScript initialized successfully');
    });
})();
