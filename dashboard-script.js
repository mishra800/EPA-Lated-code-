// Dashboard JavaScript - Version 2.3 (Fixed Storage Access Issues)

let selectedDate = null;
let selectedTime = null;
let currentMonth = new Date();

// Safe storage access functions
function safeGetItem(key, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        return storageObj.getItem(key);
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return null;
    }
}

function safeSetItem(key, value, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.setItem(key, value);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return false;
    }
}

function safeRemoveItem(key, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.removeItem(key);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return false;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // DO NOT clear application data on dashboard load - this was causing login issues
    // clearAllApplicationData(); // REMOVED - this was clearing user login data
    
    // Wait for all scripts to load before initializing
    setTimeout(() => {
        // Initialize real-time dashboard first
        if (typeof initializeRealTimeDashboard === 'function') {
            initializeRealTimeDashboard();
        } else {
            console.warn('initializeRealTimeDashboard function not available');
        }
    }, 100);
    
    // Check if user is logged in - check both storage types with more robust checking
    let userData = null;
    let isLoggedIn = false;
    let userEmail = null;
    let currentClientId = null;
    
    console.log('Starting authentication check...');
    
    // Try to get comprehensive user data first
    const savedUserStr = safeGetItem('epa_user') || safeGetItem('epa_user', 'sessionStorage');
    if (savedUserStr) {
        try {
            userData = JSON.parse(savedUserStr);
            isLoggedIn = userData.isLoggedIn;
            userEmail = userData.email;
            currentClientId = userData.clientId;
            console.log('User data restored from epa_user:', userData);
        } catch (error) {
            console.warn('Error parsing user data:', error);
        }
    }
    
    // Fallback to individual items if comprehensive data not found
    if (!isLoggedIn) {
        const loginFlag = safeGetItem('isLoggedIn') || safeGetItem('isLoggedIn', 'sessionStorage');
        isLoggedIn = loginFlag === 'true' || loginFlag === true;
        userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
        currentClientId = safeGetItem('currentClientId') || safeGetItem('currentClientId', 'sessionStorage');
        console.log('Fallback auth check:', { loginFlag, isLoggedIn, userEmail, currentClientId });
    }

    console.log('Final auth status:', { isLoggedIn, userEmail, currentClientId });

    if (!isLoggedIn) {
        console.log('User not logged in, redirecting to signin');
        alert('Session expired or not logged in. Please sign in again.');
        // Use replace to prevent back button issues
        window.location.replace('signin.html');
        return;
    }
    
    console.log('User is logged in:', { userEmail, currentClientId });

    // Update client ID display
    updateClientIdDisplay(currentClientId, userEmail);

    // Update email display if element exists
    const emailText = document.querySelector('.email-text');
    if (emailText && userEmail) {
        emailText.textContent = userEmail;
    }

    // Handle logout (profile button click) - This is now handled by the dropdown
    // The profile button now shows a dropdown instead of direct logout

    // Handle Upload Documents button click
    const uploadDocsBtn = document.querySelector('.btn-upload-docs');
    if (uploadDocsBtn) {
        uploadDocsBtn.addEventListener('click', function() {
            // Show upload documents content
            showUploadDocumentsContent();
            
            // Also update the sidebar to show Upload Documents as active
            const sidebarItems = document.querySelectorAll('.sidebar-item');
            sidebarItems.forEach(i => i.classList.remove('active'));
            
            // Find and activate the Upload Documents sidebar item
            sidebarItems.forEach(item => {
                if (item.querySelector('span').textContent === 'Upload Documents') {
                    item.classList.add('active');
                }
            });
        });
    }

    // Handle sidebar navigation
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    sidebarItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            sidebarItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Check which menu item was clicked
            const itemText = this.querySelector('span').textContent;
            if (itemText === 'Schedule Meeting') {
                closeUploadPanel();
                showScheduleMeetingContent();
            } else if (itemText === 'Upload Documents') {
                showUploadDocumentsContent();
            } else if (itemText === 'Tax Summary') {
                closeSidePanel();
                closeUploadPanel();
                showTaxSummaryContent();
            } else if (itemText === 'Tax Organizer') {
                closeSidePanel();
                closeUploadPanel();
                showTaxOrganizerContent();
            } else if (itemText === 'Tax Document') {
                closeSidePanel();
                closeUploadPanel();
                showTaxDocumentContent();
            } else if (itemText === 'Dashboard') {
                closeSidePanel();
                closeUploadPanel();
                showDashboardContent();
            } else {
                closeSidePanel();
                closeUploadPanel();
            }
        });
    });

    // Initialize calendar modal
    initializeCalendarModal();
    
    // Load dashboard content with enhanced progress timeline
    setTimeout(() => {
        try {
            console.log('Loading dashboard...');
            const dashboardContent = document.getElementById('dashboardContent');
            if (dashboardContent) {
                dashboardContent.innerHTML = `
                    <div class="dashboard-main">
                        <div class="dashboard-header">
                            <h1><i class="fas fa-tachometer-alt"></i> Tax Service Dashboard</h1>
                            <p>Track your progress through our comprehensive tax service workflow</p>
                        </div>
                        
                        <!-- Progress Timeline -->
                        <div class="progress-timeline">
                            <div class="timeline-container">
                                <div class="timeline-step" id="step-schedule" data-step="schedule-meeting">
                                    <div class="step-indicator">
                                        <div class="step-number">1</div>
                                        <div class="step-icon"><i class="fas fa-calendar-alt"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Schedule Meeting</h3>
                                        <p>Book consultation with tax expert</p>
                                        <div class="step-status" id="status-schedulemeeting">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-interview" data-step="interview">
                                    <div class="step-indicator">
                                        <div class="step-number">2</div>
                                        <div class="step-icon"><i class="fas fa-comments"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Tax Organizer</h3>
                                        <p>Fill and save tax organizer</p>
                                        <div class="step-status" id="status-interview">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-documents" data-step="upload-documents">
                                    <div class="step-indicator">
                                        <div class="step-number">3</div>
                                        <div class="step-icon"><i class="fas fa-file-upload"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Documents Pending</h3>
                                        <p>Upload required tax documents</p>
                                        <div class="step-status" id="status-uploaddocuments">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-preparation" data-step="preparation">
                                    <div class="step-indicator">
                                        <div class="step-number">4</div>
                                        <div class="step-icon"><i class="fas fa-calculator"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Preparation Pending</h3>
                                        <p>Tax return preparation in progress</p>
                                        <div class="step-status" id="status-preparation">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-review" data-step="review">
                                    <div class="step-indicator">
                                        <div class="step-number">5</div>
                                        <div class="step-icon"><i class="fas fa-search"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Review Pending</h3>
                                        <p>Review and approve tax return</p>
                                        <div class="step-status" id="status-review">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-payment" data-step="payment">
                                    <div class="step-indicator">
                                        <div class="step-number">6</div>
                                        <div class="step-icon"><i class="fas fa-credit-card"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Payment Pending</h3>
                                        <p>Complete service payment</p>
                                        <div class="step-status" id="status-payment">Pending</div>
                                    </div>
                                    <div class="step-connector"></div>
                                </div>
                                
                                <div class="timeline-step" id="step-filing" data-step="filing">
                                    <div class="step-indicator">
                                        <div class="step-number">7</div>
                                        <div class="step-icon"><i class="fas fa-paper-plane"></i></div>
                                    </div>
                                    <div class="step-content">
                                        <h3>Filing Pending</h3>
                                        <p>Submit tax return to IRS</p>
                                        <div class="step-status" id="status-filing">Pending</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Quick Actions -->
                        <div class="quick-actions">
                            <h2>Quick Actions</h2>
                            <div class="action-buttons">
                                <button class="action-btn" onclick="simulateStepCompletion('schedule-meeting')">
                                    <i class="fas fa-calendar-check"></i>
                                    Complete Schedule Meeting
                                </button>
                                <button class="action-btn" onclick="simulateStepCompletion('interview')">
                                    <i class="fas fa-check-circle"></i>
                                    Complete Interview
                                </button>
                                <button class="action-btn" onclick="simulateStepCompletion('upload-documents')">
                                    <i class="fas fa-upload"></i>
                                    Complete Document Upload
                                </button>
                                <button class="action-btn" onclick="resetProgress()">
                                    <i class="fas fa-redo"></i>
                                    Reset Progress
                                </button>
                            </div>
                        </div>
                    </div>
                `;

                // Initialize progress tracking
                initializeProgressTracking();

                
                // Initialize timeline interaction
                setTimeout(() => {
                    initializeTimelineInteraction();
                }, 100);
                
                console.log('Dashboard loaded successfully');
            } else {
                console.error('Dashboard content element not found');
            }
        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    }, 500);
    
    // Ensure Dashboard sidebar item is active by default
    const dashboardSidebarItem = document.querySelector('.sidebar-item');
    if (dashboardSidebarItem) {
        dashboardSidebarItem.classList.add('active');
    }

    // Initialize profile dropdown and modals
    initializeProfileDropdown();
    initializeProfileModals();
    loadUserProfile();

    // Initialize forgot password flow
    initializeForgotPasswordFlow();
    
    // Set default security answers for demo (in real app, these would be set during registration)
    if (!safeGetItem('securityAnswer1')) {
        safeSetItem('securityAnswer1', 'fluffy');
        safeSetItem('securityAnswer2', 'new york');
        safeSetItem('securityAnswer3', 'smith');
    }

    // Track dashboard access (with error handling)
    trackUserActivity('Dashboard accessed');

    // Track sidebar navigation
    sidebarItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionName = this.querySelector('span')?.textContent || 'Unknown Section';
            trackUserActivity(`Navigated to ${sectionName}`);
        });
    });
    // -- Mobile Sidebar Toggle Logic --
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const sidebar = document.querySelector('.sidebar');

    function toggleSidebar() {
        if (sidebar && sidebarOverlay) {
            sidebar.classList.toggle('active');
            sidebarOverlay.classList.toggle('active');
        }
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleSidebar();
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            toggleSidebar();
        });
    }
    
    // Close sidebar when clicking a sidebar item on mobile
    if (window.innerWidth <= 1023) {
        const sidebarLinks = document.querySelectorAll('.sidebar-item');
        sidebarLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (sidebar && sidebar.classList.contains('active')) {
                    toggleSidebar();
                }
            });
        });
    }

});

function initializeCalendarModal() {
    const confirmBtn = document.querySelector('.btn-confirm-meeting');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');

    // Month navigation
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            currentMonth.setMonth(currentMonth.getMonth() - 1);
            renderCalendar();
        });
    }

    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', () => {
            currentMonth.setMonth(currentMonth.getMonth() + 1);
            renderCalendar();
        });
    }

    // Confirm meeting
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            if (selectedDate && selectedTime) {
                // Show confirmation message
                if (window.realTimeDashboard) {
                    window.realTimeDashboard.showNotification({
                        type: 'success',
                        title: 'Meeting Scheduled!',
                        message: `Meeting scheduled for ${selectedDate} at ${selectedTime}`,
                        duration: 5000
                    });
                } else {
                    alert(`Meeting scheduled for ${selectedDate} at ${selectedTime}`);
                }
                
                // Update progress to completed when meeting is confirmed
                updateProgress('schedule-meeting', true);
                
                // Log the action for real-time updates
                if (window.realTimeDashboard) {
                    window.realTimeDashboard.logUserAction('Meeting Scheduled', `${selectedDate} at ${selectedTime}`);
                }
                
                // Return to dashboard
                setTimeout(() => {
                    showDashboardContent();
                }, 1500);
            }
        });
    }
}

function showScheduleMeetingContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'none';
    scheduleMeetingContent.classList.add('active');
    uploadDocumentsContent.classList.remove('active');
    
    renderCalendar();
}

function showUploadDocumentsContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'none';
    scheduleMeetingContent.classList.remove('active');
    uploadDocumentsContent.classList.add('active');
    
    // Initialize tab functionality
    initializeUploadTabs();
    
    // Initialize upload functionality
    initializeUploadFunctionality();
}

// Progress Tracking System
let progressData = {
    'schedule-meeting': false,
    'interview': false,
    'upload-documents': false,
    'preparation': false,
    'review': false,
    'payment': false,
    'filing': false
};

function initializeProgressTracking() {
    // Load progress from localStorage with error handling
    const savedProgress = safeGetItem('taxProgressData');
    if (savedProgress) {
        try {
            progressData = JSON.parse(savedProgress);
            console.log('Loaded progress data:', progressData);
        } catch (error) {
            console.warn('Error parsing progress data:', error);
            progressData = {
                'schedule-meeting': false,
                'interview': false,
                'upload-documents': false,
                'preparation': false,
                'review': false,
                'payment': false,
                'filing': false
            };
        }
    } else {
        console.log('No saved progress data, using defaults:', progressData);
    }
    
    // Update all progress displays
    updateAllProgress();
}

function updateProgress(section, completed) {
    if (typeof progressData === 'undefined') {
        console.warn('progressData not initialized yet');
        return;
    }
    
    progressData[section] = completed;
    
    // Save to localStorage
    safeSetItem('taxProgressData', JSON.stringify(progressData));
    
    // Sync to NAS (New)
    try {
        const currentUserStr = safeGetItem('epa_user') || safeGetItem('epa_user', 'sessionStorage');
        if (currentUserStr) {
            const user = JSON.parse(currentUserStr);
            if (user.clientId) {
                // Save progress keyed by Client ID
                const progressRecord = {
                    id: user.clientId, // Use clientId as the record ID
                    clientId: user.clientId,
                    progress: progressData,
                    lastUpdated: new Date().toISOString()
                };
                
                fetch('http://localhost:10000/api/storage/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ data: progressRecord })
                }).catch(err => console.warn('NAS Sync inactive (Progress)'));
            }
        }
    } catch (e) {
        console.warn('Error syncing progress to NAS:', e);
    }
    
    // Update displays
    updateAllProgress();
    
    // Send real-time update
    if (window.realTimeDashboard) {
        window.realTimeDashboard.updateStep(section, completed);
        window.realTimeDashboard.logUserAction('Progress Updated', `${section}: ${completed ? 'completed' : 'pending'}`);
    }
    
    console.log(`Progress updated: ${section} = ${completed}`);
}

function updateAllProgress() {
    // Update each timeline step
    Object.keys(progressData).forEach((section, index) => {
        const isCompleted = progressData[section];
        const stepElement = document.getElementById(`step-${index + 1}`);
        
        if (stepElement) {
            if (isCompleted) {
                stepElement.classList.add('completed');
                stepElement.classList.remove('active', 'pending');
                
                const statusElement = stepElement.querySelector('.step-status');
                if (statusElement) statusElement.textContent = 'COMPLETED';
            } else {
                stepElement.classList.remove('completed');
                stepElement.classList.add('pending');
                
                const statusElement = stepElement.querySelector('.step-status');
                if (statusElement) statusElement.textContent = 'PENDING';
            }
        }
    });
    
    // Update active step (first incomplete step)
    const completedSteps = Object.values(progressData).filter(Boolean).length;
    const totalSteps = Object.keys(progressData).length;
    
    // Remove active class from all steps
    document.querySelectorAll('.timeline-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Add active class to current step
    if (completedSteps < totalSteps) {
        const activeStep = document.getElementById(`step-${completedSteps + 1}`);
        if (activeStep) {
            activeStep.classList.add('active');
            activeStep.classList.remove('pending');
        }
    }
    
    // Update progress line
    const progressLine = document.getElementById('progressLine');
    if (progressLine) {
        const progressPercent = (completedSteps / totalSteps) * 100;
        progressLine.style.width = progressPercent + '%';
    }
    
    // Update stats
    updateProgressStats();
    
    console.log(`Progress: ${completedSteps}/${totalSteps} steps completed`);
}

function updateProgressStats() {
    const completedSteps = Object.values(progressData).filter(Boolean).length;
    const totalSteps = Object.keys(progressData).length;
    const pendingSteps = totalSteps - completedSteps;
    const progressPercent = Math.round((completedSteps / totalSteps) * 100);
    
    // Update stat numbers
    const completedCountEl = document.getElementById('completedCount');
    const pendingCountEl = document.getElementById('pendingCount');
    const progressPercentEl = document.getElementById('progressPercent');
    
    if (completedCountEl) completedCountEl.textContent = completedSteps;
    if (pendingCountEl) pendingCountEl.textContent = pendingSteps;
    if (progressPercentEl) progressPercentEl.textContent = progressPercent + '%';
    
    // Update current step info
    const currentStepInfo = document.getElementById('currentStepInfo');
    if (currentStepInfo) {
        const stepNames = [
            'Schedule Meeting',
            'Tax Organizer', 
            'Documents Pending',
            'Preparation Pending',
            'Review Pending',
            'Payment Pending',
            'Filing Pending'
        ];
        
        const currentStepIndex = completedSteps < totalSteps ? completedSteps : totalSteps - 1;
        const stepNameEl = currentStepInfo.querySelector('.step-name');
        if (stepNameEl) {
            stepNameEl.textContent = completedSteps >= totalSteps ? 'All Steps Completed!' : stepNames[currentStepIndex];
        }
    }
    
    // Update last updated time
    updateLastUpdatedTime();
}

function updateLastUpdatedTime() {
    const lastUpdatedEl = document.getElementById('lastUpdated');
    if (lastUpdatedEl) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        });
        lastUpdatedEl.textContent = `Updated at ${timeString}`;
    }
}

