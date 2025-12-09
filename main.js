// ===== MAIN SCRIPT =====
// This script handles all interactive functionality for the disaster preparedness website

// ===== GLOBAL VARIABLES =====
let currentSection = 'awareness';
let quizScore = 0;
let currentQuizQuestion = 0;
let simulationActive = false;
let simulationScore = 0;
let simulationLives = 3;
let simulationTime = 0;
let simulationTimer;
let survivalTimerActive = false;
let survivalTime = 0;
let survivalTimer;
let emergencyBarActive = true;
let isTransitioning = false;

// Loading Screen
window.addEventListener('load', () => {
   setTimeout(() => {
      document.getElementById('loadingScreen').classList.add('hidden');
   }, 1000);
});

// ===== MENU SYSTEM =====
function initializeMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        // Add click event
        item.addEventListener('click', (e) => {
            e.preventDefault();
            if (isTransitioning) return;
            
            const sectionId = item.dataset.section;
            showSection(sectionId);
        });
        
        // Add keyboard support
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                item.click();
            }
        });
        
        // Add hover effects
        item.addEventListener('mouseenter', () => {
            const progress = item.querySelector('.progress-fill');
            if (progress) {
                const targetWidth = item.dataset.progress + '%';
                progress.style.width = targetWidth;
            }
        });
        
        item.addEventListener('mouseleave', () => {
            const progress = item.querySelector('.progress-fill');
            if (progress) {
                progress.style.width = '0%';
            }
        });
    });
    
    // Initialize sections based on URL hash
    initializeSections();
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize menu system
    initializeMenu();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Initialize stats and counters
    initializeStats();
    
    // Initialize other components
    initializeProgressBars();
    initializeDrillCalendar();
    initializeAlertArchive();
    initializeFamilyMembers();
    initializeSearch();
    initializeBackToTop();
    startResourceConsumptionSimulation();
    startAmbientAnimations();
    
    // Check URL hash for initial section
    checkUrlHash();
    
    // Show emergency bar after a delay
    setTimeout(showEmergencyBar, 3000);
});

// ===== SECTION MANAGEMENT =====
function showSection(sectionId) {
    if (isTransitioning) return;
    isTransitioning = true;
    
    // Get all content sections
    const contentSections = document.querySelectorAll('.content-section');
    
    // Get target section
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) {
        isTransitioning = false;
        return;
    }
    
    currentSection = sectionId;
    
    // Update URL hash
    window.history.pushState(null, null, `#${sectionId}`);
    
    // Get elements
    const menuGrid = document.getElementById('menuGrid');
    const mainHeader = document.getElementById('mainHeader');
    const mainFooter = document.getElementById('mainFooter');
    const menuItems = document.querySelectorAll('.menu-item');
    
    // Fade out menu items with staggered delay
    menuItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.transition = 'all 0.4s ease-out';
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px) scale(0.95)';
        }, index * 50);
    });
    
    // Fade out header and footer
    mainHeader.style.transition = 'opacity 0.4s ease';
    mainHeader.style.opacity = '0';
    mainFooter.style.transition = 'opacity 0.4s ease';
    mainFooter.style.opacity = '0';
    
    // After animations complete
    setTimeout(() => {
        // Hide menu elements
        menuGrid.style.display = 'none';
        mainHeader.style.display = 'none';
        mainFooter.style.display = 'none';
        
        // Reset menu item styles
        menuItems.forEach(item => {
            item.style.transition = '';
            item.style.opacity = '';
            item.style.transform = '';
        });
        
        // Show target section
        contentSections.forEach(section => {
            section.classList.remove('active');
        });
        targetSection.classList.add('active');
        
        // Scroll to top of section
        window.scrollTo(0, 0);
        
        // Run section-specific initialization
        initializeSection(sectionId);
        
        isTransitioning = false;
    }, 400);
}

function backToMenu() {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const activeSection = document.querySelector('.content-section.active');
    if (!activeSection) {
        isTransitioning = false;
        return;
    }
    
    // Remove URL hash
    window.history.pushState(null, null, window.location.pathname);
    
    // Get elements
    const menuGrid = document.getElementById('menuGrid');
    const mainHeader = document.getElementById('mainHeader');
    const mainFooter = document.getElementById('mainFooter');
    const menuItems = document.querySelectorAll('.menu-item');
    
    // Fade out active section
    activeSection.style.transition = 'all 0.4s ease';
    activeSection.style.opacity = '0';
    activeSection.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        // Hide active section
        activeSection.classList.remove('active');
        activeSection.style.opacity = '';
        activeSection.style.transform = '';
        activeSection.style.transition = '';
        
        // Show menu elements
        menuGrid.style.display = 'grid';
        mainHeader.style.display = 'block';
        mainFooter.style.display = 'block';
        
        // Reset opacity for fade in
        mainHeader.style.opacity = '0';
        mainFooter.style.opacity = '0';
        menuItems.forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px) scale(0.95)';
        });
        
        // Fade in menu elements with staggered delay
        setTimeout(() => {
            mainHeader.style.transition = 'opacity 0.5s ease';
            mainHeader.style.opacity = '1';
            mainFooter.style.transition = 'opacity 0.5s ease';
            mainFooter.style.opacity = '1';
            
            menuItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0) scale(1)';
                }, index * 80);
            });
            
            // Reset transitions after animation
            setTimeout(() => {
                mainHeader.style.transition = '';
                mainFooter.style.transition = '';
                menuItems.forEach(item => {
                    item.style.transition = '';
                    item.classList.add('visible');
                });
                isTransitioning = false;
            }, 600);
        }, 100);
    }, 400);
}

function initializeSection(sectionId) {
    switch(sectionId) {
        case 'awareness':
            initializeAwarenessSection();
            break;
        case 'preparation':
            initializePreparationSection();
            break;
        case 'alerts':
            initializeAlertsSection();
            break;
        case 'tools':
            initializeToolsSection();
            break;
        case 'guides':
            initializeGuidesSection();
            break;
        case 'contact':
            initializeContactSection();
            break;
    }
}

// ===== AWARENESS SECTION =====
function initializeAwarenessSection() {
    // Initialize risk map interactions
    const riskMarkers = document.querySelectorAll('.map-region');
    riskMarkers.forEach(marker => {
        marker.addEventListener('mouseenter', () => {
            const tooltip = marker.querySelector('.risk-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '1';
                tooltip.style.transform = 'translateX(-50%) translateY(-10px)';
            }
        });
        
        marker.addEventListener('mouseleave', () => {
            const tooltip = marker.querySelector('.risk-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '0';
                tooltip.style.transform = 'translateX(-50%) translateY(0)';
            }
        });
        
        marker.addEventListener('click', () => {
            const risk = marker.dataset.risk;
            const hazard = marker.querySelector('.risk-tooltip').textContent;
            alert(`🚨 ${hazard} (${risk.toUpperCase()} RISK)\n\nThis area has been identified as having ${risk} risk levels. Please ensure you have appropriate emergency plans in place.`);
        });
    });
    
    // Initialize hazard cards
    const hazardCards = document.querySelectorAll('.hazard-card');
    hazardCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('hazard-btn')) {
                const btn = card.querySelector('.hazard-btn');
                if (btn) btn.click();
            }
        });
    });
    
    // Start threat level countdown
    startThreatCountdown();
}

function showHazardDetail(hazardType) {
    const hazardDetails = {
        earthquake: {
            title: "🌋 EARTHQUAKE SAFETY",
            steps: [
                "BEFORE: Secure heavy furniture, prepare emergency kit, practice Drop, Cover, Hold On",
                "DURING: Drop to the ground, take cover under sturdy furniture, hold on until shaking stops",
                "AFTER: Check for injuries, gas leaks, and structural damage. Listen to emergency broadcasts"
            ],
            tips: [
                "Most injuries occur from falling objects, not collapsing buildings",
                "Doorways are NOT safer than other parts of buildings",
                "If outdoors, move to an open area away from buildings and power lines"
            ]
        },
        typhoon: {
            title: "🌀 TYPHOON/HURRICANE SAFETY",
            steps: [
                "BEFORE: Board up windows, secure outdoor items, prepare evacuation kit",
                "DURING: Stay indoors away from windows, monitor weather updates",
                "AFTER: Avoid flood waters, watch for downed power lines, check for structural damage"
            ],
            tips: [
                "Storm surge is the deadliest part of a hurricane",
                "The eye of the storm brings calm but dangerous conditions return quickly",
                "Evacuate if told to do so - don't wait until it's too late"
            ]
        },
        wildfire: {
            title: "🔥 WILDFIRE SAFETY",
            steps: [
                "BEFORE: Create defensible space, clean gutters, prepare go-bag",
                "DURING: Evacuate immediately if told, wear protective clothing",
                "AFTER: Wait for official clearance to return, check for hot spots"
            ],
            tips: [
                "Wildfires can travel up to 14 miles per hour",
                "Embers can travel over a mile ahead of the main fire",
                "Radiant heat can ignite homes before flames arrive"
            ]
        },
        flood: {
            title: "🌊 FLOOD & TSUNAMI SAFETY",
            steps: [
                "BEFORE: Know evacuation routes, prepare waterproof emergency kit",
                "DURING: Move to higher ground immediately, avoid walking/driving through flood waters",
                "AFTER: Return only when authorities say it's safe, beware of structural damage"
            ],
            tips: [
                "6 inches of moving water can knock you down",
                "12 inches of moving water can carry away a car",
                "Tsunamis can travel at 500 mph in deep water"
            ]
        }
    };
    
    const detail = hazardDetails[hazardType];
    if (!detail) return;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-exclamation-triangle"></i> ${detail.title}</h3>
                <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">&times;</button>
            </div>
            <div class="modal-body">
                <h4>Key Safety Steps:</h4>
                <ol style="margin-bottom: 20px;">
                    ${detail.steps.map(step => `<li style="margin-bottom: 10px;">${step}</li>`).join('')}
                </ol>
                <h4>Important Facts:</h4>
                <ul>
                    ${detail.tips.map(tip => `<li style="margin-bottom: 8px;">${tip}</li>`).join('')}
                </ul>
                <div style="margin-top: 25px; padding: 15px; background: rgba(255, 46, 46, 0.1); border-radius: 10px; border-left: 3px solid var(--primary);">
                    <p style="color: var(--primary); font-weight: bold; margin-bottom: 5px;">🚨 REMEMBER:</p>
                    <p>Always follow official emergency instructions from local authorities. This information is for educational purposes only.</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function startThreatCountdown() {
    const countdownElement = document.getElementById('updateCountdown');
    if (!countdownElement) return;
    
    let seconds = 3570; // 59 minutes 30 seconds
    
    const updateCountdown = () => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        countdownElement.textContent = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        
        if (seconds <= 0) {
            seconds = 3570;
            // Simulate threat level update
            updateThreatLevel();
        } else {
            seconds--;
        }
    };
    
    // Update immediately
    updateCountdown();
    
    // Update every second
    setInterval(updateCountdown, 1000);
}