function initializeRealTimeUpdates() {
    // Update timestamp every minute
    setInterval(updateLastUpdatedTime, 60000);
    
    // Simulate real-time progress updates every 30 seconds (for demo)
    setInterval(() => {
        // Add some visual feedback for real-time updates
        const statusPanel = document.querySelector('.status-panel');
        if (statusPanel) {
            statusPanel.classList.add('updating');
            setTimeout(() => {
                statusPanel.classList.remove('updating');
            }, 1000);
        }
        updateLastUpdatedTime();
    }, 30000);
    
    // Initialize current timestamp
    updateLastUpdatedTime();
}

// Function to simulate step completion (for testing)
function simulateStepCompletion(step) {
    // Update progress locally first
    updateProgress(step, true);
    
    // Send real-time update if available
    if (window.realTimeDashboard) {
        window.realTimeDashboard.completeStep(step);
    }
    
    // Show completion message
    const stepNames = {
        'schedule-meeting': 'Schedule Meeting',
        'interview': 'Tax Organizer',
        'upload-documents': 'Document Upload',
        'preparation': 'Preparation',
        'review': 'Review',
        'payment': 'Payment',
        'filing': 'Filing'
    };
    
    // Use real-time notification instead of alert
    if (window.realTimeDashboard) {
        window.realTimeDashboard.showNotification({
            type: 'success',
            title: 'Step Completed!',
            message: `${stepNames[step]} has been completed successfully.`,
            duration: 4000
        });
    } else {
        alert(`${stepNames[step]} completed successfully!`);
    }
}

// Function to reset all progress
function resetProgress() {
    if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
        Object.keys(progressData).forEach(key => {
            progressData[key] = false;
        });
        safeSetItem('taxProgressData', JSON.stringify(progressData));
        updateAllProgress();
        
        // Send real-time update
        if (window.realTimeDashboard) {
            window.realTimeDashboard.logUserAction('Progress Reset', 'All progress has been reset');
            window.realTimeDashboard.showNotification({
                type: 'info',
                title: 'Progress Reset',
                message: 'All progress has been reset successfully.',
                duration: 3000
            });
        } else {
            alert('Progress has been reset.');
        }
    }
}

// Make timeline steps clickable
function initializeTimelineInteraction() {
    const timelineSteps = document.querySelectorAll('.timeline-step');
    timelineSteps.forEach(step => {
        step.addEventListener('click', function() {
            const stepType = this.dataset.step;
            navigateToStep(stepType);
        });
        
        // Add hover effect
        step.style.cursor = 'pointer';
    });
}

function navigateToStep(stepType) {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    
    switch(stepType) {
        case 'schedule-meeting':
            // Find and click the Schedule Meeting sidebar item
            sidebarItems.forEach(item => {
                if (item.querySelector('span').textContent === 'Schedule Meeting') {
                    item.click();
                }
            });
            break;
        case 'upload-documents':
            // Find and click the Upload Documents sidebar item
            sidebarItems.forEach(item => {
                if (item.querySelector('span').textContent === 'Upload Documents') {
                    item.click();
                }
            });
            break;
        case 'interview':
        case 'preparation':
        case 'review':
        case 'payment':
        case 'filing':
            alert(`${stepType.charAt(0).toUpperCase() + stepType.slice(1)} functionality coming soon!`);
            break;
        default:
            console.log('Unknown step type:', stepType);
    }
}

function trackScheduleMeetingProgress() {
    // Check if both date and time are selected
    if (selectedDate && selectedTime) {
        updateProgress('schedule-meeting', 50);
    } else {
        updateProgress('schedule-meeting', 20); // Just for visiting the section
    }
}

function trackUploadDocumentsProgress() {
    // This would be called when documents are uploaded
    // Check if documents have been successfully uploaded
    const docTypeSelected = document.querySelector('input[name="docType"]:checked');
    const filesUploaded = document.querySelectorAll('.file-item').length;
    
    // Mark as completed if both document type is selected and files are uploaded
    if (docTypeSelected && filesUploaded > 0) {
        updateProgress('upload-documents', true);
        alert('Document upload completed successfully!');
    }
}

function initializeUploadFunctionality() {
    const fileInput = document.getElementById('fileInput');
    const fileUploadArea = document.getElementById('fileUploadArea');
    const fileList = document.getElementById('fileList');
    const uploadSubmitBtn = document.getElementById('btnUploadSubmit');
    const uploadResetBtn = document.getElementById('btnUploadReset');
    const docTypeOptions = document.querySelectorAll('input[name="docType"]');
    
    let selectedFiles = [];
    
    // File input change handler
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            handleFileSelection(e.target.files);
        });
    }
    
    // Drag and drop handlers
    if (fileUploadArea) {
        fileUploadArea.addEventListener('click', () => fileInput?.click());
        
        fileUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUploadArea.classList.add('drag-over');
        });
        
        fileUploadArea.addEventListener('dragleave', () => {
            fileUploadArea.classList.remove('drag-over');
        });
        
        fileUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUploadArea.classList.remove('drag-over');
            handleFileSelection(e.dataTransfer.files);
        });
    }
    
    // Doc type change handler
    docTypeOptions.forEach(option => {
        option.addEventListener('change', updateUploadButton);
    });
    
    // Upload submit handler
    if (uploadSubmitBtn) {
        uploadSubmitBtn.addEventListener('click', function() {
            const selectedDocType = document.querySelector('input[name="docType"]:checked');
            if (selectedDocType && selectedFiles.length > 0) {
                // Simulate upload process
                simulateUpload();
            }
        });
    }
    
    // Reset handler
    if (uploadResetBtn) {
        uploadResetBtn.addEventListener('click', function() {
            resetUploadForm();
        });
    }
    
    function handleFileSelection(files) {
        Array.from(files).forEach(file => {
            if (file.size <= 10 * 1024 * 1024) { // 10MB limit
                selectedFiles.push(file);
                addFileToList(file);
            } else {
                alert(`File "${file.name}" is too large. Maximum size is 10MB.`);
            }
        });
        updateUploadButton();
    }
    
    function addFileToList(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file-alt"></i>
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <button class="file-remove" onclick="removeFile('${file.name}')">
                <i class="fas fa-times"></i>
            </button>
        `;
        fileList?.appendChild(fileItem);
        
        // Hide upload placeholder if files are added
        const uploadPlaceholder = document.querySelector('.upload-placeholder');
        if (uploadPlaceholder && selectedFiles.length > 0) {
            uploadPlaceholder.style.display = 'none';
        }
    }
    
    function updateUploadButton() {
        const selectedDocType = document.querySelector('input[name="docType"]:checked');
        const hasFiles = selectedFiles.length > 0;
        
        if (uploadSubmitBtn) {
            uploadSubmitBtn.disabled = !(selectedDocType && hasFiles);
        }
    }
    
    function simulateUpload() {
        uploadSubmitBtn.disabled = true;
        uploadSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        
        // Log upload start
        if (window.realTimeDashboard) {
            window.realTimeDashboard.logUserAction('Document Upload Started', `${selectedFiles.length} files`);
        }
        
        // Simulate upload delay
        setTimeout(() => {
            uploadSubmitBtn.innerHTML = '<i class="fas fa-check"></i> Upload Complete';
            uploadSubmitBtn.style.background = '#10b981';
            
            // Mark upload documents as completed in progress tracking
            updateProgress('upload-documents', true);
            
            // Save document data for admin access
            saveDocumentSubmission();
            
            // Show success message with real-time notification
            if (window.realTimeDashboard) {
                window.realTimeDashboard.showNotification({
                    type: 'success',
                    title: 'Upload Complete!',
                    message: `${selectedFiles.length} document(s) uploaded successfully`,
                    duration: 4000
                });
                
                // Log completion
                window.realTimeDashboard.logUserAction('Documents Uploaded', `${selectedFiles.length} files completed`);
            } else {
                alert('Documents uploaded successfully!');
            }
            
            // Reset form after delay
            setTimeout(() => {
                resetUploadForm();
            }, 2000);
        }, 2000);
    }
    
    function resetUploadForm() {
        selectedFiles = [];
        if (fileList) fileList.innerHTML = '';
        if (fileInput) fileInput.value = '';
        
        // Reset doc type selection
        const firstDocType = document.querySelector('input[name="docType"]');
        if (firstDocType) firstDocType.checked = true;
        
        // Reset remarks
        const remarksTextarea = document.getElementById('remarks');
        if (remarksTextarea) remarksTextarea.value = '';
        
        // Show upload placeholder
        const uploadPlaceholder = document.querySelector('.upload-placeholder');
        if (uploadPlaceholder) uploadPlaceholder.style.display = 'block';
        
        // Reset upload button
        if (uploadSubmitBtn) {
            uploadSubmitBtn.disabled = false;
            uploadSubmitBtn.innerHTML = '<i class="fas fa-upload"></i> Upload Documents';
            uploadSubmitBtn.style.background = '';
        }
        
        updateUploadButton();
    }
    
    // Global function for removing files
    window.removeFile = function(fileName) {
        selectedFiles = selectedFiles.filter(file => file.name !== fileName);
        
        // Remove from DOM
        const fileItems = document.querySelectorAll('.file-item');
        fileItems.forEach(item => {
            if (item.querySelector('.file-name').textContent === fileName) {
                item.remove();
            }
        });
        
        // Show placeholder if no files
        if (selectedFiles.length === 0) {
            const uploadPlaceholder = document.querySelector('.upload-placeholder');
            if (uploadPlaceholder) uploadPlaceholder.style.display = 'block';
        }
        
        updateUploadButton();
    };
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Initialize upload button state
    updateUploadButton();
}

function openScheduleMeetingModal() {
    // This function is kept for backward compatibility but now just calls showScheduleMeetingContent
    showScheduleMeetingContent();
}

function closeSidePanel() {
    // Reset selected values
    selectedDate = null;
    selectedTime = null;
    const confirmBtn = document.querySelector('.btn-confirm-meeting');
    if (confirmBtn) {
        confirmBtn.disabled = true;
    }
}

function renderCalendar() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    const currentMonthEl = document.getElementById('currentMonth');
    currentMonthEl.textContent = `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;

    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';

    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const today = new Date();

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay.getDay(); i++) {
        const emptyDay = document.createElement('div');
        calendarDays.appendChild(emptyDay);
    }

    // Add days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        dayEl.textContent = day;

        const currentDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
        
        // Disable past dates
        if (currentDate < today.setHours(0, 0, 0, 0)) {
            dayEl.classList.add('disabled');
        } else {
            // Mark today
            if (currentDate.toDateString() === new Date().toDateString()) {
                dayEl.classList.add('today');
            }

            dayEl.addEventListener('click', function() {
                if (!this.classList.contains('disabled')) {
                    document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                    this.classList.add('selected');
                    selectedDate = `${monthNames[currentMonth.getMonth()]} ${day}, ${currentMonth.getFullYear()}`;
                    renderTimeSlots();
                }
            });
        }

        calendarDays.appendChild(dayEl);
    }
}

function renderTimeSlots() {
    const timeSlotsContainer = document.getElementById('timeSlots');
    timeSlotsContainer.innerHTML = '';

    const timeSlots = [
        '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
        '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
        '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
        '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
    ];

    timeSlots.forEach(time => {
        const slotEl = document.createElement('div');
        slotEl.className = 'time-slot';
        slotEl.textContent = time;
        
        slotEl.addEventListener('click', function() {
            document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
            this.classList.add('selected');
            selectedTime = time;
            document.querySelector('.btn-confirm-meeting').disabled = false;
        });

        timeSlotsContainer.appendChild(slotEl);
    });
}

// Legacy functions - kept for compatibility
function openUploadPanel() {
    // Now redirects to the new upload documents content
    showUploadDocumentsContent();
}

function closeUploadPanel() {
    // Legacy function - no longer needed but kept for compatibility
}

// Content Display Functions
function showDashboardContent() {
    try {
        const dashboardContent = document.getElementById('dashboardContent');
        const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
        const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
        
        if (!dashboardContent) {
            console.error('dashboardContent element not found');
            return;
        }
        
        dashboardContent.style.display = 'block';
        if (scheduleMeetingContent) scheduleMeetingContent.classList.remove('active');
        if (uploadDocumentsContent) uploadDocumentsContent.classList.remove('active');
        const taxOrganizerContent = document.getElementById('taxOrganizerContent');
        if (taxOrganizerContent) taxOrganizerContent.classList.remove('active');
        
        // Load the new timeline dashboard content
        dashboardContent.innerHTML = `
            <div class="dashboard-main">
                <div class="dashboard-header">
                    <h1><i class="fas fa-tachometer-alt"></i> Tax Service Dashboard</h1>
                    <p>Track your progress through our comprehensive tax service workflow</p>
                </div>
                
                <!-- Progress Timeline -->
                <div class="progress-timeline">
                    <div class="timeline-container">
                        <div class="timeline-step" id="step-schedule" data-step="schedule-meeting">
                            <div class="step-indicator">
                                <div class="step-number">1</div>
                                <div class="step-icon"><i class="fas fa-calendar-alt"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Schedule Meeting</h3>
                                <p>Book consultation with tax expert</p>
                                <div class="step-status" id="status-schedulemeeting">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-interview" data-step="interview">
                            <div class="step-indicator">
                                <div class="step-number">2</div>
                                <div class="step-icon"><i class="fas fa-comments"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Tax Organizer</h3>
                                <p>Fill and save tax organizer</p>
                                <div class="step-status" id="status-interview">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-documents" data-step="upload-documents">
                            <div class="step-indicator">
                                <div class="step-number">3</div>
                                <div class="step-icon"><i class="fas fa-file-upload"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Documents Pending</h3>
                                <p>Upload required tax documents</p>
                                <div class="step-status" id="status-uploaddocuments">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-preparation" data-step="preparation">
                            <div class="step-indicator">
                                <div class="step-number">4</div>
                                <div class="step-icon"><i class="fas fa-calculator"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Preparation Pending</h3>
                                <p>Tax return preparation in progress</p>
                                <div class="step-status" id="status-preparation">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-review" data-step="review">
                            <div class="step-indicator">
                                <div class="step-number">5</div>
                                <div class="step-icon"><i class="fas fa-search"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Review Pending</h3>
                                <p>Review and approve tax return</p>
                                <div class="step-status" id="status-review">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-payment" data-step="payment">
                            <div class="step-indicator">
                                <div class="step-number">6</div>
                                <div class="step-icon"><i class="fas fa-credit-card"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Payment Pending</h3>
                                <p>Complete service payment</p>
                                <div class="step-status" id="status-payment">Pending</div>
                            </div>
                            <div class="step-connector"></div>
                        </div>
                        
                        <div class="timeline-step" id="step-filing" data-step="filing">
                            <div class="step-indicator">
                                <div class="step-number">7</div>
                                <div class="step-icon"><i class="fas fa-paper-plane"></i></div>
                            </div>
                            <div class="step-content">
                                <h3>Filing Pending</h3>
                                <p>Submit tax return to IRS</p>
                                <div class="step-status" id="status-filing">Pending</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Quick Actions -->
                <div class="quick-actions">
                    <h2>Quick Actions</h2>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="simulateStepCompletion('schedule-meeting')">
                            <i class="fas fa-calendar-check"></i>
                            Complete Schedule Meeting
                        </button>
                        <button class="action-btn" onclick="simulateStepCompletion('interview')">
                            <i class="fas fa-check-circle"></i>
                            Complete Interview
                        </button>
                        <button class="action-btn" onclick="simulateStepCompletion('upload-documents')">
                            <i class="fas fa-upload"></i>
                            Complete Document Upload
                        </button>
                        <button class="action-btn" onclick="resetProgress()">
                            <i class="fas fa-redo"></i>
                            Reset Progress
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize progress tracking
        initializeProgressTracking();
        
        // Initialize timeline interaction
        setTimeout(() => {
            initializeTimelineInteraction();
        }, 100);
        
    } catch (error) {
        console.error('Error in showDashboardContent:', error);
        
        // Fallback content
        const content = document.getElementById('dashboardContent');
        if (content) {
            content.innerHTML = `
                <div class="welcome-section">
                    <h1><i class="fas fa-home"></i> Dashboard</h1>
                    <p>Welcome to your dashboard.</p>
                </div>
            `;
        }
    }
}

function initializeUploadTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            const targetContent = document.getElementById(targetTab);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

function showScheduleMeetingContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'none';
    scheduleMeetingContent.classList.add('active');
    uploadDocumentsContent.classList.remove('active');
    const taxOrganizerContent = document.getElementById('taxOrganizerContent');
    if (taxOrganizerContent) taxOrganizerContent.classList.remove('active');
    
    renderCalendar();
}

function showUploadDocumentsContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'none';
    scheduleMeetingContent.classList.remove('active');
    uploadDocumentsContent.classList.add('active');
    const taxOrganizerContent = document.getElementById('taxOrganizerContent');
    if (taxOrganizerContent) taxOrganizerContent.classList.remove('active');
    
    // Initialize tab functionality
    initializeUploadTabs();
}

function showTaxOrganizerContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    const taxOrganizerContent = document.getElementById('taxOrganizerContent');
    
    if (dashboardContent) dashboardContent.style.display = 'none';
    if (scheduleMeetingContent) scheduleMeetingContent.classList.remove('active');
    if (uploadDocumentsContent) uploadDocumentsContent.classList.remove('active');
    if (taxOrganizerContent) {
        taxOrganizerContent.classList.add('active');
        initializeTaxOrganizerForm();
    }
}

function showTaxSummaryContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'block';
    scheduleMeetingContent.classList.remove('active');
    uploadDocumentsContent.classList.remove('active');
    const taxOrganizerContent = document.getElementById('taxOrganizerContent');
    if (taxOrganizerContent) taxOrganizerContent.classList.remove('active');
    
    const content = document.getElementById('dashboardContent');
    content.innerHTML = `
        <div class="content-section">
            <h1><i class="fas fa-calculator"></i> Tax Summary</h1>
            <p>View your tax summary and financial overview for the selected year.</p>
            
            <div class="tax-summary-container">
                <div class="card card-full">
                    <div class="card-header">
                        <h3><i class="fas fa-chart-bar"></i> Tax Summary Overview</h3>
                        <div class="year-selector">
                            <select id="taxSummaryYear" class="summary-year-dropdown">
                                <option value="2025" selected>2025</option>
                                <option value="2024">2024</option>
                                <option value="2023">2023</option>
                            </select>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="tax-summary-table-container">
                            <table class="tax-summary-table">
                                <thead>
                                    <tr>
                                        <th>Tax Type</th>
                                        <th>Refund</th>
                                        <th>Owe</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td class="tax-type">Federal</td>
                                        <td class="refund-amount">$0.00</td>
                                        <td class="owe-amount">$0.00</td>
                                    </tr>
                                    <tr>
                                        <td class="tax-type">State</td>
                                        <td class="refund-amount">$0.00</td>
                                        <td class="owe-amount">$0.00</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="tax-summary-note">
                            <p><i class="fas fa-info-circle"></i> Tax calculations will be updated once your documents are processed and your tax return is prepared.</p>
                        </div>
                    </div>
                </div>
                
                <div class="content-grid">
                    <div class="card">
                        <div class="card-header">
                            <h3><i class="fas fa-file-alt"></i> Tax Status</h3>
                        </div>
                        <div class="card-body">
                            <div class="status-info">
                                <div class="status-item">
                                    <span class="status-label">Federal Status:</span>
                                    <span class="status-value pending">In Progress</span>
                                </div>
                                <div class="status-item">
                                    <span class="status-label">State Status:</span>
                                    <span class="status-value pending">In Progress</span>
                                </div>
                                <div class="status-item">
                                    <span class="status-label">Last Updated:</span>
                                    <span class="status-value">December 28, 2025</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h3><i class="fas fa-calendar-check"></i> Important Dates</h3>
                        </div>
                        <div class="card-body">
                            <div class="dates-info">
                                <div class="date-item">
                                    <span class="date-label">Tax Filing Deadline:</span>
                                    <span class="date-value">April 15, 2026</span>
                                </div>
                                <div class="date-item">
                                    <span class="date-label">Extension Deadline:</span>
                                    <span class="date-value">October 15, 2026</span>
                                </div>
                                <div class="date-item">
                                    <span class="date-label">Estimated Tax Due:</span>
                                    <span class="date-value">January 15, 2026</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}


function showTaxDocumentContent() {
    const dashboardContent = document.getElementById('dashboardContent');
    const scheduleMeetingContent = document.getElementById('scheduleMeetingContent');
    const uploadDocumentsContent = document.getElementById('uploadDocumentsContent');
    
    dashboardContent.style.display = 'block';
    scheduleMeetingContent.classList.remove('active');
    uploadDocumentsContent.classList.remove('active');
    const taxOrganizerContent = document.getElementById('taxOrganizerContent');
    if (taxOrganizerContent) taxOrganizerContent.classList.remove('active');
    
    // Get current client ID
    const currentClientId = safeGetItem('currentClientId') || safeGetItem('currentClientId', 'sessionStorage') || 'Unknown';
    
    // Get documents
    let documents = [];
    try {
        const allDocsStr = localStorage.getItem('epa_client_documents');
        if (allDocsStr) {
            const allDocs = JSON.parse(allDocsStr);
            documents = allDocs[currentClientId] || [];
        }
    } catch (e) {
        console.error("Error loading documents", e);
    }
    
    let documentsHtml = '';
    
    if (documents.length === 0) {
        documentsHtml = `
            <div class="no-documents">
                <div class="no-documents-icon">
                    <i class="fas fa-file-alt"></i>
                </div>
                <h3>No Pending Documents</h3>
                <p>You currently have no tax documents uploaded by the admin. Once your tax return is processed or documents are uploaded, they will appear here.</p>
                <div class="document-actions">
                    <button class="btn-request-documents">
                        <i class="fas fa-download"></i>
                        Request Documents
                    </button>
                </div>
            </div>`;
    } else {
        documentsHtml = `
            <div class="documents-list" style="display: grid; gap: 15px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));">
                ${documents.map(doc => `
                    <div class="document-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.05); transition: transform 0.2s;">
                        <div style="display: flex; align-items: flex-start; margin-bottom: 10px;">
                            <div style="background: #f3f4f6; padding: 10px; border-radius: 8px; margin-right: 15px; color: #4b5563;">
                                <i class="fas fa-file-pdf fa-2x"></i>
                            </div>
                            <div style="flex: 1; overflow: hidden;">
                                <h4 style="margin: 0 0 5px 0; font-size: 16px; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${doc.name}">${doc.name}</h4>
                                <div style="font-size: 12px; color: #6b7280;">
                                    <span>${doc.size}</span> • <span>${new Date(doc.uploadDate).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                        
                        ${doc.message ? `
                        <div style="background: #f9fafb; padding: 8px; border-radius: 4px; font-size: 13px; color: #4b5563; margin-bottom: 12px; border-left: 3px solid #3b82f6;">
                            "${doc.message}"
                        </div>
                        ` : ''}
                        
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; border-top: 1px solid #f3f4f6; padding-top: 10px;">
                            <span class="status-badge status-available" style="background: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 500;">
                                Ready
                            </span>
                            <button class="btn-download" data-name="${doc.name}" data-message="${doc.message || ''}" data-type="${doc.type || 'text/plain'}" style="background: none; border: none; color: #2563eb; font-size: 14px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 5px;">
                                <i class="fas fa-download"></i> Download
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="margin-top: 30px; text-align: center;">
                 <button class="btn-request-documents">
                    <i class="fas fa-sync"></i> Refresh List
                </button>
            </div>
        `;
    }
    
    const content = document.getElementById('dashboardContent');
    content.innerHTML = `
        <div class="content-section">
            <h1><i class="fas fa-file-invoice"></i> My Tax Documents</h1>
            <p>Access and download your tax documents.</p>
            
            <div class="tax-documents-container">
                <div class="card card-full">
                    <div class="card-header">
                        <h3><i class="fas fa-folder-open"></i> Document Status - ${currentClientId}</h3>
                        <div class="year-selector">
                            <select id="taxDocumentYear" class="summary-year-dropdown">
                                <option value="2025" selected>2025</option>
                                <option value="2024">2024</option>
                                <option value="2023">2023</option>
                            </select>
                        </div>
                    </div>
                    <div class="card-body">
                        ${documentsHtml}
                    </div>
                </div>
                
                <div class="content-grid">
                    <div class="card">
                        <div class="card-header">
                            <h3><i class="fas fa-info-circle"></i> Document Types</h3>
                        </div>
                        <div class="card-body">
                            <div class="document-types">
                                <div class="document-type-item">
                                    <i class="fas fa-file-pdf"></i>
                                    <span>Tax Return (Form 1040)</span>
                                </div>
                                <div class="document-type-item">
                                    <i class="fas fa-file-alt"></i>
                                    <span>State Tax Return</span>
                                </div>
                                <div class="document-type-item">
                                    <i class="fas fa-receipt"></i>
                                    <span>Tax Summary Report</span>
                                </div>
                                <div class="document-type-item">
                                    <i class="fas fa-file-invoice"></i>
                                    <span>Supporting Documents</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for buttons
    const downloadBtns = content.querySelectorAll('.btn-download');
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const fileName = this.getAttribute('data-name') || 'document.txt';
            const fileMessage = this.getAttribute('data-message') || 'No description provided.';
            
            // Create dummy content matching the simulation context
            const contentText = `EPA Tax Document Simulation\n\nFilename: ${fileName}\nDate: ${new Date().toLocaleString()}\n\nNote from Admin:\n${fileMessage}\n\nThis is a placeholder file since no actual file storage is connected in this demo environment. In a live application, the actual file content would be downloaded.`;
            
            const blob = new Blob([contentText], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = fileName; // Browser may append .txt if MIME type differs, but usually works
            document.body.appendChild(a);
            a.click();
            
            // Cleanup
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        });
    });
    
    const refreshBtn = content.querySelector('.btn-request-documents');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
             showTaxDocumentContent(); // Refresh
        });
    }
}

// Tax Organizer Functions
let currentStep = 1;
let organizerData = {};

function initializeTaxOrganizer() {
    // Load saved data
    loadOrganizerData();
    
    // Add event listeners for auto-save
    addAutoSaveListeners();
    
    // Update progress
    updateOrganizerProgress();
    
    // Initialize step navigation
    initializeStepNavigation();
    
    // Format SSN inputs
    formatSSNInputs();
    
    // Format Date of Birth inputs
    formatDateInputs();
    
    // Initialize marital status functionality
    initializeMaritalStatus();
    
    // Initialize address change functionality
    initializeAddressChange();
    
    // Initialize existing dependent fields
    initializeExistingDependentFields();
    
    // Initialize legally blind checkboxes
    initializeLegallyBlindCheckboxes();
    
    // Initialize 1099 income checkboxes
    initialize1099IncomeCheckboxes();
    
    // Initialize Other Income
    initializeOtherIncome();
    
    // Initialize all upload areas
    initializeAllUploadAreas();
    
    // Initialize document upload step
    initializeDocumentUploadStep();
}

function initializeStepNavigation() {
    const navSteps = document.querySelectorAll('.nav-step');
    navSteps.forEach(step => {
        step.addEventListener('click', function() {
            const stepNumber = parseInt(this.dataset.step);
            goToStep(stepNumber);
        });
    });
}

function formatSSNInputs() {
    const ssnInputs = document.querySelectorAll('input[id*="ssn"], input[name*="ssn"]');
    ssnInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 6) {
                value = value.substring(0,3) + '-' + value.substring(3,5) + '-' + value.substring(5,9);
            } else if (value.length >= 4) {
                value = value.substring(0,3) + '-' + value.substring(3);
            }
            e.target.value = value;
        });
    });
}

function formatDateInputs() {
    const dateInputs = document.querySelectorAll('input[id*="dob"], input[name*="dob"], input[id*="entry_date"], input[name*="entry_date"]');
    dateInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 6) {
                value = value.substring(0,2) + '-' + value.substring(2,4) + '-' + value.substring(4,8);
            } else if (value.length >= 4) {
                value = value.substring(0,2) + '-' + value.substring(2,4) + '-' + value.substring(4);
            } else if (value.length >= 2) {
                value = value.substring(0,2) + '-' + value.substring(2);
            }
            e.target.value = value;
        });
        
        // Add validation on blur
        input.addEventListener('blur', function(e) {
            const value = e.target.value;
            if (value && !isValidDate(value)) {
                e.target.style.borderColor = '#e74c3c';
                showNotification('Please enter a valid date in MM-DD-YYYY format', 'error');
            } else {
                e.target.style.borderColor = '';
            }
        });
    });
}

function isValidDate(dateString) {
    // Check if format matches MM-DD-YYYY
    const dateRegex = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])-(19|20)\d{2}$/;
    if (!dateRegex.test(dateString)) {
        return false;
    }
    
    // Check if it's a valid date
    const [month, day, year] = dateString.split('-').map(num => parseInt(num, 10));
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && 
           date.getMonth() === month - 1 && 
           date.getDate() === day;
}

function initializeMaritalStatus() {
    const maritalStatusSelect = document.getElementById('marital_status');
    const spouseSection = document.getElementById('spouse-information-section');
    
    if (maritalStatusSelect && spouseSection) {
        // Add change event listener
        maritalStatusSelect.addEventListener('change', function() {
            const selectedValue = this.value;
            
            if (selectedValue === 'yes') {
                // Show spouse information section
                spouseSection.style.display = 'block';
                
                // Add smooth transition effect
                spouseSection.style.opacity = '0';
                setTimeout(() => {
                    spouseSection.style.transition = 'opacity 0.3s ease-in-out';
                    spouseSection.style.opacity = '1';
                }, 10);
                
            } else if (selectedValue === 'no') {
                // Hide spouse information section
                spouseSection.style.transition = 'opacity 0.3s ease-in-out';
                spouseSection.style.opacity = '0';
                
                setTimeout(() => {
                    spouseSection.style.display = 'none';
                }, 300);
                
                // Clear spouse form data when hiding
                clearSpouseData();
            } else {
                // Hide section if no selection
                spouseSection.style.display = 'none';
            }
        });
        
        // Check initial state on load
        const initialValue = maritalStatusSelect.value;
        if (initialValue === 'yes') {
            spouseSection.style.display = 'block';
        } else {
            spouseSection.style.display = 'none';
        }
    }
}

function clearSpouseData() {
    // Clear all spouse-related form fields
    const spouseFields = document.querySelectorAll('input[id^="spouse_"], select[id^="spouse_"]');
    spouseFields.forEach(field => {
        if (field.type === 'checkbox' || field.type === 'radio') {
            field.checked = false;
        } else {
            field.value = '';
        }
    });
    
    // Clear spouse data from organizerData object
    Object.keys(organizerData).forEach(key => {
        if (key.startsWith('spouse_')) {
            delete organizerData[key];
        }
    });
}