function updateThreatLevel() {
    const threatFill = document.getElementById('threatLevelFill');
    const threatText = document.querySelector('.thigh-high');
    
    if (!threatFill || !threatText) return;
    
    // Randomly adjust threat level (for demo)
    const levels = ['Low', 'Moderate', 'High', 'Severe'];
    const widths = ['25%', '45%', '65%', '85%'];
    const colors = ['var(--risk-low)', 'var(--risk-medium)', 'var(--risk-high)', 'var(--alert-critical)'];
    
    const randomIndex = Math.floor(Math.random() * 4);
    
    threatFill.style.width = widths[randomIndex];
    threatFill.style.background = colors[randomIndex];
    threatText.textContent = levels[randomIndex];
    threatText.style.color = colors[randomIndex];
    
    // Show notification
    showNotification(`Threat level updated to: ${levels[randomIndex]}`, 'info');
}

// ===== PREPARATION SECTION =====
function initializePreparationSection() {
    // Initialize kit builder
    const kitCheckboxes = document.querySelectorAll('.kit-item input[type="checkbox"]');
    kitCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateKitSummary);
    });
    
    // Initialize assessment buttons
    const assessmentButtons = document.querySelectorAll('.assessment-btn');
    assessmentButtons.forEach(button => {
        button.addEventListener('click', () => toggleAssessment(button));
    });
    
    // Initialize family plan form
    const addMemberBtn = document.querySelector('.add-member-btn');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', addFamilyMember);
    }
    
    // Update kit summary initially
    updateKitSummary();
    updateSafetyScore();
}

function saveKitConfiguration() {
    const checkedItems = document.querySelectorAll('.kit-item input[type="checkbox"]:checked').length;
    const totalItems = document.querySelectorAll('.kit-item input[type="checkbox"]').length;
    
    // Update progress
    const progress = (checkedItems / totalItems) * 100;
    const progressFill = document.getElementById('prepProgressFill');
    if (progressFill) {
        progressFill.style.width = `${Math.min(progress, 100)}%`;
    }
    
    // Update progress text
    const progressText = document.querySelector('.progress-text');
    if (progressText) {
        progressText.textContent = `${Math.round(progress)}% Complete`;
    }
    
    showNotification('Emergency kit configuration saved!', 'success');
    
    // Animate save button
    const saveBtn = event.target;
    const originalHTML = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
    saveBtn.style.background = 'linear-gradient(135deg, var(--alert-safe), #00cc66)';
    
    setTimeout(() => {
        saveBtn.innerHTML = originalHTML;
        saveBtn.style.background = '';
    }, 1500);
}

function updateKitSummary() {
    const checkedItems = document.querySelectorAll('.kit-item input[type="checkbox"]:checked').length;
    const totalItems = document.querySelectorAll('.kit-item input[type="checkbox"]').length;
    
    const collectedElement = document.getElementById('kitItemsCollected');
    if (collectedElement) {
        collectedElement.textContent = checkedItems;
    }
    
    // Update progress bar in menu
    const prepMenu = document.querySelector('.menu-item[data-section="preparation"] .progress-fill');
    if (prepMenu) {
        const progress = Math.min((checkedItems / totalItems) * 100, 100);
        prepMenu.style.width = `${progress}%`;
    }
}