function initializeAddressChange() {
    const addressChangedYes = document.getElementById('address_changed_yes');
    const addressChangedNo = document.getElementById('address_changed_no');
    const previousAddressSection = document.getElementById('previous-address-section');
    
    if (addressChangedYes && addressChangedNo && previousAddressSection) {
        // Add change event listeners to both radio buttons
        [addressChangedYes, addressChangedNo].forEach(radio => {
            radio.addEventListener('change', function() {
                if (addressChangedYes.checked) {
                    // Show previous address section
                    previousAddressSection.style.display = 'block';
                    
                    // Add smooth transition effect
                    previousAddressSection.style.opacity = '0';
                    setTimeout(() => {
                        previousAddressSection.style.transition = 'opacity 0.3s ease-in-out';
                        previousAddressSection.style.opacity = '1';
                    }, 10);
                    
                } else if (addressChangedNo.checked) {
                    // Hide previous address section
                    previousAddressSection.style.transition = 'opacity 0.3s ease-in-out';
                    previousAddressSection.style.opacity = '0';
                    
                    setTimeout(() => {
                        previousAddressSection.style.display = 'none';
                    }, 300);
                    
                    // Clear previous address data when hiding
                    clearPreviousAddressData();
                }
            });
        });
        
        // Check initial state on load
        if (addressChangedYes.checked) {
            previousAddressSection.style.display = 'block';
        } else {
            previousAddressSection.style.display = 'none';
        }
    }
}

function clearPreviousAddressData() {
    // Clear the previous address field
    const previousAddressField = document.getElementById('previous_address');
    if (previousAddressField) {
        previousAddressField.value = '';
    }
    
    // Clear previous address data from organizerData object
    if (organizerData.previous_address) {
        delete organizerData.previous_address;
    }
}

function addAutoSaveListeners() {
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('change', function() {
            saveFieldData(this);
            updateOrganizerProgress();
        });
        
        input.addEventListener('blur', function() {
            saveFieldData(this);
        });
    });
}

function saveFieldData(field) {
    const fieldId = field.id || field.name;
    if (fieldId) {
        // Handle array inputs (ending in [])
        if (fieldId.endsWith('[]')) {
             const inputs = document.querySelectorAll(`[name="${fieldId}"]`);
             organizerData[fieldId] = Array.from(inputs).map(i => i.value);
        }
        else if (field.type === 'checkbox') {
            if (!organizerData[fieldId]) organizerData[fieldId] = [];
            if (field.checked && !organizerData[fieldId].includes(field.value)) {
                organizerData[fieldId].push(field.value);
            } else if (!field.checked) {
                organizerData[fieldId] = organizerData[fieldId].filter(v => v !== field.value);
            }
        } else if (field.type === 'radio') {
            if (field.checked) {
                organizerData[field.name] = field.value;
            }
        } else {
            organizerData[fieldId] = field.value;
        }
        
        // Save to localStorage with error handling
        safeSetItem('taxOrganizerData', JSON.stringify(organizerData));
    }
}

function loadOrganizerData() {
    const savedData = safeGetItem('taxOrganizerData');
    if (savedData) {
        try {
            organizerData = JSON.parse(savedData);
        } catch (error) {
            console.warn('Error parsing organizer data:', error);
            organizerData = {};
            return;
        }
        
        // Populate form fields
        Object.keys(organizerData).forEach(key => {
            const value = organizerData[key];
            
            // Handle Arrays (Dynamic Rows)
            if (Array.isArray(value) && key.endsWith('[]')) {
                // Find the first input of this type
                const firstInput = document.querySelector(`[name="${key}"]`);
                if (firstInput) {
                    // Try to finding the container and add button
                    const container = firstInput.closest('.dynamic-inputs') || firstInput.closest('.form-section-card'); 
                    if (container) {
                        const addBtn = container.querySelector('.btn-add-row');
                        if (addBtn) {
                             // Determine how many inputs we currently have
                             let currentInputs = document.querySelectorAll(`[name="${key}"]`);
                             // Add rows if needed
                             while (currentInputs.length < value.length) {
                                 addBtn.click();
                                 currentInputs = document.querySelectorAll(`[name="${key}"]`);
                             }
                        }
                    }
                    
                    // Now populate values
                    const inputs = document.querySelectorAll(`[name="${key}"]`);
                    inputs.forEach((input, index) => {
                        if (value[index] !== undefined) {
                            input.value = value[index];
                        }
                    });
                }
            } 
            // Handle Checkboxes (Array values)
            else if (Array.isArray(value)) {
                 // Presumably checkboxes
                 value.forEach(val => {
                     const cb = document.querySelector(`[name="${key}"][value="${val}"]`);
                     if (cb) cb.checked = true;
                 });
            }
            // Handle Radio Buttons
            else if (document.querySelector(`input[type="radio"][name="${key}"]`)) {
                 const radio = document.querySelector(`input[name="${key}"][value="${value}"]`);
                 if (radio) {
                     radio.checked = true;
                     // Trigger change event to handle visibility toggles
                     const event = new Event('change');
                     radio.dispatchEvent(event);
                 }
            }
            // Handle Standard Inputs
            else {
                const field = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
                if (field) {
                    field.value = value;
                }
            }
        });
    }
}

function updateOrganizerProgress() {
    const totalFields = document.querySelectorAll('input, select, textarea').length;
    const filledFields = Object.keys(organizerData).filter(key => {
        const value = organizerData[key];
        return value && value !== '' && (Array.isArray(value) ? value.length > 0 : true);
    }).length;
    
    const progressPercent = Math.round((filledFields / totalFields) * 100);
    
    const progressBar = document.getElementById('organizerProgress');
    const progressText = document.getElementById('organizerProgressText');
    
    if (progressBar) progressBar.style.width = progressPercent + '%';
    if (progressText) progressText.textContent = progressPercent + '% Complete';
}

function goToStep(stepNumber) {
    if (stepNumber < 1 || stepNumber > 6) return;
    
    // Hide all steps
    document.querySelectorAll('.organizer-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Show target step
    const targetStep = document.getElementById(`step-${stepNumber}`);
    if (targetStep) {
        targetStep.classList.add('active');
    }
    
    // Update navigation
    document.querySelectorAll('.nav-step').forEach(nav => {
        nav.classList.remove('active');
    });
    
    const targetNav = document.querySelector(`[data-step="${stepNumber}"]`);
    if (targetNav) {
        targetNav.classList.add('active');
    }
    
    // Update current step
    currentStep = stepNumber;
    
    // Update buttons
    updateStepButtons();
    
    // Update progress for completed steps
    updateStepProgress();
}

function updateStepButtons() {
    const prevBtn = document.getElementById('prevStep');
    const nextBtn = document.getElementById('nextStep');
    const submitBtn = document.getElementById('submitOrganizer');
    
    if (prevBtn) prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
    if (nextBtn) nextBtn.style.display = currentStep === 6 ? 'none' : 'inline-flex';
    if (submitBtn) submitBtn.style.display = currentStep === 6 ? 'inline-flex' : 'none';
}

function updateStepProgress() {
    document.querySelectorAll('.nav-step').forEach((nav, index) => {
        const stepNum = index + 1;
        if (stepNum < currentStep) {
            nav.classList.add('completed');
        } else if (stepNum === currentStep) {
            nav.classList.remove('completed');
            nav.classList.add('active');
        } else {
            nav.classList.remove('completed', 'active');
        }
    });
}

function nextStep() {
    if (currentStep < 6) {
        goToStep(currentStep + 1);
    }
}

function previousStep() {
    if (currentStep > 1) {
        goToStep(currentStep - 1);
    }
}

function addDependent() {
    const container = document.getElementById('dependents-container');
    const dependentEntry = document.createElement('div');
    dependentEntry.className = 'dependent-entry';
    dependentEntry.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label>First Name</label>
                <input type="text" name="dependent_first_name[]" placeholder="Dependent's first name">
            </div>
            <div class="form-group">
                <label>Last Name</label>
                <input type="text" name="dependent_last_name[]" placeholder="Dependent's last name">
            </div>
            <div class="form-group">
                <label>Date of Birth</label>
                <input type="text" name="dependent_dob[]" placeholder="MM-DD-YYYY" maxlength="10" class="date-input">
            </div>
            <div class="form-group">
                <label>SSN/ITIN</label>
                <input type="text" name="dependent_ssn[]" placeholder="XXX-XX-XXXX (SSN or ITIN)" maxlength="11">
            </div>
            <div class="form-group">
                <label>Relationship</label>
                <select name="dependent_relationship[]" class="relationship-select">
                    <option value="">Select relationship</option>
                    <option value="son">Son</option>
                    <option value="daughter">Daughter</option>
                    <option value="stepson">Stepson</option>
                    <option value="stepdaughter">Stepdaughter</option>
                    <option value="parents">Parents</option>
                    <option value="nephew">Nephew</option>
                    <option value="brothers">Brothers</option>
                    <option value="sister">Sister</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-group other-relationship" style="display: none;">
                <label>Specify Other Relationship</label>
                <input type="text" name="dependent_other_relationship[]" placeholder="Please specify the relationship">
            </div>
        </div>
        <button type="button" class="remove-dependent" onclick="removeDependent(this)">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    
    container.appendChild(dependentEntry);
    
    // Add event listeners to new fields
    initializeDependentFields(dependentEntry);
    const newInputs = dependentEntry.querySelectorAll('input, select');
    newInputs.forEach(input => {
        input.addEventListener('change', function() {
            saveFieldData(this);
            updateOrganizerProgress();
        });
    });
    
    // Format SSN input
    const ssnInput = dependentEntry.querySelector('input[name*="ssn"]');
    if (ssnInput) {
        ssnInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 6) {
                value = value.substring(0,3) + '-' + value.substring(3,5) + '-' + value.substring(5,9);
            } else if (value.length >= 4) {
                value = value.substring(0,3) + '-' + value.substring(3);
            }
            e.target.value = value;
        });
    }
}

function initializeDependentFields(dependentEntry) {
    // Initialize date formatting for dependent date of birth
    const dateInput = dependentEntry.querySelector('.date-input');
    if (dateInput) {
        dateInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 6) {
                value = value.substring(0,2) + '-' + value.substring(2,4) + '-' + value.substring(4,8);
            } else if (value.length >= 4) {
                value = value.substring(0,2) + '-' + value.substring(2,4) + '-' + value.substring(4);
            } else if (value.length >= 2) {
                value = value.substring(0,2) + '-' + value.substring(2);
            }
            e.target.value = value;
        });
        
        // Add validation on blur
        dateInput.addEventListener('blur', function(e) {
            const value = e.target.value;
            if (value && !isValidDate(value)) {
                e.target.style.borderColor = '#e74c3c';
                showNotification('Please enter a valid date in MM-DD-YYYY format', 'error');
            } else {
                e.target.style.borderColor = '';
            }
        });
    }
    
    // Initialize relationship dropdown functionality
    const relationshipSelect = dependentEntry.querySelector('.relationship-select');
    const otherRelationshipGroup = dependentEntry.querySelector('.other-relationship');
    
    if (relationshipSelect && otherRelationshipGroup) {
        relationshipSelect.addEventListener('change', function() {
            if (this.value === 'other') {
                otherRelationshipGroup.style.display = 'block';
                otherRelationshipGroup.style.opacity = '0';
                setTimeout(() => {
                    otherRelationshipGroup.style.transition = 'opacity 0.3s ease-in-out';
                    otherRelationshipGroup.style.opacity = '1';
                }, 10);
            } else {
                otherRelationshipGroup.style.transition = 'opacity 0.3s ease-in-out';
                otherRelationshipGroup.style.opacity = '0';
                setTimeout(() => {
                    otherRelationshipGroup.style.display = 'none';
                    // Clear the other relationship input when hiding
                    const otherInput = otherRelationshipGroup.querySelector('input');
                    if (otherInput) otherInput.value = '';
                }, 300);
            }
        });
    }
}

function initializeExistingDependentFields() {
    // Initialize all existing dependent entries
    const existingDependentEntries = document.querySelectorAll('.dependent-entry');
    existingDependentEntries.forEach(entry => {
        initializeDependentFields(entry);
    });
}

function initializeLegallyBlindCheckboxes() {
    const taxpayerCheckbox = document.getElementById('legally_blind_taxpayer');
    const spouseCheckbox = document.getElementById('legally_blind_spouse');
    const noneCheckbox = document.getElementById('legally_blind_none');
    
    if (taxpayerCheckbox && spouseCheckbox && noneCheckbox) {
        // Add event listeners to handle mutual exclusivity
        [taxpayerCheckbox, spouseCheckbox].forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                if (this.checked) {
                    // If taxpayer or spouse is checked, uncheck "none"
                    noneCheckbox.checked = false;
                }
            });
        });
        
        noneCheckbox.addEventListener('change', function() {
            if (this.checked) {
                // If "none" is checked, uncheck taxpayer and spouse
                taxpayerCheckbox.checked = false;
                spouseCheckbox.checked = false;
            }
        });
    }
}

function initialize1099IncomeCheckboxes() {
    // Define all 1099 income types
    const incomeTypes = [
        { name: '1099_int_received', detailsId: '1099-int-details' },
        { name: '1099_div_received', detailsId: '1099-div-details' },
        { name: '1099_b_received', detailsId: '1099-b-details' },
        { name: '1099_r_received', detailsId: '1099-r-details' },
        { name: '1099_misc_received', detailsId: '1099-misc-details' },
        { name: '1099_nec_received', detailsId: '1099-nec-details' },
        { name: 'schedule_k1_received', detailsId: 'schedule-k1-details' }
    ];
    
    // Initialize each 1099 income type
    incomeTypes.forEach(incomeType => {
        const yesCheckbox = document.querySelector(`input[name="${incomeType.name}"][value="yes"]`);
        const noCheckbox = document.querySelector(`input[name="${incomeType.name}"][value="no"]`);
        const detailsSection = document.getElementById(incomeType.detailsId);
        
        if (yesCheckbox && noCheckbox && detailsSection) {
            // Handle Yes checkbox
            yesCheckbox.addEventListener('change', function() {
                if (this.checked) {
                    // Uncheck No checkbox
                    noCheckbox.checked = false;
                    
                    // Show details section
                    detailsSection.style.display = 'block';
                    detailsSection.style.opacity = '0';
                    setTimeout(() => {
                        detailsSection.style.transition = 'opacity 0.3s ease-in-out';
                        detailsSection.style.opacity = '1';
                    }, 10);
                } else {
                    // Hide details section if Yes is unchecked and No is not checked
                    if (!noCheckbox.checked) {
                        detailsSection.style.transition = 'opacity 0.3s ease-in-out';
                        detailsSection.style.opacity = '0';
                        setTimeout(() => {
                            detailsSection.style.display = 'none';
                        }, 300);
                    }
                }
            });
            
            // Handle No checkbox
            noCheckbox.addEventListener('change', function() {
                if (this.checked) {
                    // Uncheck Yes checkbox
                    yesCheckbox.checked = false;
                    
                    // Hide details section
                    detailsSection.style.transition = 'opacity 0.3s ease-in-out';
                    detailsSection.style.opacity = '0';
                    setTimeout(() => {
                        detailsSection.style.display = 'none';
                    }, 300);
                }
            });
        }
    });
    
    // Initialize file upload functionality for 1099 forms
    initialize1099FileUploads();
}

function initialize1099FileUploads() {
    const fileUploadAreas = document.querySelectorAll('.file-upload-area[data-income-type*="1099"], .file-upload-area[data-income-type="schedule-k1"]');
    
    fileUploadAreas.forEach(uploadArea => {
        const fileInput = uploadArea.querySelector('input[type="file"]');
        const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
        const fileList = uploadArea.querySelector('.file-list');
        
        if (fileInput && uploadPlaceholder && fileList) {
            // Click to browse
            uploadPlaceholder.addEventListener('click', () => {
                fileInput.click();
            });
            
            // Drag and drop
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('drag-over');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                handle1099FileSelection(e.dataTransfer.files, fileList, uploadPlaceholder);
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => {
                handle1099FileSelection(e.target.files, fileList, uploadPlaceholder);
            });
        }
    });
}

function handle1099FileSelection(files, fileList, uploadPlaceholder) {
    Array.from(files).forEach(file => {
        if (file.size <= 10 * 1024 * 1024) { // 10MB limit
            add1099FileToList(file, fileList, uploadPlaceholder);
        } else {
            showNotification(`File "${file.name}" is too large. Maximum size is 10MB.`, 'error');
        }
    });
}

function add1099FileToList(file, fileList, uploadPlaceholder) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.innerHTML = `
        <div class="file-info">
            <i class="fas fa-file-alt"></i>
            <div>
                <div class="file-name">${file.name}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
        </div>
        <button class="file-remove" onclick="remove1099File(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    fileList.appendChild(fileItem);
    
    // Hide upload placeholder if files are added
    if (fileList.children.length > 0) {
        uploadPlaceholder.style.display = 'none';
    }
}

function remove1099File(button) {
    const fileItem = button.closest('.file-item');
    const fileList = fileItem.parentElement;
    const uploadArea = fileList.closest('.file-upload-area');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    
    fileItem.remove();
    
    // Show upload placeholder if no files remain
    if (fileList.children.length === 0) {
        uploadPlaceholder.style.display = 'block';
    }
}

function initializeAllUploadAreas() {
    // Get all file upload areas that don't have specific initialization
    const allUploadAreas = document.querySelectorAll('.file-upload-area:not([data-income-type*="1099"])');
    
    allUploadAreas.forEach(uploadArea => {
        const fileInput = uploadArea.querySelector('input[type="file"]');
        const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
        const fileList = uploadArea.querySelector('.file-list');
        
        if (fileInput && uploadPlaceholder && fileList) {
            // Click to browse
            uploadPlaceholder.addEventListener('click', () => {
                fileInput.click();
            });
            
            // Drag and drop
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('drag-over');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                handleGeneralFileSelection(e.dataTransfer.files, fileList, uploadPlaceholder);
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => {
                handleGeneralFileSelection(e.target.files, fileList, uploadPlaceholder);
            });
        }
    });
}

function handleGeneralFileSelection(files, fileList, uploadPlaceholder) {
    Array.from(files).forEach(file => {
        if (file.size <= 10 * 1024 * 1024) { // 10MB limit
            addGeneralFileToList(file, fileList, uploadPlaceholder);
        } else {
            showNotification(`File "${file.name}" is too large. Maximum size is 10MB.`, 'error');
        }
    });
}

function addGeneralFileToList(file, fileList, uploadPlaceholder) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.innerHTML = `
        <div class="file-info">
            <i class="fas fa-file-alt"></i>
            <div>
                <div class="file-name">${file.name}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
        </div>
        <button class="file-remove" onclick="removeGeneralFile(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    fileList.appendChild(fileItem);
    
    // Hide upload placeholder if files are added
    if (fileList.children.length > 0) {
        uploadPlaceholder.style.display = 'none';
    }
}

function removeGeneralFile(button) {
    const fileItem = button.closest('.file-item');
    const fileList = fileItem.parentElement;
    const uploadArea = fileList.closest('.file-upload-area');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    
    fileItem.remove();
    
    // Show upload placeholder if no files remain
    if (fileList.children.length === 0) {
        uploadPlaceholder.style.display = 'block';
    }
}

function initializeDocumentUploadStep() {
    // Initialize all document upload file inputs
    const documentUploadInputs = document.querySelectorAll('#step-6 input[type="file"]');
    
    documentUploadInputs.forEach(input => {
        input.addEventListener('change', function(e) {
            const fileListId = this.id.replace('_upload', '-file-list');
            const fileList = document.getElementById(fileListId);
            
            if (fileList) {
                handleDocumentFileSelection(e.target.files, fileList, this);
            }
        });
    });
}

function triggerFileUpload(inputId) {
    const fileInput = document.getElementById(inputId);
    if (fileInput) {
        fileInput.click();
    }
}

function handleDocumentFileSelection(files, fileList, inputElement) {
    Array.from(files).forEach(file => {
        if (file.size <= 10 * 1024 * 1024) { // 10MB limit
            addDocumentFileToList(file, fileList, inputElement);
        } else {
            showNotification(`File "${file.name}" is too large. Maximum size is 10MB.`, 'error');
        }
    });
}