function addFamilyMember() {
    const memberList = document.getElementById('memberList');
    if (!memberList) return;
    
    const memberId = Date.now();
    const memberItem = document.createElement('div');
    memberItem.className = 'member-item';
    memberItem.innerHTML = `
        <div class="member-info">
            <div class="member-avatar">
                <i class="fas fa-user"></i>
            </div>
            <span class="member-name">New Member</span>
        </div>
        <button class="member-remove" onclick="removeFamilyMember(${memberId})">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    memberList.appendChild(memberItem);
    
    // Make name editable
    const memberName = memberItem.querySelector('.member-name');
    memberName.addEventListener('click', () => {
        const newName = prompt('Enter family member name:', memberName.textContent);
        if (newName && newName.trim()) {
            memberName.textContent = newName.trim();
        }
    });
    
    showNotification('Family member added. Click the name to edit.', 'info');
}

function removeFamilyMember(memberId) {
    // In a real app, you'd use memberId to find the specific element
    // For now, we'll remove the parent element
    event.target.closest('.member-item').remove();
    showNotification('Family member removed', 'warning');
}

function saveFamilyPlan() {
    const meetingPoint1 = document.getElementById('meetingPoint1')?.value || 'Not set';
    const meetingPoint2 = document.getElementById('meetingPoint2')?.value || 'Not set';
    const contact = document.getElementById('outOfStateContact')?.value || 'Not set';
    
    // Create a simple PDF content (in reality, you'd use a PDF library)
    const planContent = `
        FAMILY EMERGENCY PLAN
        =====================
        
        Primary Meeting Point: ${meetingPoint1}
        Secondary Meeting Point: ${meetingPoint2}
        Out-of-State Contact: ${contact}
        
        Family Members:
        ${Array.from(document.querySelectorAll('.member-name')).map(m => `- ${m.textContent}`).join('\n')}
        
        Created: ${new Date().toLocaleDateString()}
        
        IMPORTANT:
        - Practice your plan regularly
        - Update contacts yearly
        - Keep copies in multiple locations
    `;
    
    // Create download link
    const blob = new Blob([planContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'family-emergency-plan.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Family plan downloaded!', 'success');
}

function toggleAssessment(button) {
    const controls = button.parentElement;
    const buttons = controls.querySelectorAll('.assessment-btn');
    
    // Remove active state from all buttons in group
    buttons.forEach(btn => {
        btn.classList.remove('secured', 'complete', 'knowledgeable', 'needs-work');
        btn.querySelector('i').className = 'fas fa-times';
        btn.querySelector('i').style.color = '';
    });
    
    // Set active state on clicked button
    const status = button.textContent.includes('Secured') ? 'secured' :
                  button.textContent.includes('Complete') ? 'complete' :
                  button.textContent.includes('Knowledgeable') ? 'knowledgeable' : 'needs-work';
    
    button.classList.add(status);
    button.querySelector('i').className = 'fas fa-check';
    button.querySelector('i').style.color = 'var(--alert-safe)';
    
    // Update safety score
    updateSafetyScore();
}

function updateSafetyScore() {
    const securedItems = document.querySelectorAll('.assessment-btn.secured, .assessment-btn.complete, .assessment-btn.knowledgeable').length;
    const totalItems = document.querySelectorAll('.assessment-controls').length * 2; // 2 options per item
    
    let score = Math.round((securedItems / totalItems) * 100);
    
    // Update score display
    const scoreElement = document.getElementById('safetyScore');
    const scoreFill = document.getElementById('scoreFill');
    const feedback = document.getElementById('scoreFeedback');
    
    if (scoreElement) scoreElement.textContent = score;
    if (scoreFill) scoreFill.style.width = `${score}%`;
    
    // Update feedback
    if (feedback) {
        let feedbackText = '';
        let color = '';
        
        if (score >= 80) {
            feedbackText = 'Excellent safety level - Well prepared!';
            color = 'var(--alert-safe)';
        } else if (score >= 60) {
            feedbackText = 'Good safety level - Some improvements needed';
            color = 'var(--alert-watch)';
        } else if (score >= 40) {
            feedbackText = 'Moderate safety level - Significant improvements needed';
            color = 'var(--alert-warning)';
        } else {
            feedbackText = 'Low safety level - Immediate action required';
            color = 'var(--alert-critical)';
        }
        
        feedback.textContent = feedbackText;
        feedback.style.color = color;
    }
}

function showHomeSafetyGuide() {
    const guideContent = `
        <h4>🏠 COMPLETE HOME SAFETY GUIDE</h4>
        
        <h5>1. Earthquake Safety</h5>
        <ul>
            <li>Secure heavy furniture to walls</li>
            <li>Install safety latches on cabinets</li>
            <li>Anchor water heater and appliances</li>
            <li>Use flexible gas connections</li>
        </ul>
        
        <h5>2. Fire Safety</h5>
        <ul>
            <li>Install smoke detectors on every level</li>
            <li>Keep fire extinguishers accessible</li>
            <li>Create and practice escape plan</li>
            <li>Clear vegetation around home</li>
        </ul>
        
        <h5>3. Flood Safety</h5>
        <ul>
            <li>Elevate electrical systems</li>
            <li>Install backflow valves</li>
            <li>Waterproof basement</li>
            <li>Have sandbags ready</li>
        </ul>
        
        <p style="margin-top: 20px; color: var(--primary); font-weight: bold;">
            🚨 Regular maintenance and practice drills are essential for safety!
        </p>
    `;
    
    showModal('Home Safety Guide', guideContent);
}

function scheduleDrill(drillType) {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const drillNames = {
        evacuation: 'Evacuation Drill',
        earthquake: 'Earthquake Drill',
        fire: 'Fire Drill'
    };
    
    const drillSchedule = {
        evacuation: 'Every 3 months',
        earthquake: 'Every 6 months',
        fire: 'Every month'
    };
    
    showNotification(`✅ ${drillNames[drillType]} scheduled for ${nextWeek.toLocaleDateString()}. Remember: ${drillSchedule[drillType]}`, 'success');
    
    // Add to calendar visually
    const calendarDays = document.querySelectorAll('.calendar-day');
    const targetDay = nextWeek.getDate();
    
    calendarDays.forEach(day => {
        if (parseInt(day.textContent) === targetDay) {
            day.classList.add('drill-scheduled');
            day.title = `Scheduled: ${drillNames[drillType]}`;
        }
    });
}

// ===== ALERTS SECTION =====
function initializeAlertsSection() {
    // Initialize alert feed
    refreshAlerts();
    
    // Initialize alert subscriptions
    const switches = document.querySelectorAll('.switch input');
    switches.forEach(switchEl => {
        switchEl.addEventListener('change', (e) => {
            const type = e.target.closest('.subscription-option').querySelector('h4').textContent;
            const status = e.target.checked ? 'enabled' : 'disabled';
            showNotification(`${type} alerts ${status}`, 'info');
        });
    });
    
    // Start alert simulation
    startAlertSimulation();
}

function acknowledgeAlert(button) {
    const alertItem = button.closest('.alert-item');
    alertItem.style.opacity = '0.5';
    button.textContent = 'ACKNOWLEDGED';
    button.disabled = true;
    
    setTimeout(() => {
        alertItem.style.display = 'none';
    }, 1000);
    
    showNotification('Alert acknowledged', 'success');
}

function refreshAlerts() {
    const alertFeed = document.getElementById('alertFeed');
    if (!alertFeed) return;
    
    // Add loading animation
    const refreshBtn = event?.target || document.querySelector('.alert-refresh');
    if (refreshBtn) {
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    }
    
    // Simulate API call
    setTimeout(() => {
        // Add new alert (simulated)
        const newAlert = document.createElement('div');
        newAlert.className = 'alert-item info';
        newAlert.innerHTML = `
            <div class="alert-icon">📡</div>
            <div class="alert-content">
                <h4>SYSTEM UPDATE: Alert Feed Refreshed</h4>
                <p>All emergency alerts are current and up-to-date.</p>
                <div class="alert-meta">
                    <span><i class="fas fa-clock"></i> Just now</span>
                    <span><i class="fas fa-map-marker-alt"></i> System</span>
                </div>
            </div>
            <button class="alert-action" onclick="acknowledgeAlert(this)">ACK</button>
        `;
        
        alertFeed.insertBefore(newAlert, alertFeed.firstChild);
        
        // Reset button
        if (refreshBtn) {
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Alerts';
        }
        
        showNotification('Alerts refreshed', 'success');
    }, 1000);
}

function testAlertSystem() {
    const audio = document.getElementById('emergencyAudio');
    if (audio) {
        audio.currentTime = 0;
        audio.play().catch(e => console.log('Audio play failed:', e));
    }
    
    // Visual alert
    document.body.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 500);
    
    showNotification('🚨 EMERGENCY ALERT SYSTEM TEST - This is only a test', 'warning');
}

function showAlertSettings() {
    const settingsContent = `
        <h4>🔧 ALERT SYSTEM SETTINGS</h4>
        
        <div style="margin: 20px 0;">
            <label style="display: block; margin-bottom: 10px;">
                <input type="checkbox" checked> Critical Alerts (Life-threatening)
            </label>
            <label style="display: block; margin-bottom: 10px;">
                <input type="checkbox" checked> Warning Alerts (Take Action)
            </label>
            <label style="display: block; margin-bottom: 10px;">
                <input type="checkbox"> Watch Alerts (Be Prepared)
            </label>
            <label style="display: block; margin-bottom: 10px;">
                <input type="checkbox" checked> Information Alerts (Updates)
            </label>
        </div>
        
        <div style="margin: 20px 0;">
            <label style="display: block; margin-bottom: 10px;">
                Alert Volume: <input type="range" min="0" max="100" value="80" style="width: 100%;">
            </label>
            <label style="display: block; margin-bottom: 10px;">
                <input type="checkbox" checked> Night Mode (Quiet hours: 10PM-6AM)
            </label>
        </div>
        
        <button onclick="saveAlertSettings()" style="width: 100%; padding: 12px; background: var(--primary-gradient); border: none; border-radius: 10px; color: white; font-weight: bold; cursor: pointer;">
            Save Settings
        </button>
    `;
    
    showModal('Alert System Settings', settingsContent);
}

function saveAlertSettings() {
    showNotification('Alert settings saved successfully', 'success');
    closeModal();
}

function simulateCriticalAlert() {
    showModal('CRITICAL ALERT PROCEDURES', `
        <h4 style="color: var(--alert-critical);">🚨 IMMEDIATE ACTION REQUIRED</h4>
        
        <ol style="margin: 20px 0;">
            <li>Seek shelter immediately</li>
            <li>Follow evacuation orders if given</li>
            <li>Turn on emergency broadcast system</li>
            <li>Account for all family members</li>
            <li>Grab emergency kits</li>
            <li>Stay away from windows and exterior walls</li>
        </ol>
        
        <p style="color: var(--alert-critical); font-weight: bold;">
            ⚠️ DO NOT delay. Every second counts in critical emergencies.
        </p>
    `);
}

function simulateWarningAlert() {
    showModal('WARNING ALERT PROCEDURES', `
        <h4 style="color: var(--alert-warning);">⚠️ PREPARE TO TAKE ACTION</h4>
        
        <ol style="margin: 20px 0;">
            <li>Monitor official information sources</li>
            <li>Review your emergency plans</li>
            <li>Check emergency supplies</li>
            <li>Secure your home and property</li>
            <li>Prepare vehicles for possible evacuation</li>
            <li>Charge all electronic devices</li>
        </ol>
        
        <p style="color: var(--alert-warning);">
            Be ready to act quickly if conditions worsen.
        </p>
    `);
}

function startAlertSimulation() {
    // Simulate occasional alerts
    setInterval(() => {
        if (Math.random() > 0.7 && currentSection === 'alerts') {
            const alertTypes = ['info', 'warning'];
            const type = alertTypes[Math.floor(Math.random() * alertTypes.length)];
            
            const messages = {
                info: [
                    "Weather update: Clear conditions expected for next 24 hours",
                    "Emergency drill reminder scheduled for next week",
                    "System maintenance completed successfully"
                ],
                warning: [
                    "High wind advisory in effect until 6 PM",
                    "Increased fire danger due to dry conditions",
                    "Minor flooding possible in low-lying areas"
                ]
            };
            
            const alertFeed = document.getElementById('alertFeed');
            if (alertFeed) {
                const newAlert = document.createElement('div');
                newAlert.className = `alert-item ${type}`;
                newAlert.innerHTML = `
                    <div class="alert-icon">${type === 'info' ? 'ℹ️' : '⚠️'}</div>
                    <div class="alert-content">
                        <h4>${type === 'info' ? 'INFO' : 'WARNING'}: ${messages[type][Math.floor(Math.random() * messages[type].length)]}</h4>
                        <p>This is a simulated alert for training purposes.</p>
                        <div class="alert-meta">
                            <span><i class="fas fa-clock"></i> Just now</span>
                            <span><i class="fas fa-map-marker-alt"></i> Simulation</span>
                        </div>
                    </div>
                    <button class="alert-action" onclick="acknowledgeAlert(this)">ACK</button>
                `;
                
                alertFeed.insertBefore(newAlert, alertFeed.firstChild);
                
                // Limit number of alerts
                const alerts = alertFeed.querySelectorAll('.alert-item');
                if (alerts.length > 10) {
                    alerts[alerts.length - 1].remove();
                }
            }
        }
    }, 30000); // Check every 30 seconds
}

// ===== TOOLS SECTION =====
function initializeToolsSection() {
    // Initialize tool cards
    const toolCards = document.querySelectorAll('.tool-card');
    toolCards.forEach(card => {
        card.addEventListener('click', () => {
            const toolName = card.querySelector('h3').textContent.toLowerCase();
            openTool(toolName);
        });
    });
    
    // Initialize simulator
    const scenarioSelect = document.getElementById('scenarioSelect');
    if (scenarioSelect) {
        scenarioSelect.addEventListener('change', (e) => changeScenario(e.target.value));
    }
    
    // Initialize difficulty buttons
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            difficultyButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Initialize timer
    const timerButtons = document.querySelectorAll('.timer-btn');
    timerButtons.forEach(btn => {
        if (btn.classList.contains('start')) {
            btn.addEventListener('click', startTimer);
        } else if (btn.classList.contains('pause')) {
            btn.addEventListener('click', pauseTimer);
        } else if (btn.classList.contains('reset')) {
            btn.addEventListener('click', resetTimer);
        } else if (btn.classList.contains('log')) {
            btn.addEventListener('click', logResourceUse);
        }
    });
    
    // Initialize additional tools
    const miniTools = document.querySelectorAll('.mini-tool');
    miniTools.forEach(tool => {
        tool.addEventListener('click', () => {
            const toolName = tool.querySelector('span').textContent;
            showNotification(`Opening ${toolName}...`, 'info');
        });
    });
}

function openTool(toolName) {
    const toolData = {
        checklist: {
            title: "✅ EMERGENCY CHECKLIST",
            content: `
                <h4>ESSENTIAL EMERGENCY SUPPLIES</h4>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
                    <div>
                        <h5>Water & Food</h5>
                        <ul>
                            <li>Water (1 gal/person/day)</li>
                            <li>Non-perishable food</li>
                            <li>Manual can opener</li>
                            <li>High-energy snacks</li>
                        </ul>
                    </div>
                    <div>
                        <h5>Safety & Shelter</h5>
                        <ul>
                            <li>First aid kit</li>
                            <li>Emergency blankets</li>
                            <li>Dust masks</li>
                            <li>Plastic sheeting</li>
                        </ul>
                    </div>
                </div>
                
                <button onclick="printChecklist()" style="width: 100%; padding: 12px; background: var(--primary-gradient); border: none; border-radius: 10px; color: white; font-weight: bold; cursor: pointer; margin-top: 20px;">
                    <i class="fas fa-print"></i> Print Checklist
                </button>
            `
        },
        siren: {
            title: "🚨 EMERGENCY SIREN TEST",
            content: `
                <h4>EMERGENCY ALERT SOUNDS</h4>
                <p style="margin: 15px 0;">Test different emergency alert sounds:</p>
                
                <div style="display: flex; flex-direction: column; gap: 10px; margin: 20px 0;">
                    <button onclick="playSiren('steady')" style="padding: 12px; background: rgba(255, 46, 46, 0.1); border: 1px solid var(--primary); border-radius: 8px; color: white; cursor: pointer; text-align: left;">
                        <i class="fas fa-play"></i> Steady Tone - Natural Disaster Warning
                    </button>
                    <button onclick="playSiren('wail')" style="padding: 12px; background: rgba(255, 46, 46, 0.1); border: 1px solid var(--primary); border-radius: 8px; color: white; cursor: pointer; text-align: left;">
                        <i class="fas fa-play"></i> Wail Tone - Attack Warning
                    </button>
                    <button onclick="playSiren('hilo')" style="padding: 12px; background: rgba(255, 46, 46, 0.1); border: 1px solid var(--primary); border-radius: 8px; color: white; cursor: pointer; text-align: left;">
                        <i class="fas fa-play"></i> Hi-Lo Tone - Civil Emergency
                    </button>
                </div>
                
                <p style="color: var(--primary); font-size: 14px; margin-top: 20px;">
                    <i class="fas fa-info-circle"></i> These sounds indicate different types of emergencies. Learn and recognize them.
                </p>
            `
        },
        compass: {
            title: "🧭 NAVIGATION GUIDE",
            content: `
                <h4>SURVIVAL NAVIGATION WITHOUT TOOLS</h4>
                
                <div style="margin: 20px 0;">
                    <h5>Using the Sun:</h5>
                    <p>Sun rises EAST, sets WEST (in Northern Hemisphere). At noon, sun is due SOUTH.</p>
                    
                    <h5>Using a Watch:</h5>
                    <p>Point hour hand at sun. South is halfway between hour hand and 12 (in Northern Hemisphere).</p>
                    
                    <h5>Using Stars:</h5>
                    <p>Find North Star (Polaris) - last star in Little Dipper's handle.</p>
                    
                    <h5>Natural Signs:</h5>
                    <p>Moss grows on North side of trees (in Northern Hemisphere). Tree rings are wider on South side.</p>
                </div>
                
                <div style="padding: 15px; background: rgba(30, 144, 255, 0.1); border-radius: 10px; border-left: 3px solid var(--secondary);">
                    <p style="color: var(--secondary); font-weight: bold;">💡 TIP:</p>
                    <p>Practice these methods before you need them. Always carry a physical compass as backup.</p>
                </div>
            `
        },
        calculator: {
            title: "🧮 EMERGENCY CALCULATOR",
            content: `
                <h4>RESOURCE CALCULATOR</h4>
                
                <div style="margin: 20px 0;">
                    <label style="display: block; margin-bottom: 10px;">
                        Number of people: 
                        <input type="number" id="peopleCount" value="4" min="1" max="20" style="width: 60px; padding: 5px; background: rgba(255,255,255,0.1); border: 1px solid var(--glass-border); border-radius: 5px; color: white; margin-left: 10px;">
                    </label>
                    
                    <label style="display: block; margin-bottom: 10px;">
                        Days to prepare for: 
                        <input type="number" id="daysCount" value="3" min="1" max="30" style="width: 60px; padding: 5px; background: rgba(255,255,255,0.1); border: 1px solid var(--glass-border); border-radius: 5px; color: white; margin-left: 10px;">
                    </label>
                    
                    <button onclick="calculateResources()" style="padding: 10px 20px; background: var(--primary-gradient); border: none; border-radius: 8px; color: white; font-weight: bold; cursor: pointer; margin-top: 10px;">
                        Calculate Needs
                    </button>
                </div>
                
                <div id="calculationResults" style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; display: none;">
                    <!-- Results will be inserted here -->
                </div>
            `
        }
    };
    
    const tool = toolData[toolName];
    if (!tool) return;
    
    showModal(tool.title, tool.content);
}

function playSiren(type) {
    const audio = document.getElementById('emergencyAudio');
    if (audio) {
        audio.currentTime = 0;
        audio.play().catch(e => console.log('Audio play failed:', e));
    }
    
    const descriptions = {
        steady: "Natural disaster warning - seek information immediately",
        wail: "Attack warning - seek shelter immediately",
        hilo: "Civil emergency - follow official instructions"
    };
    
    showNotification(`Playing ${type} siren: ${descriptions[type]}`, 'info');
}

function calculateResources() {
    const people = parseInt(document.getElementById('peopleCount').value) || 4;
    const days = parseInt(document.getElementById('daysCount').value) || 3;
    
    const water = people * days * 1; // gallons
    const food = people * days * 2000; // calories
    const firstAid = Math.ceil(people / 4); // kits
    const batteries = people * days * 2; // AA batteries
    
    const results = document.getElementById('calculationResults');
    results.innerHTML = `
        <h5>Resources Needed for ${people} people for ${days} days:</h5>
        <ul>
            <li>💧 Water: ${water} gallons (${water * 3.78} liters)</li>
            <li>🍞 Food: ${food.toLocaleString()} calories</li>
            <li>💊 First Aid Kits: ${firstAid}</li>
            <li>🔋 AA Batteries: ${batteries}</li>
            <li>📱 Power Banks: ${Math.ceil(people / 2)}</li>
            <li>🕯️ Candles: ${people * 2}</li>
        </ul>
        <p style="color: var(--primary); font-size: 14px; margin-top: 10px;">
            <i class="fas fa-lightbulb"></i> Add 20% extra for safety margin
        </p>
    `;
    results.style.display = 'block';
}

function printChecklist() {
    showNotification('Printing checklist...', 'info');
    // In a real app, you would generate and print a PDF
    window.print();
}

// ===== EMERGENCY SIMULATOR =====
let currentScenario = 'earthquake';
let simTime = 0;
let simScore = 0;
let simLives = 3;
let simProgress = 0;
let simTimer = null;

function changeScenario(scenario) {
    currentScenario = scenario;
    const display = document.getElementById('simulatorDisplay');
    
    const scenarios = {
        earthquake: {
            title: "🌋 EARTHQUAKE RESPONSE SIMULATION",
            description: "A 7.2 magnitude earthquake has struck your area. The ground is shaking violently. What do you do?",
            decisions: [
                { text: "Drop, Cover, and Hold On", correct: true, feedback: "✅ CORRECT! This is the safest immediate action during an earthquake." },
                { text: "Run outside immediately", correct: false, feedback: "❌ DANGEROUS! Running during shaking can lead to falls and injuries from falling debris." },
                { text: "Call emergency services", correct: false, feedback: "❌ NOT YET! Wait until shaking stops. Lines may be overloaded." },
                { text: "Grab your emergency kit", correct: false, feedback: "⚠️ SAFER TO WAIT! Get to safety first, then get your kit when shaking stops." }
            ]
        },
        flood: {
            title: "🌊 FLASH FLOOD EMERGENCY",
            description: "Heavy rainfall has caused flash flooding in your area. Water is rising rapidly. What do you do?",
            decisions: [
                { text: "Move to higher ground immediately", correct: true, feedback: "✅ CORRECT! Getting to high ground is the top priority in flooding." },
                { text: "Try to drive through the water", correct: false, feedback: "❌ EXTREMELY DANGEROUS! Just 12 inches of water can float a car." },
                { text: "Stay and protect property", correct: false, feedback: "❌ UNSAFE! Your life is more important than property." },
                { text: "Wait to see if it gets worse", correct: false, feedback: "⚠️ DON'T WAIT! Flash floods develop rapidly - act immediately." }
            ]
        },
        fire: {
            title: "🔥 WILDFIRE EVACUATION",
            description: "A wildfire is approaching your neighborhood. Smoke is visible and ash is falling. What do you do?",
            decisions: [
                { text: "Evacuate immediately following official routes", correct: true, feedback: "✅ CORRECT! Early evacuation saves lives." },
                { text: "Stay and defend your home with water", correct: false, feedback: "❌ EXTREMELY DANGEROUS! Only trained professionals should attempt this." },
                { text: "Wait for mandatory evacuation order", correct: false, feedback: "⚠️ DON'T WAIT! Evacuate when advised, not when ordered." },
                { text: "Drive toward the fire to get around it", correct: false, feedback: "❌ NEVER DO THIS! Fires can change direction rapidly." }
            ]
        },
        storm: {
            title: "⛈️ SEVERE STORM SURVIVAL",
            description: "A severe thunderstorm with tornado potential is approaching. Winds are intensifying. What do you do?",
            decisions: [
                { text: "Go to basement or interior room", correct: true, feedback: "✅ CORRECT! Get to the lowest level, away from windows." },
                { text: "Go outside to watch the storm", correct: false, feedback: "❌ EXTREMELY DANGEROUS! Flying debris can be deadly." },
                { text: "Open windows to equalize pressure", correct: false, feedback: "❌ MYTH! This doesn't help and lets in rain and debris." },
                { text: "Get in your car to drive away", correct: false, feedback: "⚠️ UNSAFE! Vehicles are vulnerable to high winds and flooding." }
            ]
        }
    };
    
    const scenarioData = scenarios[scenario];
    if (!scenarioData) return;
    
    display.innerHTML = `
        <div class="simulator-header">
            <h4>${scenarioData.title}</h4>
            <div class="simulator-stats">
                <span>Time: <strong id="simTime">00:00</strong></span>
                <span>Score: <strong id="simScore">0</strong></span>
                <span>Lives: <strong id="simLives">3</strong></span>
            </div>
        </div>
        <div class="simulator-content">
            <div class="scenario-description">
                <p><strong>Scenario:</strong> ${scenarioData.description}</p>
            </div>
            <div class="decision-points">
                <h5>Decision Points:</h5>
                <div class="decisions">
                    ${scenarioData.decisions.map((decision, index) => `
                        <button class="decision-btn" onclick="makeDecision(${index}, ${decision.correct})">
                            ${String.fromCharCode(65 + index)}. ${decision.text}
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="feedback-area" id="simFeedback">
                <p>Select an option to begin the simulation...</p>
            </div>
        </div>
        <div class="simulator-progress">
            <div class="progress-label">Simulation Progress:</div>
            <div class="progress-bar-sim">
                <div class="progress-fill-sim" id="simProgressFill" style="width: 0%"></div>
            </div>
            <div class="progress-percent" id="simProgressPercent">0%</div>
        </div>
    `;
    
    // Reset simulation state
    resetSimulation();
}

function startSimulation() {
    if (simTimer) return;
    
    simTime = 0;
    simScore = 0;
    simLives = 3;
    simProgress = 0;
    
    updateSimulationStats();
    
    simTimer = setInterval(() => {
        simTime++;
        updateSimulationStats();
        
        // Update progress based on time
        if (simTime % 5 === 0 && simProgress < 100) {
            simProgress += 10;
            updateProgress();
        }
        
        // End simulation after 60 seconds
        if (simTime >= 60) {
            endSimulation();
        }
    }, 1000);
    
    document.querySelector('.simulator-btn.start').disabled = true;
    document.querySelector('.simulator-btn.pause').disabled = false;
    
    showNotification('Simulation started! Make decisions quickly.', 'info');
}

function pauseSimulation() {
    if (!simTimer) return;
    
    clearInterval(simTimer);
    simTimer = null;
    
    document.querySelector('.simulator-btn.start').disabled = false;
    document.querySelector('.simulator-btn.pause').disabled = true;
    
    showNotification('Simulation paused', 'warning');
}

function resetSimulation() {
    if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
    }
    
    simTime = 0;
    simScore = 0;
    simLives = 3;
    simProgress = 0;
    
    updateSimulationStats();
    updateProgress();
    
    document.querySelector('.simulator-btn.start').disabled = false;
    document.querySelector('.simulator-btn.pause').disabled = true;
    
    const feedback = document.getElementById('simFeedback');
    if (feedback) {
        feedback.innerHTML = '<p>Select an option to begin the simulation...</p>';
    }
    
    showNotification('Simulation reset', 'info');
}

function makeDecision(choiceIndex, isCorrect) {
    if (!simTimer) {
        showNotification('Start the simulation first!', 'warning');
        return;
    }
    
    const feedback = document.getElementById('simFeedback');
    const decisions = document.querySelectorAll('.decision-btn');
    
    // Disable all decision buttons temporarily
    decisions.forEach(btn => btn.disabled = true);
    
    // Highlight chosen button
    decisions[choiceIndex].style.background = isCorrect ? 
        'rgba(0, 255, 136, 0.2)' : 'rgba(255, 71, 87, 0.2)';
    decisions[choiceIndex].style.borderColor = isCorrect ? 
        'var(--alert-safe)' : 'var(--alert-critical)';
    
    // Update score and lives
    if (isCorrect) {
        simScore += 100;
        if (feedback) {
            feedback.innerHTML = `<p style="color: var(--alert-safe);">✅ CORRECT! +100 points</p>`;
        }
    } else {
        simLives--;
        if (feedback) {
            feedback.innerHTML = `<p style="color: var(--alert-critical);">❌ INCORRECT! -1 life</p>`;
        }
        
        // Check for game over
        if (simLives <= 0) {
            endSimulation();
            return;
        }
    }
    
    updateSimulationStats();
    
    // Re-enable buttons after delay
    setTimeout(() => {
        decisions.forEach(btn => {
            btn.disabled = false;
            btn.style.background = '';
            btn.style.borderColor = '';
        });
        
        // Move to next decision (simulate)
        if (feedback) {
            feedback.innerHTML = '<p>Good! Next decision coming up...</p>';
        }
    }, 2000);
}

function updateSimulationStats() {
    const timeElement = document.getElementById('simTime');
    const scoreElement = document.getElementById('simScore');
    const livesElement = document.getElementById('simLives');
    
    if (timeElement) {
        const minutes = Math.floor(simTime / 60);
        const seconds = simTime % 60;
        timeElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    if (scoreElement) scoreElement.textContent = simScore;
    if (livesElement) livesElement.textContent = simLives;
}

function updateProgress() {
    const progressFill = document.getElementById('simProgressFill');
    const progressPercent = document.getElementById('simProgressPercent');
    
    if (progressFill) progressFill.style.width = `${simProgress}%`;
    if (progressPercent) progressPercent.textContent = `${simProgress}%`;
}

function endSimulation() {
    if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
    }
    
    document.querySelector('.simulator-btn.start').disabled = false;
    document.querySelector('.simulator-btn.pause').disabled = true;
    
    const feedback = document.getElementById('simFeedback');
    if (feedback) {
        feedback.innerHTML = `
            <div style="text-align: center;">
                <h4 style="color: var(--primary);">🏁 SIMULATION COMPLETE!</h4>
                <p>Final Score: <strong>${simScore}</strong></p>
                <p>Lives Remaining: <strong>${simLives}</strong></p>
                <p>Time: <strong>${simTime} seconds</strong></p>
                <p style="margin-top: 10px; font-size: 14px; color: rgba(255,255,255,0.7);">
                    ${simScore >= 300 ? 'Excellent performance! You\'re well prepared.' : 
                      simScore >= 200 ? 'Good job! Review the scenarios to improve.' :
                      'Keep practicing! Your safety depends on good decisions.'}
                </p>
            </div>
        `;
    }
    
    // Disable all decision buttons
    const decisions = document.querySelectorAll('.decision-btn');
    decisions.forEach(btn => btn.disabled = true);
    
    showNotification(`Simulation complete! Score: ${simScore}`, 'success');
}

function saveSimulationProgress() {
    showNotification('Simulation progress saved to your profile', 'success');
}

// ===== SURVIVAL TIMER =====
let timerInterval = null;
let timerSeconds = 0;
let waterLevel = 72;
let foodLevel = 65;
let batteryLevel = 40;

function startTimer() {
    if (timerInterval) return;
    
    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
        
        // Simulate resource consumption
        if (timerSeconds % 10 === 0) { // Every 10 seconds = 1 hour in simulation
            waterLevel = Math.max(0, waterLevel - 2);
            foodLevel = Math.max(0, foodLevel - 1.5);
            batteryLevel = Math.max(0, batteryLevel - 0.5);
            
            updateResourceLevels();
            updateTimerTips();
        }
        
        // Check for critical levels
        if (waterLevel <= 20 || foodLevel <= 20 || batteryLevel <= 10) {
            showCriticalWarning();
        }
    }, 1000); // 1 second = 6 minutes in simulation
    
    document.querySelector('.timer-btn.start').disabled = true;
    document.querySelector('.timer-btn.pause').disabled = false;
    
    showNotification('Survival timer started. Resources are now being consumed.', 'info');
}