function addDocumentFileToList(file, fileList, inputElement) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.innerHTML = `
        <div class="file-info">
            <i class="fas fa-file-alt"></i>
            <div>
                <div class="file-name">${file.name}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
        </div>
        <button class="file-remove" onclick="removeDocumentFile(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    fileList.appendChild(fileItem);
    
    // Check the corresponding checkbox when files are uploaded
    const checkboxId = inputElement.id.replace('_upload', '').replace('_', '_');
    const checkbox = document.getElementById('doc_' + checkboxId);
    if (checkbox) {
        checkbox.checked = true;
    }
}

function removeDocumentFile(button) {
    const fileItem = button.closest('.file-item');
    const fileList = fileItem.parentElement;
    
    fileItem.remove();
    
    // Uncheck checkbox if no files remain
    if (fileList.children.length === 0) {
        const documentItem = fileList.closest('.document-item');
        const checkbox = documentItem.querySelector('input[type="checkbox"]');
        if (checkbox) {
            checkbox.checked = false;
        }
    }
}

function removeDependent(button) {
    const dependentEntry = button.closest('.dependent-entry');
    if (dependentEntry) {
        dependentEntry.remove();
        updateOrganizerProgress();
    }
}

function saveOrganizerData() {
    // Collect all form data
    const formData = new FormData();
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            if (input.checked) {
                formData.append(input.name || input.id, input.value);
            }
        } else if (input.type === 'radio') {
            if (input.checked) {
                formData.append(input.name, input.value);
            }
        } else {
            formData.append(input.name || input.id, input.value);
        }
    });
    
    // Save to localStorage with error handling
    safeSetItem('taxOrganizerData', JSON.stringify(organizerData));
    
    // Show success message
    showNotification('Data saved successfully!', 'success');
}

function submitOrganizer() {
    // Validate required fields
    const requiredFields = ['taxpayer_first_name', 'taxpayer_last_name', 'taxpayer_ssn'];
    const missingFields = [];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId) || document.querySelector(`[name="${fieldId}"]`);
        if (!field || !field.value) {
            missingFields.push(fieldId);
        }
    });
    
    if (missingFields.length > 0) {
        showNotification('Please fill in all required fields before submitting.', 'error');
        return;
    }
    
    // Generate review summary
    generateReviewSummary();
    
    // Simulate submission
    const submitBtn = document.getElementById('submitOrganizer');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        
        setTimeout(() => {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Submitted Successfully';
            submitBtn.style.background = '#10b981';
            
            showNotification('Tax organizer submitted successfully! Our team will review your information.', 'success');
            
            // Mark tax organizer as completed in progress tracking
            updateProgress('tax-organizer', true);
            
        }, 2000);
    }
}

function generateReviewSummary() {
    const summaryContainer = document.getElementById('review-summary');
    if (!summaryContainer) return;
    
    let summaryHTML = '<div class="summary-grid">';
    
    // Personal Information
    summaryHTML += '<div class="summary-section">';
    summaryHTML += '<h4>Personal Information</h4>';
    const fullName = `${organizerData.taxpayer_first_name || ''} ${organizerData.taxpayer_last_name || ''}`.trim() || 'Not provided';
    summaryHTML += `<p><strong>Name:</strong> ${fullName}</p>`;
    summaryHTML += `<p><strong>SSN:</strong> ${organizerData.taxpayer_ssn || 'Not provided'}</p>`;
    summaryHTML += '</div>';
    
    // Income Summary
    summaryHTML += '<div class="summary-section">';
    summaryHTML += '<h4>Income Sources</h4>';
    summaryHTML += `<p><strong>W-2 Forms:</strong> ${organizerData.w2_count_self || 0} (Self), ${organizerData.w2_count_spouse || 0} (Spouse)</p>`;
    summaryHTML += '</div>';
    
    // Deductions Summary
    summaryHTML += '<div class="summary-section">';
    summaryHTML += '<h4>Deductions</h4>';
    summaryHTML += `<p><strong>Medical Expenses:</strong> $${organizerData.medical_expenses || '0.00'}</p>`;
    summaryHTML += `<p><strong>Charitable Donations:</strong> $${organizerData.cash_donations || '0.00'}</p>`;
    summaryHTML += `<p><strong>Mortgage Interest:</strong> $${organizerData.mortgage_interest_primary || '0.00'}</p>`;
    summaryHTML += '</div>';
    
    summaryHTML += '</div>';
    
    summaryContainer.innerHTML = summaryHTML;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Make functions globally available
window.addDependent = addDependent;
window.removeDependent = removeDependent;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.saveOrganizerData = saveOrganizerData;
window.submitOrganizer = submitOrganizer;

// Save document submission for admin access
function saveDocumentSubmission() {
    try {
        const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
        const currentClientId = safeGetItem('currentClientId') || safeGetItem('currentClientId', 'sessionStorage');
        
        if (!userEmail) return;

        // Get selected document type
        const selectedDocType = document.querySelector('input[name="docType"]:checked');
        const docTypeText = selectedDocType ? selectedDocType.nextElementSibling.textContent.trim() : 'Unknown Document Type';
        
        // Get remarks
        const remarks = document.getElementById('remarks')?.value || '';
        
        // Get uploaded files info
        const fileItems = document.querySelectorAll('.file-item');
        const documents = Array.from(fileItems).map(item => {
            const fileName = item.querySelector('.file-name')?.textContent || 'Unknown File';
            const fileSize = item.querySelector('.file-size')?.textContent || '0 KB';
            
            return {
                name: fileName,
                size: fileSize,
                type: docTypeText,
                uploadDate: new Date().toISOString(),
                remarks: remarks
            };
        });

        // Update EPA clients data for admin real-time visibility
        const epaClientsStr = safeGetItem('epaClients');
        let epaClients = [];
        
        if (epaClientsStr) {
            try {
                epaClients = JSON.parse(epaClientsStr);
            } catch (error) {
                console.warn('Error parsing EPA clients:', error);
                epaClients = [];
            }
        }
        
        // Find and update the current user's client record
        const clientIndex = epaClients.findIndex(client => 
            client.email === userEmail || client.clientId === currentClientId
        );
        
        if (clientIndex !== -1) {
            // Update existing client record
            epaClients[clientIndex].documents = 'uploaded';
            epaClients[clientIndex].documentCount = (epaClients[clientIndex].documentCount || 0) + documents.length;
            epaClients[clientIndex].lastActivity = new Date().toISOString();
            epaClients[clientIndex].adminStatus = 'Documents Uploaded';
            
            // Add document details
            if (!epaClients[clientIndex].uploadedDocuments) {
                epaClients[clientIndex].uploadedDocuments = [];
            }
            epaClients[clientIndex].uploadedDocuments.push(...documents);
            
        } else {
            // Create new client record if not found
            const newClient = {
                clientId: currentClientId || `EPA${(epaClients.length + 1).toString().padStart(3, '0')}`,
                email: userEmail,
                firstName: 'User',
                lastName: 'Name',
                fullName: 'User Name',
                phone: 'N/A',
                service: 'tax-preparation',
                registrationDate: new Date().toISOString(),
                registrationTime: new Date().toLocaleString(),
                status: 'active',
                adminStatus: 'Documents Uploaded',
                paymentStatus: 'Pending',
                timezone: 'EST',
                documents: 'uploaded',
                documentCount: documents.length,
                uploadedDocuments: documents,
                lastActivity: new Date().toISOString(),
                isActive: true,
                profileComplete: false,
                registrationSource: 'Document Upload'
            };
            
            epaClients.push(newClient);
        }
        
        // Save updated EPA clients data
        safeSetItem('epaClients', JSON.stringify(epaClients));
        
        // Also maintain legacy user submissions format
        const existingSubmissions = safeGetItem('userSubmissions');
        let userSubmissions = {};
        if (existingSubmissions) {
            try {
                userSubmissions = JSON.parse(existingSubmissions);
            } catch (error) {
                console.warn('Error parsing user submissions:', error);
                userSubmissions = {};
            }
        }
        
        // Initialize user submission if doesn't exist
        if (!userSubmissions[userEmail]) {
            userSubmissions[userEmail] = {
                documents: [],
                lastActivity: new Date().toISOString(),
                paymentStatus: 'Pending Payment'
            };
        }

        // Add new documents
        userSubmissions[userEmail].documents.push(...documents);
        userSubmissions[userEmail].lastActivity = new Date().toISOString();
        
        // Update document count and status
        if (documents.length > 0) {
            userSubmissions[userEmail].hasDocuments = true;
            userSubmissions[userEmail].documentCount = userSubmissions[userEmail].documents.length;
        }

        // Save back to localStorage with error handling
        safeSetItem('userSubmissions', JSON.stringify(userSubmissions));
        
        console.log('Document submission saved for admin real-time access:', {
            userEmail,
            clientId: currentClientId,
            documentsCount: documents.length,
            docType: docTypeText
        });
        
        // Trigger real-time update for admin dashboard
        if (window.realTimeDashboard) {
            window.realTimeDashboard.broadcastUpdate('admin_notification', {
                message: `uploaded ${documents.length} document(s) - ${docTypeText}`,
                type: 'success',
                clientId: currentClientId || userEmail
            });
        }
        
    } catch (error) {
        console.error('Error saving document submission:', error);
    }
}

// Update user profile information
function updateUserProfile(profileData) {
    try {
        const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
        if (!userEmail) return;

        const existingProfiles = safeGetItem('userProfiles');
        let userProfiles = {};
        if (existingProfiles) {
            try {
                userProfiles = JSON.parse(existingProfiles);
            } catch (error) {
                console.warn('Error parsing user profiles:', error);
                userProfiles = {};
            }
        }
        
        if (!userProfiles[userEmail]) {
            userProfiles[userEmail] = {};
        }

        // Update profile data
        Object.assign(userProfiles[userEmail], profileData);
        
        safeSetItem('userProfiles', JSON.stringify(userProfiles));
        
    } catch (error) {
        console.error('Error updating user profile:', error);
    }
}

// Track user activity for admin monitoring
function trackUserActivity(activity) {
    try {
        const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
        if (!userEmail) return;

        const userSubmissions = JSON.parse(safeGetItem('userSubmissions') || '{}');
        
        if (!userSubmissions[userEmail]) {
            userSubmissions[userEmail] = {
                documents: [],
                activities: [],
                lastActivity: new Date().toISOString(),
                paymentStatus: 'Pending Payment'
            };
        }

        // Add activity
        if (!userSubmissions[userEmail].activities) {
            userSubmissions[userEmail].activities = [];
        }

        userSubmissions[userEmail].activities.push({
            activity: activity,
            timestamp: new Date().toISOString()
        });

        userSubmissions[userEmail].lastActivity = new Date().toISOString();
        
        safeSetItem('userSubmissions', JSON.stringify(userSubmissions));
        
    } catch (error) {
        console.warn('Error tracking user activity:', error);
    }
}

function initializeProfileDropdown() {
    const profileBtn = document.getElementById('profileBtn');
    const profileDropdown = document.querySelector('.profile-dropdown');
    const editProfileBtn = document.getElementById('editProfileBtn');
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Toggle dropdown
    if (profileBtn) {
        profileBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            profileDropdown.classList.toggle('active');
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('active');
        }
    });

    // Edit Profile button
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function(e) {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            openProfileEditModal();
        });
    }

    // Change Password button
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function(e) {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            openChangePasswordModal();
        });
    }

    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            profileDropdown.classList.remove('active');
            handleLogout();
        });
    }
}

function initializeProfileModals() {
    // Profile Edit Modal
    const profileEditModal = document.getElementById('profileEditModal');
    const closeProfileModal = document.getElementById('closeProfileModal');
    const cancelProfileEdit = document.getElementById('cancelProfileEdit');
    const profileEditForm = document.getElementById('profileEditForm');

    // Change Password Modal
    const changePasswordModal = document.getElementById('changePasswordModal');
    const closePasswordModal = document.getElementById('closePasswordModal');
    const cancelPasswordChange = document.getElementById('cancelPasswordChange');
    const changePasswordForm = document.getElementById('changePasswordForm');

    // Close modal handlers
    [closeProfileModal, cancelProfileEdit].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => closeModal(profileEditModal));
        }
    });

    [closePasswordModal, cancelPasswordChange].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => closeModal(changePasswordModal));
        }
    });

    // Close modal when clicking overlay
    [profileEditModal, changePasswordModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    closeModal(modal);
                }
            });
        }
    });

    // Form submissions
    if (profileEditForm) {
        profileEditForm.addEventListener('submit', handleProfileUpdate);
    }

    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handlePasswordChange);
        initializePasswordValidation();
    }

    // Password toggle functionality
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const targetInput = document.getElementById(targetId);
            const icon = this.querySelector('i');
            
            if (targetInput.type === 'password') {
                targetInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                targetInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

function loadUserProfile() {
    // Load user data from localStorage or API with error handling
    const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    const userDataStr = safeGetItem('userData');
    let userData = {};
    if (userDataStr) {
        try {
            userData = JSON.parse(userDataStr);
        } catch (error) {
            console.warn('Error parsing user data:', error);
            userData = {};
        }
    }
    
    // Update profile display
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    
    if (profileName && userData.firstName && userData.lastName) {
        profileName.textContent = `${userData.firstName} ${userData.lastName}`;
    } else if (profileName) {
        profileName.textContent = 'User Name';
    }
    
    if (profileEmail && userEmail) {
        profileEmail.textContent = userEmail;
    }
    
    // Pre-fill edit form
    const editFirstName = document.getElementById('editFirstName');
    const editLastName = document.getElementById('editLastName');
    const editEmail = document.getElementById('editEmail');
    const editPhone = document.getElementById('editPhone');
    
    if (editFirstName) editFirstName.value = userData.firstName || '';
    if (editLastName) editLastName.value = userData.lastName || '';
    if (editEmail) editEmail.value = userEmail || '';
    if (editPhone) editPhone.value = userData.phone || '';
}

function openProfileEditModal() {
    const modal = document.getElementById('profileEditModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function openChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Reset form
        const form = document.getElementById('changePasswordForm');
        if (form) {
            form.reset();
            resetPasswordValidation();
        }
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function handleProfileUpdate(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone')
    };
    
    // Validate data
    if (!userData.firstName || !userData.lastName || !userData.email) {
        showToast('error', 'Error', 'Please fill in all required fields.');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
        showToast('error', 'Error', 'Please enter a valid email address.');
        return;
    }
    
    // Save to localStorage with error handling
    safeSetItem('userData', JSON.stringify(userData));
    safeSetItem('userEmail', userData.email);
    
    // Update profile display
    loadUserProfile();
    
    // Close modal
    closeModal(document.getElementById('profileEditModal'));
    
    // Show success message
    showToast('success', 'Success', 'Profile updated successfully!');
}

function initializePasswordValidation() {
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const saveBtn = document.getElementById('savePasswordBtn');
    
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', validatePassword);
    }
    
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', validatePasswordMatch);
    }
    
    function validatePassword() {
        const password = newPasswordInput.value;
        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[\!@#\$%\^&\*\(\),\.\?":{}|<>]/.test(password)
        };
        
        // Update requirement indicators
        Object.keys(requirements).forEach(req => {
            const element = document.getElementById(`req-${req}`);
            if (element) {
                element.classList.toggle('valid', requirements[req]);
            }
        });
        
        // Check if all requirements are met
        const allValid = Object.values(requirements).every(valid => valid);
        
        // Validate password match if confirm password has value
        if (confirmPasswordInput.value) {
            validatePasswordMatch();
        }
        
        // Enable/disable save button
        updateSaveButton();
        
        return allValid;
    }
    
    function validatePasswordMatch() {
        const password = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const indicator = document.getElementById('passwordMatchIndicator');
        
        if (!confirmPassword) {
            indicator.textContent = '';
            indicator.className = 'password-match-indicator';
            return false;
        }
        
        if (password === confirmPassword) {
            indicator.textContent = 'Passwords match';
            indicator.className = 'password-match-indicator match';
            return true;
        } else {
            indicator.textContent = 'Passwords do not match';
            indicator.className = 'password-match-indicator no-match';
            return false;
        }
    }
    
    function updateSaveButton() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        const isValid = currentPassword && 
                       validatePassword() && 
                       newPassword === confirmPassword &&
                       newPassword.length > 0;
        
        if (saveBtn) {
            saveBtn.disabled = !isValid;
        }
    }
    
    // Add event listeners for all password fields
    document.getElementById('currentPassword').addEventListener('input', updateSaveButton);
    newPasswordInput.addEventListener('input', updateSaveButton);
    confirmPasswordInput.addEventListener('input', updateSaveButton);
}

function resetPasswordValidation() {
    // Reset requirement indicators
    document.querySelectorAll('.password-requirements li').forEach(li => {
        li.classList.remove('valid');
    });
    
    // Reset password match indicator
    const indicator = document.getElementById('passwordMatchIndicator');
    if (indicator) {
        indicator.textContent = '';
        indicator.className = 'password-match-indicator';
    }
    
    // Disable save button
    const saveBtn = document.getElementById('savePasswordBtn');
    if (saveBtn) {
        saveBtn.disabled = true;
    }
}

function handlePasswordChange(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');
    
    // Validate current password (in real app, this would be verified against server)
    const storedPassword = safeGetItem('userPassword');
    if (storedPassword && currentPassword !== storedPassword) {
        showToast('error', 'Error', 'Current password is incorrect.');
        return;
    }
    
    // Validate new password
    if (newPassword !== confirmPassword) {
        showToast('error', 'Error', 'New passwords do not match.');
        return;
    }
    
    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        showToast('error', 'Error', 'Password does not meet security requirements.');
        return;
    }
    
    // Save new password (in real app, this would be sent to server)
    safeSetItem('userPassword', newPassword);
    
    // Close modal
    closeModal(document.getElementById('changePasswordModal'));
    
    // Show success message
    showToast('success', 'Success', 'Password changed successfully!');
}

function handleLogout() {
    const confirmLogout = confirm('Are you sure you want to logout?');
    if (confirmLogout) {
        // Clear ONLY login-related data, preserve user registration data
        safeRemoveItem('epa_user');
        safeRemoveItem('epa_user', 'sessionStorage');
        safeRemoveItem('isLoggedIn');
        safeRemoveItem('isLoggedIn', 'sessionStorage');
        safeRemoveItem('userEmail');
        safeRemoveItem('userEmail', 'sessionStorage');
        safeRemoveItem('currentClientId');
        safeRemoveItem('currentClientId', 'sessionStorage');
        safeRemoveItem('userFullName');
        safeRemoveItem('userFullName', 'sessionStorage');
        
        console.log('User logged out successfully');
        
        // Redirect to signin
        window.location.href = 'signin.html';
    }
}

function showToast(type, title, message) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconMap = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconMap[type]}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add close functionality
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        removeToast(toast);
    });
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        removeToast(toast);
    }, 5000);
}

function removeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 300);
}

// Make functions globally available
window.openProfileEditModal = openProfileEditModal;
window.openChangePasswordModal = openChangePasswordModal;
window.handleLogout = handleLogout;

// Forgot Password Functionality
function initializeForgotPasswordFlow() {
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    const closeForgotPasswordModal = document.getElementById('closeForgotPasswordModal');
    const cancelForgotPassword = document.getElementById('cancelForgotPassword');

    // Open forgot password modal
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            closeModal(document.getElementById('changePasswordModal'));
            openForgotPasswordModal();
        });
    }

    // Close modal handlers
    [closeForgotPasswordModal, cancelForgotPassword].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                closeModal(forgotPasswordModal);
                resetForgotPasswordFlow();
            });
        }
    });

    // Close modal when clicking overlay
    if (forgotPasswordModal) {
        forgotPasswordModal.addEventListener('click', function(e) {
            if (e.target === forgotPasswordModal) {
                closeModal(forgotPasswordModal);
                resetForgotPasswordFlow();
            }
        });
    }

    // Initialize step navigation
    initializeForgotPasswordSteps();
}

function openForgotPasswordModal() {
    const modal = document.getElementById('forgotPasswordModal');
    const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    
    // Update email display
    const emailDisplay = document.getElementById('userEmailDisplay');
    const emailTarget = document.getElementById('emailTarget');
    if (emailDisplay && userEmail) {
        emailDisplay.textContent = userEmail;
    }
    if (emailTarget && userEmail) {
        emailTarget.textContent = userEmail;
    }
    
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        resetForgotPasswordFlow();
    }
}

function resetForgotPasswordFlow() {
    // Reset to step 1
    document.querySelectorAll('.reset-step').forEach(step => {
        step.classList.remove('active');
    });
    document.getElementById('resetStep1').classList.add('active');
    
    // Reset forms
    const forms = ['emailVerificationForm', 'securityQuestionsForm', 'newPasswordForm'];
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) form.reset();
    });
    
    // Reset radio selection
    const emailMethod = document.getElementById('emailMethod');
    if (emailMethod) emailMethod.checked = true;
    
    // Reset password validation
    resetForgotPasswordValidation();
    
    // Clear any timers
    if (window.verificationTimer) {
        clearInterval(window.verificationTimer);
    }
}

function initializeForgotPasswordSteps() {
    const proceedResetBtn = document.getElementById('proceedResetBtn');
    const backToMethodsBtn = document.getElementById('backToMethodsBtn');
    const backToMethodsBtn2 = document.getElementById('backToMethodsBtn2');
    const emailVerificationForm = document.getElementById('emailVerificationForm');
    const securityQuestionsForm = document.getElementById('securityQuestionsForm');
    const newPasswordForm = document.getElementById('newPasswordForm');
    const resendCodeBtn = document.getElementById('resendCodeBtn');

    // Step 1: Proceed with selected method
    if (proceedResetBtn) {
        proceedResetBtn.addEventListener('click', function() {
            const selectedMethod = document.querySelector('input[name="resetMethod"]:checked').value;
            if (selectedMethod === 'email') {
                showStep('resetStep2Email');
                sendVerificationCode();
            } else if (selectedMethod === 'security') {
                showStep('resetStep2Security');
            }
        });
    }

    // Back to methods buttons
    [backToMethodsBtn, backToMethodsBtn2].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => showStep('resetStep1'));
        }
    });

    // Email verification form
    if (emailVerificationForm) {
        emailVerificationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            verifyEmailCode();
        });
    }

    // Security questions form
    if (securityQuestionsForm) {
        securityQuestionsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            verifySecurityAnswers();
        });
    }

    // New password form
    if (newPasswordForm) {
        newPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            resetPasswordFinal();
        });
        
        // Initialize password validation for reset form
        initializeResetPasswordValidation();
    }

    // Resend code button
    if (resendCodeBtn) {
        resendCodeBtn.addEventListener('click', function() {
            sendVerificationCode();
        });
    }

    // Method selection
    document.querySelectorAll('.reset-method').forEach(method => {
        method.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                updateMethodSelection();
            }
        });
    });

    document.querySelectorAll('input[name="resetMethod"]').forEach(radio => {
        radio.addEventListener('change', updateMethodSelection);
    });
}

function showStep(stepId) {
    document.querySelectorAll('.reset-step').forEach(step => {
        step.classList.remove('active');
    });
    document.getElementById(stepId).classList.add('active');
}

function updateMethodSelection() {
    document.querySelectorAll('.reset-method').forEach(method => {
        method.classList.remove('selected');
    });
    
    const selectedRadio = document.querySelector('input[name="resetMethod"]:checked');
    if (selectedRadio) {
        selectedRadio.closest('.reset-method').classList.add('selected');
    }
}

function sendVerificationCode() {
    const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    
    // Generate a random 6-digit code (in real app, this would be sent via email)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    safeSetItem('verificationCode', verificationCode);
    safeSetItem('codeTimestamp', Date.now().toString());
    
    // Show success message
    showToast('success', 'Code Sent', `Verification code sent to ${userEmail}`);
    
    // Start countdown timer
    startVerificationTimer();
    
    // Enable resend button after 30 seconds
    const resendBtn = document.getElementById('resendCodeBtn');
    if (resendBtn) {
        resendBtn.disabled = true;
        setTimeout(() => {
            resendBtn.disabled = false;
        }, 30000);
    }
    
    // For demo purposes, show the code in console
    console.log('Verification Code (for demo):', verificationCode);
}

function startVerificationTimer() {
    const timerDisplay = document.getElementById('timerDisplay');
    const codeTimer = document.getElementById('codeTimer');
    let timeLeft = 300; // 5 minutes
    
    if (window.verificationTimer) {
        clearInterval(window.verificationTimer);
    }
    
    window.verificationTimer = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        if (timerDisplay) {
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        if (timeLeft <= 0) {
            clearInterval(window.verificationTimer);
            if (codeTimer) {
                codeTimer.classList.add('expired');
                codeTimer.innerHTML = 'Code expired. <a href="#" onclick="sendVerificationCode()">Request new code</a>';
            }
            safeRemoveItem('verificationCode');
            safeRemoveItem('codeTimestamp');
        }
        
        timeLeft--;
    }, 1000);
}

function verifyEmailCode() {
    const enteredCode = document.getElementById('verificationCode').value;
    const storedCode = safeGetItem('verificationCode');
    const timestamp = safeGetItem('codeTimestamp');
    
    // Check if code is expired (5 minutes)
    if (!timestamp || Date.now() - parseInt(timestamp) > 300000) {
        showToast('error', 'Code Expired', 'The verification code has expired. Please request a new one.');
        return;
    }
    
    // Verify code
    if (enteredCode === storedCode) {
        showToast('success', 'Verified', 'Email verified successfully!');
        showStep('resetStep3');
        
        // Clear verification data
        safeRemoveItem('verificationCode');
        safeRemoveItem('codeTimestamp');
        clearInterval(window.verificationTimer);
    } else {
        showToast('error', 'Invalid Code', 'The verification code is incorrect. Please try again.');
    }
}

function verifySecurityAnswers() {
    const answer1 = document.getElementById('securityAnswer1').value.toLowerCase().trim();
    const answer2 = document.getElementById('securityAnswer2').value.toLowerCase().trim();
    const answer3 = document.getElementById('securityAnswer3').value.toLowerCase().trim();
    
    // In a real app, these would be stored securely and hashed
    const correctAnswers = {
        pet: safeGetItem('securityAnswer1') || 'fluffy',
        city: safeGetItem('securityAnswer2') || 'new york',
        maiden: safeGetItem('securityAnswer3') || 'smith'
    };
    
    // Simple verification (in real app, use proper comparison)
    if (answer1 === correctAnswers.pet.toLowerCase() && 
        answer2 === correctAnswers.city.toLowerCase() && 
        answer3 === correctAnswers.maiden.toLowerCase()) {
        
        showToast('success', 'Verified', 'Security questions answered correctly!');
        showStep('resetStep3');
    } else {
        showToast('error', 'Incorrect Answers', 'One or more security answers are incorrect. Please try again.');
    }
}

function initializeResetPasswordValidation() {
    const newPasswordInput = document.getElementById('resetNewPassword');
    const confirmPasswordInput = document.getElementById('resetConfirmPassword');
    const resetBtn = document.getElementById('resetPasswordBtn');
    
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', validateResetPassword);
    }
    
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', validateResetPasswordMatch);
    }
    
    function validateResetPassword() {
        const password = newPasswordInput.value;
        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[\!@#\$%\^&\*\(\),\.\?":{}|<>]/.test(password)
        };
        
        // Update requirement indicators
        Object.keys(requirements).forEach(req => {
            const element = document.getElementById(`reset-req-${req}`);
            if (element) {
                element.classList.toggle('valid', requirements[req]);
            }
        });
        
        // Check if all requirements are met
        const allValid = Object.values(requirements).every(valid => valid);
        
        // Validate password match if confirm password has value
        if (confirmPasswordInput.value) {
            validateResetPasswordMatch();
        }
        
        // Enable/disable reset button
        updateResetButton();
        
        return allValid;
    }
    
    function validateResetPasswordMatch() {
        const password = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const indicator = document.getElementById('resetPasswordMatchIndicator');
        
        if (!confirmPassword) {
            indicator.textContent = '';
            indicator.className = 'password-match-indicator';
            return false;
        }
        
        if (password === confirmPassword) {
            indicator.textContent = 'Passwords match';
            indicator.className = 'password-match-indicator match';
            return true;
        } else {
            indicator.textContent = 'Passwords do not match';
            indicator.className = 'password-match-indicator no-match';
            return false;
        }
    }
    
    function updateResetButton() {
        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        const isValid = validateResetPassword() && 
                       newPassword === confirmPassword &&
                       newPassword.length > 0;
        
        if (resetBtn) {
            resetBtn.disabled = !isValid;
        }
    }
    
    // Add event listeners
    newPasswordInput.addEventListener('input', updateResetButton);
    confirmPasswordInput.addEventListener('input', updateResetButton);
}

function resetForgotPasswordValidation() {
    // Reset requirement indicators
    document.querySelectorAll('[id^="reset-req-"]').forEach(li => {
        li.classList.remove('valid');
    });
    
    // Reset password match indicator
    const indicator = document.getElementById('resetPasswordMatchIndicator');
    if (indicator) {
        indicator.textContent = '';
        indicator.className = 'password-match-indicator';
    }
    
    // Disable reset button
    const resetBtn = document.getElementById('resetPasswordBtn');
    if (resetBtn) {
        resetBtn.disabled = true;
    }
}

function resetPasswordFinal() {
    const newPassword = document.getElementById('resetNewPassword').value;
    const confirmPassword = document.getElementById('resetConfirmPassword').value;
    
    // Validate passwords match
    if (newPassword !== confirmPassword) {
        showToast('error', 'Error', 'Passwords do not match.');
        return;
    }
    
    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        showToast('error', 'Error', 'Password does not meet security requirements.');
        return;
    }
    
    // Save new password (in real app, this would be sent to server)
    safeSetItem('userPassword', newPassword);
    
    // Show success animation
    showPasswordResetSuccess();
}

function showPasswordResetSuccess() {
    const modal = document.getElementById('forgotPasswordModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <div class="success-animation">
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h3>Password Reset Successful!</h3>
            <p>Your password has been successfully reset. You can now use your new password to sign in.</p>
            <div class="modal-actions">
                <button type="button" class="btn-save" onclick="closePasswordResetSuccess()">
                    <i class="fas fa-check"></i> Continue
                </button>
            </div>
        </div>
    `;
}