function pauseTimer() {
    if (!timerInterval) return;
    
    clearInterval(timerInterval);
    timerInterval = null;
    
    document.querySelector('.timer-btn.start').disabled = false;
    document.querySelector('.timer-btn.pause').disabled = true;
    
    showNotification('Timer paused. Resource consumption stopped.', 'warning');
}

function resetTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    timerSeconds = 0;
    waterLevel = 72;
    foodLevel = 65;
    batteryLevel = 40;
    
    updateTimerDisplay();
    updateResourceLevels();
    
    document.querySelector('.timer-btn.start').disabled = false;
    document.querySelector('.timer-btn.pause').disabled = true;
    
    const tips = document.getElementById('timerTips');
    if (tips) {
        tips.innerHTML = `
            <p><i class="fas fa-info-circle"></i> Use this timer to track emergency duration and resource consumption. Start when emergency begins.</p>
            <div class="timeline-markers">
                <div class="marker" data-time="1">
                    <div class="marker-dot"></div>
                    <span>1 Hour: Check water</span>
                </div>
                <div class="marker" data-time="6">
                    <div class="marker-dot"></div>
                    <span>6 Hours: Signal for help</span>
                </div>
                <div class="marker" data-time="24">
                    <div class="marker-dot"></div>
                    <span>24 Hours: Ration food</span>
                </div>
            </div>
        `;
    }
    
    showNotification('Timer and resources reset', 'info');
}