function closePasswordResetSuccess() {
    const modal = document.getElementById('forgotPasswordModal');
    closeModal(modal);
    resetForgotPasswordFlow();
    showToast('success', 'Success', 'Password reset completed successfully!');
}



// Make functions globally available
window.sendVerificationCode = sendVerificationCode;
window.closePasswordResetSuccess = closePasswordResetSuccess;

// Client ID Display and Real-time Integration
function updateClientIdDisplay(clientId, userEmail) {
    const clientIdDisplay = document.getElementById('clientIdDisplay');
    
    if (clientId) {
        // Use the stored client ID
        if (clientIdDisplay) {
            clientIdDisplay.textContent = `Client ID: ${clientId}`;
        }
    } else if (userEmail) {
        // Try to find client ID from registered clients
        const clientsStr = safeGetItem('epaClients');
        let clients = [];
        if (clientsStr) {
            try {
                clients = JSON.parse(clientsStr);
            } catch (error) {
                console.warn('Error parsing EPA clients:', error);
                clients = [];
            }
        }
        const client = clients.find(c => c.email === userEmail);
        
        if (client && clientIdDisplay) {
            clientIdDisplay.textContent = `Client ID: ${client.clientId}`;
            safeSetItem('currentClientId', client.clientId);
        } else if (clientIdDisplay) {
            clientIdDisplay.textContent = 'Client ID: Not Found';
        }
    } else if (clientIdDisplay) {
        clientIdDisplay.textContent = 'Client ID: Not Available';
    }
}

// Real-time Dashboard Updates
function initializeDashboardRealTime() {
    // Listen for real-time updates
    window.addEventListener('epaRealTimeUpdate', handleDashboardRealTimeUpdate);
    
    // Update client information periodically
    setInterval(updateDashboardData, 30000); // Every 30 seconds
}

function handleDashboardRealTimeUpdate(event) {
    const { type, data } = event.detail;
    const currentEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    
    // Only process updates relevant to current user
    if (data.email === currentEmail) {
        switch (type) {
            case 'profile_updated':
                updateClientIdDisplay(data.clientId, data.email);
                loadUserProfile();
                break;
            case 'document_uploaded':
                updateProgress('upload-documents', true);
                break;
            case 'payment_completed':
                updateProgress('payment', true);
                break;
        }
    }
}

function updateDashboardData() {
    const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    const currentClientId = safeGetItem('currentClientId');
    
    // Refresh client ID display
    updateClientIdDisplay(currentClientId, userEmail);
    
    // Refresh user profile data
    loadUserProfile();
}

// Trigger document upload event when documents are uploaded
function trackDocumentUpload() {
    const userEmail = safeGetItem('userEmail') || safeGetItem('userEmail', 'sessionStorage');
    const currentClientId = safeGetItem('currentClientId');
    
    if (userEmail && currentClientId) {
        // Update client record
        const clientsStr = safeGetItem('epaClients');
        let clients = [];
        if (clientsStr) {
            try {
                clients = JSON.parse(clientsStr);
            } catch (error) {
                console.warn('Error parsing EPA clients:', error);
                clients = [];
            }
        }
        const clientIndex = clients.findIndex(c => c.email === userEmail);
        
        if (clientIndex !== -1) {
            clients[clientIndex].documents = 'submitted';
            clients[clientIndex].documentCount = (clients[clientIndex].documentCount || 0) + 1;
            clients[clientIndex].lastActivity = new Date().toISOString();
            
            safeSetItem('epaClients', JSON.stringify(clients));
            
            // Trigger real-time update
            const updateEvent = new CustomEvent('epaRealTimeUpdate', {
                detail: {
                    type: 'document_uploaded',
                    data: {
                        clientId: currentClientId,
                        email: userEmail,
                        documentCount: clients[clientIndex].documentCount
                    },
                    timestamp: new Date().toISOString()
                }
            });
            window.dispatchEvent(updateEvent);
            
            // Also store in updates queue
            const updatesStr = safeGetItem('epaRealTimeUpdates');
            let updates = [];
            if (updatesStr) {
                try {
                    updates = JSON.parse(updatesStr);
                } catch (error) {
                    console.warn('Error parsing EPA real-time updates:', error);
                    updates = [];
                }
            }
            updates.push({
                type: 'document_uploaded',
                data: {
                    clientId: currentClientId,
                    email: userEmail,
                    documentCount: clients[clientIndex].documentCount
                },
                timestamp: new Date().toISOString(),
                id: Date.now()
            });
            safeSetItem('epaRealTimeUpdates', JSON.stringify(updates));
        }
    }
}

// Other Income Tabs Functionality
function initializeOtherIncome() {
    // Initialize custom income functionality
    initializeCustomIncomeForm();
    
    // Load existing custom income items
    loadCustomIncomeItems();
}

function initializeCustomIncomeForm() {
    const addButton = document.getElementById('btnAddCustomIncome');
    const clearButton = document.getElementById('btnClearIncomeForm');
    const uploadArea = document.querySelector('.file-upload-area[data-income-type="custom-income"]');
    
    if (addButton) {
        addButton.addEventListener('click', addCustomIncomeItem);
    }
    
    if (clearButton) {
        clearButton.addEventListener('click', clearCustomIncomeForm);
    }
    
    // Initialize file upload for custom income
    if (uploadArea) {
        initializeCustomIncomeUpload(uploadArea);
    }
}

function initializeCustomIncomeUpload(uploadArea) {
    const fileInput = uploadArea.querySelector('input[type="file"]');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    const fileList = uploadArea.querySelector('.file-list');
    
    if (fileInput && uploadPlaceholder && fileList) {
        // Click to browse
        uploadPlaceholder.addEventListener('click', () => {
            fileInput.click();
        });
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = Array.from(e.dataTransfer.files);
            handleCustomIncomeFiles(files, fileList, uploadPlaceholder);
        });
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            handleCustomIncomeFiles(files, fileList, uploadPlaceholder);
        });
    }
}

function handleCustomIncomeFiles(files, fileList, uploadPlaceholder) {
    files.forEach(file => {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            showNotification(`File ${file.name} is too large. Maximum size is 10MB.`, 'error');
            return;
        }
        
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file"></i>
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <button class="remove-file" onclick="removeCustomIncomeFile(this)">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        fileList.appendChild(fileItem);
        uploadPlaceholder.style.display = 'none';
    });
}

function removeCustomIncomeFile(button) {
    const fileItem = button.closest('.file-item');
    const fileList = fileItem.parentElement;
    const uploadArea = fileList.closest('.file-upload-area');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    
    fileItem.remove();
    
    // Show upload placeholder if no files remain
    if (fileList.children.length === 0) {
        uploadPlaceholder.style.display = 'block';
    }
}

function addCustomIncomeItem() {
    const nameInput = document.getElementById('custom_income_name');
    const amountInput = document.getElementById('custom_income_amount');
    const descriptionInput = document.getElementById('custom_income_description');
    const fileList = document.getElementById('custom-income-file-list');
    
    // Validate inputs
    if (!nameInput.value.trim()) {
        showNotification('Please enter an income source name', 'error');
        nameInput.focus();
        return;
    }
    
    if (!amountInput.value || parseFloat(amountInput.value) <= 0) {
        showNotification('Please enter a valid amount', 'error');
        amountInput.focus();
        return;
    }
    
    // Get uploaded files
    const uploadedFiles = Array.from(fileList.children).map(fileItem => {
        return {
            name: fileItem.querySelector('.file-name').textContent,
            size: fileItem.querySelector('.file-size').textContent
        };
    });
    
    // Create custom income item
    const customIncomeItem = {
        id: Date.now(),
        name: nameInput.value.trim(),
        amount: parseFloat(amountInput.value),
        description: descriptionInput.value.trim(),
        files: uploadedFiles,
        dateAdded: new Date().toLocaleDateString()
    };
    
    // Save to organizer data
    if (!organizerData.customIncomeItems) {
        organizerData.customIncomeItems = [];
    }
    organizerData.customIncomeItems.push(customIncomeItem);
    
    // Save data
    saveOrganizerData();
    
    // Update display
    displayCustomIncomeItems();
    
    // Clear form
    clearCustomIncomeForm();
    
    showNotification('Custom income source added successfully', 'success');
}

function clearCustomIncomeForm() {
    document.getElementById('custom_income_name').value = '';
    document.getElementById('custom_income_amount').value = '';
    document.getElementById('custom_income_description').value = '';
    
    // Clear file list
    const fileList = document.getElementById('custom-income-file-list');
    const uploadPlaceholder = document.querySelector('.file-upload-area[data-income-type="custom-income"] .upload-placeholder');
    
    fileList.innerHTML = '';
    if (uploadPlaceholder) {
        uploadPlaceholder.style.display = 'block';
    }
}

function loadCustomIncomeItems() {
    if (organizerData.customIncomeItems && organizerData.customIncomeItems.length > 0) {
        displayCustomIncomeItems();
    }
}