function updateTimerDisplay() {
    const display = document.getElementById('timerDisplay');
    if (!display) return;
    
    const hours = Math.floor(timerSeconds / 600); // 600 seconds = 10 hours in simulation
    const minutes = Math.floor((timerSeconds % 600) / 10);
    const seconds = timerSeconds % 10;
    
    display.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Change color based on time
    if (hours >= 24) {
        display.style.color = 'var(--alert-critical)';
        display.style.animation = 'pulse 1s infinite';
    } else if (hours >= 6) {
        display.style.color = 'var(--alert-warning)';
        display.style.animation = '';
    } else if (hours >= 1) {
        display.style.color = 'var(--alert-watch)';
        display.style.animation = '';
    } else {
        display.style.color = 'var(--primary)';
        display.style.animation = '';
    }
}

function updateResourceLevels() {
    const waterStat = document.getElementById('waterStat');
    const foodStat = document.getElementById('foodStat');
    const batteryStat = document.getElementById('batteryStat');
    
    const waterFill = document.querySelector('.stat-fill.water');
    const foodFill = document.querySelector('.stat-fill.food');
    const batteryFill = document.querySelector('.stat-fill.battery');
    
    if (waterStat) waterStat.textContent = `${Math.round(waterLevel)}%`;
    if (foodStat) foodStat.textContent = `${Math.round(foodLevel)}%`;
    if (batteryStat) batteryStat.textContent = `${Math.round(batteryLevel)}%`;
    
    if (waterFill) waterFill.style.width = `${waterLevel}%`;
    if (foodFill) foodFill.style.width = `${foodLevel}%`;
    if (batteryFill) batteryFill.style.width = `${batteryLevel}%`;
    
    // Update colors based on levels
    if (waterFill) waterFill.style.background = waterLevel <= 20 ? 
        'linear-gradient(90deg, var(--alert-critical), #ff0000)' : 
        'linear-gradient(90deg, #1e90ff, #00bfff)';
    
    if (foodFill) foodFill.style.background = foodLevel <= 20 ? 
        'linear-gradient(90deg, var(--alert-critical), #ff0000)' : 
        'linear-gradient(90deg, #ffa502, #ff7b00)';
    
    if (batteryFill) batteryFill.style.background = batteryLevel <= 10 ? 
        'linear-gradient(90deg, var(--alert-critical), #ff0000)' : 
        'linear-gradient(90deg, #00ff88, #00cc66)';
}

function updateTimerTips() {
    const hours = Math.floor(timerSeconds / 600);
    
    const tips = document.getElementById('timerTips');
    if (!tips) return;
    
    let tipHtml = '';
    
    if (hours === 1) {
        tipHtml = '<p style="color: var(--alert-watch); animation: pulse 1s 3;">⚠️ 1 HOUR MARK: Check water supply. Begin rationing if needed.</p>';
    } else if (hours === 6) {
        tipHtml = '<p style="color: var(--alert-warning); animation: pulse 1s 3;">⚠️ 6 HOUR MARK: Assess shelter security. Consider moving if unsafe.</p>';
    } else if (hours === 24) {
        tipHtml = '<p style="color: var(--alert-critical); animation: pulse 0.5s infinite;">🚨 24 HOUR MARK: Signal for help using all available methods!</p>';
    } else if (waterLevel <= 20) {
        tipHtml = '<p style="color: var(--alert-critical);">🚨 CRITICAL: Water supply low! Begin severe rationing.</p>';
    } else if (foodLevel <= 20) {
        tipHtml = '<p style="color: var(--alert-critical);">🚨 CRITICAL: Food supply low! Reduce consumption.</p>';
    } else if (batteryLevel <= 10) {
        tipHtml = '<p style="color: var(--alert-critical);">🚨 CRITICAL: Battery power critical! Use only for emergencies.</p>';
    }
    
    if (tipHtml) {
        tips.innerHTML = tipHtml;
    }
}

function showCriticalWarning() {
    if (waterLevel <= 20 || foodLevel <= 20 || batteryLevel <= 10) {
        const audio = document.getElementById('emergencyAudio');
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        }
        
        showNotification('🚨 CRITICAL: Resource levels dangerously low!', 'critical');
    }
}