function displayCustomIncomeItems() {
    const container = document.getElementById('customIncomeItems');
    
    if (!organizerData.customIncomeItems || organizerData.customIncomeItems.length === 0) {
        container.innerHTML = '<p class="no-income-msg">No custom income sources added yet</p>';
        return;
    }
    
    container.innerHTML = organizerData.customIncomeItems.map(item => `
        <div class="custom-income-item" data-id="${item.id}">
            <div class="income-item-header">
                <div class="income-item-info">
                    <h5>${item.name}</h5>
                    <p class="income-amount">$${item.amount.toFixed(2)}</p>
                    ${item.description ? `<p class="income-description">${item.description}</p>` : ''}
                    <p class="income-date">Added: ${item.dateAdded}</p>
                </div>
                <div class="income-item-actions">
                    <button class="btn-view-files" onclick="viewCustomIncomeFiles(${item.id})" ${item.files.length === 0 ? 'disabled' : ''}>
                        <i class="fas fa-eye"></i> View Files (${item.files.length})
                    </button>
                    <button class="btn-edit-income" onclick="editCustomIncomeItem(${item.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-remove-income" onclick="removeCustomIncomeItem(${item.id})">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            </div>
            ${item.files.length > 0 ? `
                <div class="income-files-preview">
                    <h6>Uploaded Files:</h6>
                    <div class="files-list">
                        ${item.files.map(file => `
                            <div class="file-preview">
                                <i class="fas fa-file"></i>
                                <span>${file.name}</span>
                                <small>(${file.size})</small>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
}

function viewCustomIncomeFiles(itemId) {
    const item = organizerData.customIncomeItems.find(i => i.id === itemId);
    if (!item || item.files.length === 0) {
        showNotification('No files to view', 'info');
        return;
    }
    
    // Create modal to show files
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h2><i class="fas fa-file"></i> Files for ${item.name}</h2>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-content">
                <div class="files-grid">
                    ${item.files.map(file => `
                        <div class="file-card">
                            <div class="file-icon">
                                <i class="fas fa-file"></i>
                            </div>
                            <div class="file-details">
                                <h4>${file.name}</h4>
                                <p>Size: ${file.size}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function editCustomIncomeItem(itemId) {
    const item = organizerData.customIncomeItems.find(i => i.id === itemId);
    if (!item) return;
    
    // Fill form with existing data
    document.getElementById('custom_income_name').value = item.name;
    document.getElementById('custom_income_amount').value = item.amount;
    document.getElementById('custom_income_description').value = item.description || '';
    
    // Remove the item from the list (will be re-added when form is submitted)
    removeCustomIncomeItem(itemId);
    
    // Switch to the form tab
    document.querySelector('.other-income-tab-button[data-tab="specify-income"]').click();
    
    showNotification('Item loaded for editing. Make changes and click "Add Income Source" to save.', 'info');
}

function removeCustomIncomeItem(itemId) {
    if (!confirm('Are you sure you want to remove this income source?')) {
        return;
    }
    
    organizerData.customIncomeItems = organizerData.customIncomeItems.filter(item => item.id !== itemId);
    saveOrganizerData();
    displayCustomIncomeItems();
    
    showNotification('Custom income source removed', 'success');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Initialize real-time functionality when dashboard loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initializeDashboardRealTime();
    }, 1000);
});

// Function to clear all application data
function clearAllApplicationData() {
    // Clear all localStorage data using safe removal
    safeRemoveItem('epaClients');
    safeRemoveItem('registeredUsers');
    safeRemoveItem('epaRealTimeUpdates');
    safeRemoveItem('taxOrganizerData');
    safeRemoveItem('taxProgressData');
    safeRemoveItem('userSubmissions');
    safeRemoveItem('userProfiles');
    safeRemoveItem('userData');
    safeRemoveItem('userPassword');
    safeRemoveItem('verificationCode');
    safeRemoveItem('codeTimestamp');
    safeRemoveItem('securityAnswer1');
    safeRemoveItem('securityAnswer2');
    safeRemoveItem('securityAnswer3');
    safeRemoveItem('dashboardData');
    safeRemoveItem('clientDocuments');
    safeRemoveItem('paymentData');
    safeRemoveItem('appointmentData');
    
    // Clear sessionStorage data using safe removal
    safeRemoveItem('isLoggedIn', 'sessionStorage');
    safeRemoveItem('userEmail', 'sessionStorage');
    safeRemoveItem('currentClientId', 'sessionStorage');
    
    console.log('All application data cleared from dashboard');
}
function initializeTaxOrganizerForm() {
    // 1. Initialize Auto-Save
    addAutoSaveListeners();
    formatDateInputs(); // Enable date formatting for Dobson


    // 2. Generic Add Row Functionality
    const addRowBtns = document.querySelectorAll('.btn-add-row');
    addRowBtns.forEach(btn => {
        if (!btn.hasAttribute('data-initialized')) {
            btn.setAttribute('data-initialized', 'true');
            btn.addEventListener('click', function() {
                // Find the container of rows (the parent of the button)
                const container = this.parentNode;
                // Find the last row within this container
                const rows = container.querySelectorAll('.row-inputs');
                
                if (rows.length > 0) {
                    const lastRow = rows[rows.length - 1];
                    const newRow = lastRow.cloneNode(true);
                    // Clear values
                    newRow.querySelectorAll('input, select').forEach(input => input.value = '');
                    // Insert before the button
                    container.insertBefore(newRow, this);
                    
                    // Re-add listeners for the new row inputs
                    newRow.querySelectorAll('input, select').forEach(input => {
                        input.addEventListener('change', function() { saveFieldData(this); });
                        input.addEventListener('blur', function() { saveFieldData(this); });
                    });
                }
            });
        }
    });

    // 3. Dynamic Sections Visibility (Dependents, Business, Rental)
    // 3. Dynamic Sections Visibility (Dependents, Business, Rental)
    setupVisibilityToggle('hasDependents', 'dependentsList');
    setupVisibilityToggle('hasBusiness', 'businessList');
    setupVisibilityToggle('hasRental', 'rentalList');
    setupVisibilityToggle('maritalStatusChange', 'maritalStatusDetails');
    setupVisibilityToggle('addressChange', 'addressChangeDetails');

    // Custom toggles
    setupVisibilityToggle('refundMethod', 'directDepositDetails', 'directDeposit');
    setupVisibilityToggle('useSameBankInfo', 'newBankDetails', 'no');
    
    // Dependent and Child Care Toggles
    setupVisibilityToggle('newDependents', 'newDependentDetails', 'yes');
    setupVisibilityToggle('childCare', 'childCareDetails', 'yes');
    
    // Education Toggle
    setupVisibilityToggle('educationExpenses', 'educationDetails', 'yes');
    
    // Estimated Tax Toggle
    setupVisibilityToggle('estTaxes', 'estimatedTaxDetails', 'yes');
    
    function setupVisibilityToggle(radioName, targetId, triggerValue = 'yes') {
        const radios = document.querySelectorAll(`input[name="${radioName}"]`);
        const target = document.getElementById(targetId);
        
        if (target) {
            radios.forEach(radio => {
                radio.addEventListener('change', function() {
                    if (this.value === triggerValue) {
                        target.style.display = 'block';
                    } else {
                        target.style.display = 'none';
                    }
                });
            });
            
            // Initial check
            const checked = document.querySelector(`input[name="${radioName}"]:checked`);
            if (checked && checked.value === triggerValue) {
                target.style.display = 'block';
            }
        }
    }

    // Upload functionality
    const uploadArea = document.getElementById('organizerUploadArea');
    const uploadInput = document.getElementById('organizerUploadInput');
    const fileList = document.getElementById('organizerFileList');
    
    if (uploadArea && uploadInput && !uploadArea.hasAttribute('data-initialized')) {
        uploadArea.setAttribute('data-initialized', 'true');
        
        uploadArea.addEventListener('click', () => uploadInput.click());
        
        uploadInput.addEventListener('change', handleFiles);
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            handleFiles({ target: { files: files } });
        });
        
        function handleFiles(e) {
            const files = e.target.files;
            if (!files.length) return;
            
            // Show preview (basic)
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';
                fileItem.innerHTML = `
                    <div class="file-info">
                        <i class="fas fa-file-alt"></i>
                        <span class="file-name">${file.name}</span>
                        <span class="file-size">${formatFileSize(file.size)}</span>
                    </div>
                    <button type="button" class="file-remove"><i class="fas fa-times"></i></button>
                `;
                
                // Remove button
                fileItem.querySelector('.file-remove').addEventListener('click', function(e) {
                    e.stopPropagation(); // Prevent triggering upload area click
                    fileItem.remove();
                });
                
                fileList.appendChild(fileItem);
            }
        }
    }
    
    // IRA Not Applicable Toggle
    const iraNaCheckbox = document.getElementById('iraNotApplicable');
    const iraInputList = document.getElementById('iraInputList');
    
    if (iraNaCheckbox && iraInputList) {
        iraNaCheckbox.addEventListener('change', function() {
            if (this.checked) {
                iraInputList.style.display = 'none';
                // Optional: Uncheck other boxes? User didn't ask for it, but it makes sense.
                // For now, adhering strictly to "disappear the below field"
            } else {
                iraInputList.style.display = 'block';
            }
        });
    }

    // Signature Pad Functionality
    function initSignaturePad(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const container = canvas.parentElement;
        const signText = container.querySelector('.sign-text');
        const clearBtn = container.querySelector('.clear-sig-btn');
        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;
        let hasSignature = false;

        // Resize canvas to match display size
        function resizeCanvas() {
            const rect = container.getBoundingClientRect();
            // Store current image data if any
            let tempImg = null;
            if (hasSignature) {
                 tempImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
            }
            
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
            
            ctx.strokeStyle = '#000';
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.lineWidth = 2;
            
            // Restore? (Complex on resize, simple reset is safer usually, or just scale)
            // For now, we accept clear on resize or just keeping coordinate scale would be better but simple implementation first.
        }
        
        // Initial setup
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        function startDrawing(e) {
            isDrawing = true;
            [lastX, lastY] = getCoords(e);
            if (signText) signText.style.display = 'none';
        }

        function draw(e) {
            if (!isDrawing) return;
            e.preventDefault();
            const [x, y] = getCoords(e);
            
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(x, y);
            ctx.stroke();
            
            [lastX, lastY] = [x, y];
            hasSignature = true;
        }

        function stopDrawing() {
            isDrawing = false;
        }

        function getCoords(e) {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return [clientX - rect.left, clientY - rect.top];
        }

        // Event Listeners
        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseout', stopDrawing);

        // Touch support
        canvas.addEventListener('touchstart', startDrawing);
        canvas.addEventListener('touchmove', draw);
        canvas.addEventListener('touchend', stopDrawing);

        // Clear Button
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                hasSignature = false;
                if (signText) signText.style.display = 'block';
            });
        }
    }

    // Preview Functionality
    const btnPreview = document.getElementById('btnPreviewOrganizer');
    const previewModal = document.getElementById('previewModal');
    const btnClosePreview = document.getElementById('btnClosePreview');
    const btnClosePreviewFooter = document.getElementById('btnClosePreviewFooter');
    const btnConfirmSubmit = document.getElementById('btnConfirmSubmit');
    const previewContent = document.getElementById('previewContent');

    if (btnPreview) {
        btnPreview.addEventListener('click', generatePreview);
    }
    
    function closePreview() {
        if (previewModal) previewModal.style.display = 'none';
    }

    if (btnClosePreview) btnClosePreview.addEventListener('click', closePreview);
    if (btnClosePreviewFooter) btnClosePreviewFooter.addEventListener('click', closePreview);
    
    // Confirm Submit from Modal
    if (btnConfirmSubmit) {
        btnConfirmSubmit.addEventListener('click', function() {
            closePreview();
            const form = document.getElementById('taxOrganizerForm');
            if (form) {
                // Trigger the existing submit handler
                form.dispatchEvent(new Event('submit'));
            }
        });
    }

    function generatePreview() {
        let html = '';
        const sections = document.querySelectorAll('#taxOrganizerForm .form-section-card');
        
        sections.forEach(section => {
            // Check visibility of section (some might be completely hidden?)
            // We'll iterate elements inside. 
            
           const titleEl = section.querySelector('.section-title');
           const sectionTitle = titleEl ? titleEl.innerText : 'Untitled Section';
           
           // If section title is not found it might be a secondary card like upload, skip or handle generic
           // Basic check if section is visible (e.g. business section hidden)? 
           // Actually, our toggle logic hides internal DIVs, not the card itself usually, except for maybe entire blocks.
           // Let's assume cards are always visible but contents might be hidden.

           let sectionHtml = `<div style="margin-bottom: 25px; border-bottom: 1px solid #eee; padding-bottom: 15px;">`;
           sectionHtml += `<h3 style="color: #1e3a8a; font-size: 18px; margin-bottom: 10px;">${sectionTitle}</h3>`;
           
           // Iterate inputs
           // We need to capture Label + Value pairs.
           // Strategy: Find all '.form-question' or '.checkbox-item' or input wrappers.
           
           // Let's try a simpler approach: Extracting key filled data only.
           
           let hasData = false;
           
           // 1. Radio Groups
           const questions = section.querySelectorAll('.form-question');
           questions.forEach(q => {
               const label = q.querySelector('label').innerText;
               const checked = q.querySelector('input:checked');
               if (checked) {
                   sectionHtml += `<p><strong>${label}</strong> <span style="color: #059669;">${checked.parentNode.innerText.trim()}</span></p>`;
                   hasData = true;
               }
           });
           
           // 2. Checkboxes
           const checkboxes = section.querySelectorAll('.checkbox-item input:checked');
           if (checkboxes.length > 0) {
               sectionHtml += `<p><strong>Selected Items:</strong></p><ul style="list-style: disc; margin-left: 20px;">`;
               checkboxes.forEach(cb => {
                   const labelText = cb.parentNode.innerText.trim();
                   sectionHtml += `<li>${labelText}</li>`;
               });
               sectionHtml += `</ul>`;
               hasData = true;
           }
           
           // 3. Text Inputs / Selects (Direct fields not in dynamic tables mostly)
           const textInputs = section.querySelectorAll('input[type="text"], input[type="date"], input[type="email"], select, textarea');
           textInputs.forEach(input => {
               // Ignore inputs inside hidden containers
               if (input.closest('[style*="display: none"]')) return;
               if (!input.value) return; 
               if (input.type === 'hidden') return;
               
               // Try to find a label
               let label = 'Field';
               const prev = input.previousElementSibling;
               if (prev && prev.tagName === 'LABEL') {
                   label = prev.innerText;
               } else if (input.placeholder) {
                   label = input.placeholder;
               }
               
               sectionHtml += `<p><strong>${label}:</strong> ${input.value}</p>`;
               hasData = true;
           });

            // 4. Dynamic Tables (Dependents, Business, Rental, Estimated Tax)
            // We look for the visible list containers
            
            // Dependents
            const depList = section.querySelector('#dependentsList'); 
            if (depList && depList.style.display !== 'none') {
                 // Check visibility of New Dependent Form vs Old List?
                 // In our logic, #newDependentDetails is inside. 
                 const newDep = depList.querySelector('#newDependentDetails');
                 if (newDep && newDep.style.display !== 'none') {
                     // Just a note
                     sectionHtml += `<p><em>(Dependent Details Filled)</em></p>`;
                     hasData = true;
                 }
            }
            
            // Estimated Tax Table
            const estTax = section.querySelector('#estimatedTaxDetails');
            if (estTax && estTax.style.display !== 'none') {
                sectionHtml += `<div style="margin-top: 10px; background: #f8fafc; padding: 10px; border-radius: 6px;"><strong>Estimated Tax Payments:</strong><br>Table data included.</div>`;
                hasData = true;
            }
            
            // Rental Table
            const rentalList = section.querySelector('#rentalList');
            if (rentalList && rentalList.style.display !== 'none') {
                sectionHtml += `<div style="margin-top: 10px; background: #f8fafc; padding: 10px; border-radius: 6px;"><strong>Rental Properties:</strong><br>Table data included.</div>`;
                hasData = true;
            }

            // Signatures
            if (section.querySelector('#taxpayerSignatureCanvas')) {
                // Check if signed (simple check if canvas is not blank?)
                // We'll trust the user filled it if they are previewing.
                 sectionHtml += `<p><strong>Taxpayer Signature:</strong> <span style="font-family: cursive; color: #1e3a8a;">Signed</span></p>`;
                 sectionHtml += `<p><strong>Spouse Signature:</strong> <span style="font-family: cursive; color: #1e3a8a;">Signed/Skipped</span></p>`;
                 hasData = true;
            }

           sectionHtml += `</div>`;
           
           if (hasData) {
               html += sectionHtml;
           }
        });
        
        if (html === '') {
            html = '<p style="text-align: center; color: #64748b;">No data entered yet.</p>';
        }

        previewContent.innerHTML = html;
        previewModal.style.display = 'flex';
    }

    // Initialize both signature pads
    initSignaturePad('taxpayerSignatureCanvas');
    initSignaturePad('spouseSignatureCanvas');

    // Form Submission
    const form = document.getElementById('taxOrganizerForm');
    if (form && !form.hasAttribute('data-initialized')) {
        form.setAttribute('data-initialized', 'true');
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const btn = this.querySelector('.btn-submit-organizer');
            const originalText = btn.textContent;
            btn.textContent = 'Submitting...';
            btn.disabled = true;
            
            setTimeout(() => {
                alert('Tax Organizer Submitted Successfully! We will review your information.');
                btn.textContent = 'Submitted';
                btn.style.backgroundColor = '#6b7280';
            }, 1000);
        });
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}




// ==========================================
// REAL-TIME DASHBOARD UPDATES
// ==========================================

function startRealTimeDashboardUpdates() {
    // Initial check
    checkAndUpdateTimeline();

    // Listen for storage changes (from Admin Portal tabs)
    window.addEventListener('storage', function(e) {
        if (e.key === 'epaClients' || e.key === 'epa_user') {
            checkAndUpdateTimeline();
        }
    });

    // Polling as reliable fallback
    setInterval(checkAndUpdateTimeline, 2000);
}

function checkAndUpdateTimeline() {
    const currentClientId = safeGetItem('currentClientId') || safeGetItem('currentClientId', 'sessionStorage');
    if (!currentClientId) return;

    try {
        const clientsStr = localStorage.getItem('epaClients');
        if (!clientsStr) return;

        const clients = JSON.parse(clientsStr);
        const client = clients.find(c => c.clientId === currentClientId);

        if (client) {
            updateTimelineFromStatus(client.adminStatus || client.status);
        }
    } catch (e) {
        console.error('Error updating real-time dashboard:', e);
    }
}

function updateTimelineFromStatus(status) {
    if (!status) return;

    // Define step IDs
    const steps = [
        'step-schedule',
        'step-interview',
        'step-documents',
        'step-preparation',
        'step-review',
        'step-payment',
        'step-filing'
    ];

    // Determine current active index based on status string
    // Mapping Admin Status -> Active Step Index (0-6)
    let activeIndex = 0;
    
    switch(status) {
        case 'Tax Schedule Pending': 
            activeIndex = 0; 
            break;
        case 'Documents Pending': 
            activeIndex = 2; // Implies Schedule (0) and Organizer (1) are ostensibly done or skipped to docs
            break;
        case 'Preparation Pending': 
            activeIndex = 3; 
            break;
        case 'Review Pending': 
            activeIndex = 4; 
            break;
        case 'Payment Pending': 
            activeIndex = 5; 
            break;
        case 'Completed': 
            activeIndex = 6; // Filing is the last step
            break;
        default: 
            activeIndex = 0;
    }

    // Special logic: If Documents Pending, steps 0 and 1 should clearly be completed?
    // Or do we leave them pending? Admin dashboard is the source of truth.
    // If Admin says "Documents Pending", it usually means they are waiting for documents, so previous steps are satisfied.

    // Update DOM
    steps.forEach((stepId, index) => {
        const stepEl = document.getElementById(stepId);
        if (!stepEl) return;

        const statusEl = stepEl.querySelector('.step-status');
        
        // Reset classes
        stepEl.classList.remove('active', 'completed', 'pending');

        if (index < activeIndex) {
            stepEl.classList.add('completed');
            if(statusEl) statusEl.textContent = 'COMPLETED';
        } else if (index === activeIndex) {
            stepEl.classList.add('active');
            
            // For Completed status (index 6 which is Filing), if the status is actually 'Completed', mark it completed
            if (status === 'Completed' && index === 6) {
                 stepEl.classList.add('completed');
                 stepEl.classList.remove('active');
                 if(statusEl) statusEl.textContent = 'COMPLETED';
            } else {
                 if(statusEl) statusEl.textContent = 'IN PROGRESS';
            }
        } else {
            stepEl.classList.add('pending');
            if(statusEl) statusEl.textContent = 'PENDING';
        }
    });
}

// Start on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startRealTimeDashboardUpdates);
} else {
    startRealTimeDashboardUpdates();
}