function logResourceUse() {
    const resource = prompt('Which resource did you use? (water, food, battery, other)', 'water');
    const amount = prompt('How much did you use? (percentage or amount)', '5');
    
    if (resource && amount) {
        switch(resource.toLowerCase()) {
            case 'water':
                waterLevel = Math.max(0, waterLevel - parseFloat(amount));
                break;
            case 'food':
                foodLevel = Math.max(0, foodLevel - parseFloat(amount));
                break;
            case 'battery':
                batteryLevel = Math.max(0, batteryLevel - parseFloat(amount));
                break;
        }
        
        updateResourceLevels();
        showNotification(`Logged: Used ${amount}% ${resource}`, 'info');
    }
}

// ===== GUIDES SECTION =====
function initializeGuidesSection() {
    // Initialize category filters
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            filterGuides(category);
        });
    });
    
    // Initialize accordion
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => toggleAccordion(header));
    });
    
    // Initialize resource downloads
    const resourceCards = document.querySelectorAll('.resource-card');
    resourceCards.forEach(card => {
        card.addEventListener('click', () => {
            const resource = card.querySelector('h4').textContent;
            downloadResource(resource);
        });
    });
    
    // Initialize training videos
    const videoCards = document.querySelectorAll('.video-card');
    videoCards.forEach(card => {
        card.addEventListener('click', () => {
            const videoTitle = card.querySelector('h4').textContent;
            playTrainingVideo(videoTitle);
        });
    });
}

function filterGuides(category) {
    // Update active category
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.classList.remove('active');
        if (card.dataset.category === category) {
            card.classList.add('active');
        }
    });
    
    // Filter guides (in a real app, this would fetch from server)
    const guides = getGuidesByCategory(category);
    const accordion = document.getElementById('guidesAccordion');
    
    if (accordion) {
        accordion.innerHTML = guides.map((guide, index) => `
            <div class="accordion-item">
                <button class="accordion-header">
                    <span>${guide.title}</span>
                    <span class="accordion-icon">+</span>
                </button>
                <div class="accordion-content">
                    ${guide.content}
                </div>
            </div>
        `).join('');
        
        // Re-initialize accordion events
        const newHeaders = accordion.querySelectorAll('.accordion-header');
        newHeaders.forEach(header => {
            header.addEventListener('click', () => toggleAccordion(header));
        });
    }
}

function getGuidesByCategory(category) {
    const guides = {
        basic: [
            {
                title: "Essential Survival Kit Contents",
                content: `
                    <h4>BASIC SURVIVAL KIT ESSENTIALS</h4>
                    <p>A well-prepared survival kit can mean the difference between life and death in an emergency.</p>
                    
                    <h5>Water & Hydration:</h5>
                    <ul>
                        <li>1 gallon per person per day (3-day minimum)</li>
                        <li>Water purification tablets</li>
                        <li>Portable water filter</li>
                        <li>Collapsible water containers</li>
                    </ul>
                    
                    <h5>Food & Nutrition:</h5>
                    <ul>
                        <li>Non-perishable food (3-day supply)</li>
                        <li>High-energy snacks (protein bars, nuts)</li>
                        <li>Manual can opener</li>
                        <li>Camping stove with fuel</li>
                    </ul>
                    
                    <h5>Shelter & Warmth:</h5>
                    <ul>
                        <li>Emergency blankets (space blankets)</li>
                        <li>Tent or tarp</li>
                        <li>Sleeping bags</li>
                        <li>Warm clothing</li>
                    </ul>
                `
            },
            {
                title: "Emergency Communication Methods",
                content: `
                    <h4>COMMUNICATION WHEN SYSTEMS FAIL</h4>
                    <p>When normal communication methods fail, these alternatives can save lives.</p>
                    
                    <h5>Battery-Powered Options:</h5>
                    <ul>
                        <li>NOAA Weather Radio with hand crank</li>
                        <li>Two-way radios (GMRS/FRS)</li>
                        <li>Satellite messenger/phone</li>
                        <li>AM/FM radio with batteries</li>
                    </ul>
                    
                    <h5>Low-Tech Methods:</h5>
                    <ul>
                        <li>Signal mirror (can be seen for miles)</li>
                        <li>Whistle (3 blasts = emergency)</li>
                        <li>Signal fires (3 fires in triangle)</li>
                        <li>Ground-to-air signals</li>
                    </ul>
                    
                    <h5>Preparation:</h5>
                    <ul>
                        <li>Pre-written contact cards</li>
                        <li>Out-of-area contact person</li>
                        <li>Meeting place maps</li>
                        <li>Emergency codes/words</li>
                    </ul>
                `
            }
        ],
        medical: [
            {
                title: "Basic First Aid Procedures",
                content: `
                    <h4>FIRST AID FUNDAMENTALS</h4>
                    <p>Knowing basic first aid can stabilize injured persons until professional help arrives.</p>
                    
                    <h5>CPR (Cardiopulmonary Resuscitation):</h5>
                    <ol>
                        <li>Check for responsiveness</li>
                        <li>Call for help (or send someone)</li>
                        <li>Open airway, check breathing</li>
                        <li>30 chest compressions (2 inches deep)</li>
                        <li>2 rescue breaths</li>
                        <li>Continue until help arrives</li>
                    </ol>
                    
                    <h5>Severe Bleeding:</h5>
                    <ol>
                        <li>Apply direct pressure with clean cloth</li>
                        <li>Elevate injured area if possible</li>
                        <li>Apply pressure bandage</li>
                        <li>Use tourniquet ONLY as last resort</li>
                    </ol>
                    
                    <h5>Essential First Aid Kit Items:</h5>
                    <ul>
                        <li>Various bandages and gauze</li>
                        <li>Medical tape and scissors</li>
                        <li>Antiseptic wipes and ointment</li>
                        <li>Pain relievers (ibuprofen, acetaminophen)</li>
                        <li>Prescription medications (7-day supply)</li>
                    </ul>
                `
            }
        ]
    };
    
    return guides[category] || guides.basic;
}

function toggleAccordion(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.accordion-icon');
    
    // Close all other accordions first
    document.querySelectorAll('.accordion-content').forEach(item => {
        if (item !== content && item.classList.contains('active')) {
            item.classList.remove('active');
            item.previousElementSibling.querySelector('.accordion-icon').textContent = '+';
        }
    });
    
    if (content.classList.contains('active')) {
        content.classList.remove('active');
        icon.textContent = '+';
    } else {
        content.classList.add('active');
        icon.textContent = '−';
    }
}

function downloadResource(resourceName) {
    // Simulate download
    showNotification(`Downloading ${resourceName}...`, 'info');
    
    // In a real app, this would trigger an actual download
    setTimeout(() => {
        showNotification(`${resourceName} downloaded successfully!`, 'success');
    }, 1500);
}

function playTrainingVideo(videoTitle) {
    showModal(`Training Video: ${videoTitle}`, `
        <div style="text-align: center;">
            <div style="width: 100%; height: 300px; background: rgba(0,0,0,0.3); border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                <i class="fas fa-play-circle" style="font-size: 80px; color: var(--primary); opacity: 0.8;"></i>
            </div>
            <h4>${videoTitle}</h4>
            <p style="color: rgba(255,255,255,0.7); margin: 15px 0;">This training video would play here. In the actual application, this would be a real video player with emergency training content.</p>
            <p style="font-size: 14px; color: var(--primary);">
                <i class="fas fa-info-circle"></i> Always practice emergency procedures regularly to maintain readiness.
            </p>
        </div>
    `);
}

// ===== CONTACT SECTION =====
function initializeContactSection() {
    // Initialize contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', submitContactForm);
    }
    
    // Initialize emergency contact buttons
    const emergencyItems = document.querySelectorAll('.emergency-item');
    emergencyItems.forEach(item => {
        item.addEventListener('click', () => {
            const number = item.querySelector('p').textContent;
            dialNumber(number);
        });
    });
    
    // Initialize FAQ accordion
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => toggleFAQ(question));
    });
}

function startLiveChat() {
    showModal('Live Support Chat', `
        <div style="text-align: center; padding: 20px;">
            <div style="font-size: 60px; color: var(--primary); margin-bottom: 20px;">
                <i class="fas fa-comments"></i>
            </div>
            <h4>LIVE SUPPORT CHAT</h4>
            <p style="color: rgba(255,255,255,0.7); margin: 15px 0;">
                Connecting you with an emergency support specialist...
            </p>
            <div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; margin: 20px 0;">
                <p style="color: var(--primary); font-weight: bold;">Estimated wait time: < 1 minute</p>
            </div>
            <button onclick="closeModal()" style="padding: 12px 30px; background: var(--primary-gradient); border: none; border-radius: 10px; color: white; font-weight: bold; cursor: pointer;">
                Cancel Connection
            </button>
        </div>
    `);
    
    // Simulate connection
    setTimeout(() => {
        showNotification('Connected to live support! A specialist will assist you shortly.', 'success');
    }, 2000);
}

function callEmergencyHotline() {
    const number = '09774263218';
    if (confirm(`🚨 CALL EMERGENCY HOTLINE?\n\n${number}\n\nThis is a simulation. In a real emergency, this would dial the number.`)) {
        showNotification(`Calling emergency hotline: ${number}`, 'warning');
        // In a real app, this would use tel: protocol
    }
}

function requestMedicalConsult() {
    showModal('Medical Consultation Request', `
        <h4>VIRTUAL MEDICAL CONSULTATION</h4>
        <p>Fill out this form to request a virtual consultation with a medical professional.</p>
        
        <div style="margin: 20px 0;">
            <label style="display: block; margin-bottom: 10px;">
                Symptoms or concerns:
                <textarea style="width: 100%; padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); border-radius: 8px; color: white; margin-top: 5px; min-height: 100px;"></textarea>
            </label>
            
            <label style="display: block; margin-bottom: 10px;">
                Urgency level:
                <select style="width: 100%; padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); border-radius: 8px; color: white; margin-top: 5px;">
                    <option>Non-urgent</option>
                    <option>Urgent (within 2 hours)</option>
                    <option>Emergency (immediate)</option>
                </select>
            </label>
        </div>
        
        <button onclick="submitMedicalRequest()" style="width: 100%; padding: 12px; background: var(--primary-gradient); border: none; border-radius: 10px; color: white; font-weight: bold; cursor: pointer;">
            Submit Request
        </button>
    `);
}

function submitMedicalRequest() {
    showNotification('Medical consultation request submitted. A professional will contact you shortly.', 'success');
    closeModal();
}

function findLocalVolunteers() {
    showNotification('Searching for local emergency volunteers in your area...', 'info');
    // In a real app, this would use geolocation
}

function composeEmail() {
    const email = 'joshuared1234567@gmail.com';
    const subject = 'Emergency Safety Inquiry';
    const body = 'Dear Safer Tomorrows Team,\n\n[Please describe your emergency or safety concern here]\n\nThank you.';
    
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    showNotification(`Opening email client to: ${email}`, 'info');
    // In a real app, you would open the mailto link
    // window.location.href = mailtoLink;
}

function dialNumber(number) {
    if (confirm(`📞 DIAL EMERGENCY NUMBER?\n\n${number}\n\nThis is a simulation. In a real emergency, this would dial the number.`)) {
        showNotification(`Dialing: ${number}`, 'warning');
        // In a real app, this would use tel: protocol
    }
}

function saveEmergencyContacts() {
    showNotification('All emergency contacts saved to your device', 'success');
}

function printEmergencyCard() {
    showNotification('Printing emergency contact card...', 'info');
    // In a real app, this would generate and print a card
    window.print();
}

function toggleFAQ(button) {
    const faqItem = button.closest('.faq-item');
    const answer = button.nextElementSibling;
    const icon = button.querySelector('i');
    
    // Close other FAQs
    document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem && item.classList.contains('active')) {
            item.classList.remove('active');
            item.querySelector('.faq-answer').style.maxHeight = null;
            item.querySelector('.faq-question i').style.transform = 'rotate(0)';
        }
    });
    
    // Toggle current FAQ
    faqItem.classList.toggle('active');
    
    if (faqItem.classList.contains('active')) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
        icon.style.transform = 'rotate(180deg)';
    } else {
        answer.style.maxHeight = null;
        icon.style.transform = 'rotate(0)';
    }
}

function submitContactForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const name = form.querySelector('#contactName').value;
    const email = form.querySelector('#contactEmail').value;
    const message = form.querySelector('#contactMessage').value;
    
    // Basic validation
    if (!name || !email || !message) {
        showNotification('Please fill in all required fields', 'warning');
        return;
    }
    
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'warning');
        return;
    }
    
    // Show sending animation
    const submitBtn = form.querySelector('.submit-btn');
    const originalHTML = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SENDING...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        submitBtn.innerHTML = '<i class="fas fa-check"></i> MESSAGE SENT!';
        submitBtn.style.background = 'linear-gradient(135deg, var(--alert-safe), #00cc66)';
        
        setTimeout(() => {
            submitBtn.innerHTML = originalHTML;
            submitBtn.disabled = false;
            submitBtn.style.background = '';
            form.reset();
            
            showNotification('Emergency message sent successfully! We will respond within 24 hours.', 'success');
        }, 1500);
    }, 2000);
}

// ===== UTILITY FUNCTIONS =====
function showEmergencyQuickGuide() {
    const guideContent = `
        <h4>🚨 EMERGENCY QUICK GUIDE</h4>
        
        <h5>IMMEDIATE ACTIONS:</h5>
        <ol>
            <li>Stay Calm - Panic reduces survival chances</li>
            <li>Assess Situation - Identify immediate dangers</li>
            <li>Ensure Safety - Move to safe location if possible</li>
            <li>Check Injuries - Administer first aid if trained</li>
            <li>Call for Help - Use emergency numbers</li>
        </ol>
        
        <h5>ESSENTIAL NUMBERS:</h5>
        <ul>
            <li><strong>Emergency:</strong> 911</li>
            <li><strong>Poison Control:</strong> 1-800-222-1222</li>
            <li><strong>Non-Emergency Police:</strong> [Local number]</li>
        </ul>
        
        <h5>QUICK REMINDERS:</h5>
        <ul>
            <li>Have emergency kit accessible</li>
            <li>Know evacuation routes</li>
            <li>Establish meeting points</li>
            <li>Keep important documents ready</li>
        </ul>
        
        <p style="margin-top: 20px; color: var(--primary); font-weight: bold;">
            ⚠️ Practice emergency drills regularly with family!
        </p>
    `;
    
    showModal('Emergency Quick Guide', guideContent);
}

function toggleDarkMode() {
    const body = document.body;
    const isDark = body.getAttribute('data-theme') !== 'light';
    
    if (isDark) {
        body.setAttribute('data-theme', 'light');
        body.style.setProperty('--dark-1', '#f5f5f5');
        body.style.setProperty('--dark-2', '#ffffff');
        body.style.setProperty('--dark-3', '#f0f0f0');
        body.style.color = '#333333';
        showNotification('Light mode activated', 'info');
    } else {
        body.removeAttribute('data-theme');
        body.style.setProperty('--dark-1', '#050505');
        body.style.setProperty('--dark-2', '#1a1212');
        body.style.setProperty('--dark-3', '#241a1a');
        body.style.color = '#ffffff';
        showNotification('Dark mode activated', 'info');
    }
}

function showLocationStatus() {
    // Simulate location check
    showNotification('Checking location safety status...', 'info');
    
    setTimeout(() => {
        const statuses = [
            '✅ Your location is currently safe. No immediate threats detected.',
            '⚠️ Moderate risk detected in your area. Review emergency plans.',
            '🚨 High risk area! Check emergency alerts immediately.'
        ];
        
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        showModal('Location Safety Status', `
            <div style="text-align: center;">
                <div style="font-size: 60px; margin-bottom: 20px;">
                    ${randomStatus.includes('✅') ? '✅' : randomStatus.includes('⚠️') ? '⚠️' : '🚨'}
                </div>
                <h4>LOCATION SAFETY REPORT</h4>
                <p style="margin: 20px 0; font-size: 18px;">${randomStatus}</p>
                
                <div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; margin-top: 20px;">
                    <p style="color: var(--primary); font-weight: bold;">Recommendations:</p>
                    <ul style="text-align: left; margin-top: 10px;">
                        <li>Review emergency evacuation routes</li>
                        <li>Check emergency kit supplies</li>
                        <li>Update family contact information</li>
                        <li>Monitor local emergency alerts</li>
                    </ul>
                </div>
            </div>
        `);
    }, 1500);
}

function speakSafetyTips() {
    const tips = [
        "Drop, cover, and hold on during earthquakes.",
        "Have a 3-day supply of water and food.",
        "Know two ways out of every room.",
        "Practice your emergency plan regularly.",
        "Keep important documents in a waterproof container."
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    
    // Create speech synthesis
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(randomTip);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
        showNotification(`Speaking: ${randomTip}`, 'info');
    } else {
        showNotification('Text-to-speech not supported in this browser', 'warning');
    }
}

function showEmergencyBar() {
    const emergencyBar = document.getElementById('emergencyBar');
    if (emergencyBar && emergencyBarActive) {
        emergencyBar.style.display = 'block';
        setTimeout(() => {
            emergencyBar.style.opacity = '1';
            emergencyBar.style.transform = 'translateY(0)';
        }, 100);
    }
}

function closeEmergencyBar() {
    const emergencyBar = document.getElementById('emergencyBar');
    if (emergencyBar) {
        emergencyBar.style.opacity = '0';
        emergencyBar.style.transform = 'translateY(-100%)';
        setTimeout(() => {
            emergencyBar.style.display = 'none';
            emergencyBarActive = false;
        }, 300);
    }
}

function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();
    
    if (!query) {
        showNotification('Please enter a search term', 'warning');
        return;
    }
    
    // Simulate search
    showNotification(`Searching for: "${query}"`, 'info');
    
    // In a real app, this would search through content
    setTimeout(() => {
        showModal('Search Results', `
            <h4>SEARCH RESULTS FOR: "${query}"</h4>
            <p style="color: rgba(255,255,255,0.7); margin: 20px 0;">
                Found 3 relevant resources:
            </p>
            
            <div style="display: flex; flex-direction: column; gap: 15px;">
                <div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; border-left: 3px solid var(--primary);">
                    <h5>Emergency Preparedness Guide</h5>
                    <p style="font-size: 14px; color: rgba(255,255,255,0.7);">Complete guide to emergency planning and preparation.</p>
                </div>
                
                <div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; border-left: 3px solid var(--primary);">
                    <h5>First Aid Procedures</h5>
                    <p style="font-size: 14px; color: rgba(255,255,255,0.7);">Step-by-step instructions for common medical emergencies.</p>
                </div>
                
                <div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px; border-left: 3px solid var(--primary);">
                    <h5>Disaster Response Checklist</h5>
                    <p style="font-size: 14px; color: rgba(255,255,255,0.7);">Printable checklist for emergency response.</p>
                </div>
            </div>
            
            <button onclick="closeModal()" style="width: 100%; padding: 12px; background: var(--primary-gradient); border: none; border-radius: 10px; color: white; font-weight: bold; cursor: pointer; margin-top: 20px;">
                Close Results
            </button>
        `);
    }, 1000);
}

function showModal(title, content) {
    // Remove any existing modal
    const existingModal = document.querySelector('.modal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Close on Escape key
    const closeOnEscape = (e) => {
        if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', closeOnEscape);
    
    // Store reference to remove listener later
    modal._closeOnEscape = closeOnEscape;
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        // Remove escape key listener
        document.removeEventListener('keydown', modal._closeOnEscape);
        modal.remove();
    }
}

function showNotification(message, type = 'info') {
    // Remove any existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) existingNotification.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        info: 'ℹ️',
        success: '✅',
        warning: '⚠️',
        critical: '🚨'
    };
    
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icons[type] || 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Auto-remove after delay
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) notification.remove();
            }, 300);
        }
    }, 5000);
    
    // Add CSS if not present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--dark-2);
                border: 1px solid var(--glass-border);
                border-radius: 10px;
                padding: 15px 20px;
                min-width: 300px;
                max-width: 400px;
                transform: translateX(120%);
                transition: transform 0.3s ease;
                z-index: 10001;
                backdrop-filter: blur(10px);
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification.info {
                border-left: 4px solid var(--alert-info);
            }
            
            .notification.success {
                border-left: 4px solid var(--alert-safe);
            }
            
            .notification.warning {
                border-left: 4px solid var(--alert-warning);
            }
            
            .notification.critical {
                border-left: 4px solid var(--alert-critical);
                animation: pulse 1s infinite;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            
            .notification-icon {
                font-size: 20px;
            }
            
            .notification-message {
                flex: 1;
                color: white;
                font-size: 14px;
                line-height: 1.4;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: rgba(255,255,255,0.5);
                font-size: 24px;
                cursor: pointer;
                line-height: 1;
                padding: 0;
                width: 24px;
                height: 24px;
            }
            
            .notification-close:hover {
                color: white;
            }
        `;
        document.head.appendChild(style);
    }
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ===== INITIALIZATION HELPERS =====
function initializeSections() {
    // Set initial active section based on URL or default
    const hash = window.location.hash.substring(1);
    if (hash && document.getElementById(hash)) {
        showSection(hash);
    }
}

function initializeEventListeners() {
    // Escape key to go back to menu
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeSection = document.querySelector('.content-section.active');
            if (activeSection) {
                backToMenu();
            }
        }
    });
    
    // Back to top button
    window.addEventListener('scroll', () => {
        const backToTop = document.getElementById('backToTop');
        if (backToTop) {
            if (window.scrollY > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    });
}

function initializeStats() {
    // Update user count with animation
    startUserCounter();
    
    // Update alert count
    setInterval(() => {
        const alertsToday = document.getElementById('alertsToday');
        if (alertsToday) {
            const current = parseInt(alertsToday.textContent);
            const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
            const newValue = Math.max(0, current + change);
            alertsToday.textContent = newValue;
        }
    }, 30000); // Update every 30 seconds
}

function initializeQuiz() {
    // Initialize quiz functionality
    currentQuizQuestion = 0;
    quizScore = 0;
}

function checkQuizAnswer(selectedIndex, button) {
    const correctIndex = 1; // Drop, Cover, and Hold On is correct
    const options = button.parentElement.querySelectorAll('.quiz-option');
    
    // Disable all buttons
    options.forEach(opt => opt.disabled = true);
    
    // Show correct/incorrect
    options.forEach((opt, index) => {
        if (index === correctIndex) {
            opt.classList.add('correct');
        } else if (index === selectedIndex && index !== correctIndex) {
            opt.classList.add('incorrect');
        }
    });
    
    // Update score
    if (selectedIndex === correctIndex) {
        quizScore++;
    }
    
    // Show results after delay
    setTimeout(() => {
        const results = document.getElementById('quizResults');
        const scoreElement = document.getElementById('quizScore');
        
        if (results && scoreElement) {
            scoreElement.textContent = quizScore;
            results.style.display = 'block';
        }
    }, 1500);
}

function resetQuiz() {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(opt => {
        opt.classList.remove('correct', 'incorrect');
        opt.disabled = false;
    });
    
    const results = document.getElementById('quizResults');
    if (results) {
        results.style.display = 'none';
    }
    
    currentQuizQuestion = 0;
    quizScore = 0;
}

function startUserCounter() {
    const usersOnline = document.getElementById('usersOnline');
    if (!usersOnline) return;
    
    let count = 2847;
    
    setInterval(() => {
        // Simulate user count changes
        const change = Math.floor(Math.random() * 21) - 10; // -10 to +10
        count = Math.max(2800, count + change);
        usersOnline.textContent = count.toLocaleString();
    }, 5000);
}

function startThreatLevelMonitor() {
    setInterval(updateThreatLevel, 300000); // Update every 5 minutes
}

function initializeDrillCalendar() {
    const calendar = document.getElementById('drillCalendar');
    if (!calendar) return;
    
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    
    let calendarHTML = '';
    for (let i = 1; i <= daysInMonth; i++) {
        const isToday = i === today.getDate();
        const hasDrill = Math.random() > 0.8; // 20% chance of having a drill
        calendarHTML += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${hasDrill ? 'drill-scheduled' : ''}">
                ${i}
            </div>
        `;
    }
    
    calendar.innerHTML = calendarHTML;
}

function initializeAlertArchive() {
    // This would normally load from an API
    const archiveList = document.getElementById('archiveList');
    if (!archiveList) return;
    
    const archiveItems = [
        { type: 'warning', title: 'High Wind Advisory', date: '2 days ago', location: 'Regional' },
        { type: 'info', title: 'Emergency System Test', date: '3 days ago', location: 'System' },
        { type: 'critical', title: 'Severe Storm Warning', date: '1 week ago', location: 'Your Area' }
    ];
    
    archiveList.innerHTML = archiveItems.map(item => `
        <div class="archive-item ${item.type}">
            <h4>${item.title}</h4>
            <p>Issued ${item.date} for ${item.location}</p>
            <div class="archive-meta">
                <span><i class="fas fa-clock"></i> ${item.date}</span>
                <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
            </div>
        </div>
    `).join('');
}

function initializeGuides() {
    // Set default category
    filterGuides('basic');
}

function initializeFamilyMembers() {
    // Add default family members
    const defaultMembers = [
        { name: 'Primary Contact', avatar: '👤' },
        { name: 'Emergency Contact', avatar: '📞' }
    ];
    
    const memberList = document.getElementById('memberList');
    if (memberList) {
        defaultMembers.forEach(member => {
            const memberItem = document.createElement('div');
            memberItem.className = 'member-item';
            memberItem.innerHTML = `
                <div class="member-info">
                    <div class="member-avatar">${member.avatar}</div>
                    <span class="member-name">${member.name}</span>
                </div>
                <button class="member-remove" onclick="removeFamilyMember()">
                    <i class="fas fa-times"></i>
                </button>
            `;
            memberList.appendChild(memberItem);
        });
    }
}

function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function initializeBackToTop() {
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        backToTop.addEventListener('click', scrollToTop);
    }
}

function startResourceConsumptionSimulation() {
    // This simulates resource consumption for the timer
    setInterval(() => {
        if (timerInterval) {
            // Resource consumption is already handled in the timer
            return;
        }
        
        // Slowly decrease resources even when timer is not running
        if (Math.random() > 0.95) { // 5% chance per check
            waterLevel = Math.max(0, waterLevel - 0.1);
            foodLevel = Math.max(0, foodLevel - 0.05);
            batteryLevel = Math.max(0, batteryLevel - 0.02);
            updateResourceLevels();
        }
    }, 10000); // Check every 10 seconds
}

function checkUrlHash() {
    const hash = window.location.hash.substring(1);
    if (hash && document.getElementById(hash)) {
        // Don't auto-navigate on initial load to show the main menu
        // The hash is stored for if the user refreshes while in a section
    }
}

function startAmbientAnimations() {
    // Add CSS animations for ambient elements
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0) rotate(0); }
            50% { transform: translateY(-20px) rotate(5deg); }
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
        }
        
        @keyframes glow {
            0%, 100% { box-shadow: 0 0 20px var(--glow-red); }
            50% { box-shadow: 0 0 40px var(--glow-red); }
        }
        
        .logo svg {
            animation: float 6s ease-in-out infinite;
        }
        
        .hazard-card:hover .hazard-icon {
            animation: pulse 1s ease-in-out;
        }
        
        .tool-card:hover .tool-icon {
            animation: float 2s ease-in-out infinite;
        }
    `;
    document.head.appendChild(style);
}

function initializeProgressBars() {
    // Animate progress bars on menu items
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
        const parent = bar.closest('.menu-item');
        const progress = parent ? parent.dataset.progress || '0' : '0';
        
        // Animate after a delay
        setTimeout(() => {
            bar.style.width = `${progress}%`;
        }, 1000);
    });
}

// ===== GLOBAL EXPORTS =====
// Make functions available globally
window.showSection = showSection;
window.backToMenu = backToMenu;
window.showHazardDetail = showHazardDetail;
window.checkQuizAnswer = checkQuizAnswer;
window.resetQuiz = resetQuiz;
window.saveKitConfiguration = saveKitConfiguration;
window.addFamilyMember = addFamilyMember;
window.removeFamilyMember = removeFamilyMember;
window.saveFamilyPlan = saveFamilyPlan;
window.toggleAssessment = toggleAssessment;
window.showHomeSafetyGuide = showHomeSafetyGuide;
window.scheduleDrill = scheduleDrill;
window.acknowledgeAlert = acknowledgeAlert;
window.refreshAlerts = refreshAlerts;
window.testAlertSystem = testAlertSystem;
window.showAlertSettings = showAlertSettings;
window.simulateCriticalAlert = simulateCriticalAlert;
window.simulateWarningAlert = simulateWarningAlert;
window.openTool = openTool;
window.changeScenario = changeScenario;
window.startSimulation = startSimulation;
window.pauseSimulation = pauseSimulation;
window.resetSimulation = resetSimulation;
window.saveSimulationProgress = saveSimulationProgress;
window.makeDecision = makeDecision;
window.startTimer = startTimer;
window.pauseTimer = pauseTimer;
window.resetTimer = resetTimer;
window.logResourceUse = logResourceUse;
window.filterGuides = filterGuides;
window.toggleAccordion = toggleAccordion;
window.downloadResource = downloadResource;
window.playTrainingVideo = playTrainingVideo;
window.startLiveChat = startLiveChat;
window.callEmergencyHotline = callEmergencyHotline;
window.requestMedicalConsult = requestMedicalConsult;
window.findLocalVolunteers = findLocalVolunteers;
window.composeEmail = composeEmail;
window.dialNumber = dialNumber;
window.saveEmergencyContacts = saveEmergencyContacts;
window.printEmergencyCard = printEmergencyCard;
window.toggleFAQ = toggleFAQ;
window.showEmergencyQuickGuide = showEmergencyQuickGuide;
window.toggleDarkMode = toggleDarkMode;
window.showLocationStatus = showLocationStatus;
window.speakSafetyTips = speakSafetyTips;
window.closeEmergencyBar = closeEmergencyBar;
window.performSearch = performSearch;
window.scrollToTop = scrollToTop;
window.closeModal = closeModal;
window.validateEmail = validateEmail;
window.showNotification = showNotification;
window.playSiren = playSiren;
window.calculateResources = calculateResources;
window.printChecklist = printChecklist;
window.submitContactForm = submitContactForm;
window.submitMedicalRequest = submitMedicalRequest;

// ===== INITIALIZATION ON LOAD =====
window.addEventListener('load', () => {
    // Loading screen will be hidden by the loading screen timeout
    
    // Initialize everything after DOM is ready
    if (document.readyState === 'complete') {
        setTimeout(() => {
            initializeMenu();
            initializeEventListeners();
            initializeStats();
            initializeProgressBars();
            initializeDrillCalendar();
            initializeAlertArchive();
            initializeFamilyMembers();
            initializeSearch();
            initializeBackToTop();
            startResourceConsumptionSimulation();
            startAmbientAnimations();
            checkUrlHash();
        }, 100);
    }
});

console.log('✅ Safer Tomorrows JavaScript fully loaded and ready!');