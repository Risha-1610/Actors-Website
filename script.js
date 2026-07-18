// High Fidelity Seed Data Manifest
const globalBreakdowns = [
    {
        id: "bd-01",
        production: "Shadow Over Horizon",
        type: "Feature Film (SAG-AFTRA)",
        role: "Elena Vance",
        minAge: 20,
        maxAge: 28,
        ethnicity: "Open Ethnicity",
        location: "Los Angeles, CA",
        description: "A brilliant astrophysicist tracking down structural space anomalies. Extremely sharp-tongued, driven, masking emotional vulnerability with analytical cynicism."
    },
    {
        id: "bd-02",
        production: "Echoes of the 23rd Street",
        type: "Limited Series (HBO Max)",
        role: "Marcus Sterling",
        minAge: 35,
        maxAge: 45,
        ethnicity: "Black / African Descent",
        location: "New York, NY",
        description: "A seasoned community organizer running for public office. Commanding vocal presence, charismatic storyteller, highly protective of neighborhood legacies."
    },
    {
        id: "bd-03",
        production: "The Midnight Waltz",
        type: "Theatrical Broadway Musical",
        role: "Julian",
        minAge: 18,
        maxAge: 25,
        ethnicity: "Hispanic / Latino",
        location: "London, UK",
        description: "Lead romantic tenor. Highly precise physical comedy background and classical vocal structure mandatory. Strong dance foundational training a major plus."
    },
    {
        id: "bd-04",
        production: "Chronicles of Neon Tokyo",
        type: "Anime Voice Adaptation",
        role: "Commander Sato",
        minAge: 50,
        maxAge: 65,
        ethnicity: "Asian",
        location: "Atlanta, GA",
        description: "Weary military commander protecting the outer gates. Raspy voice, minimalist speech patterns, deep gravitas."
    }
];

// App Core State Engine
let savedCartIds = [];
let submissionHistory = [];
let activeTargetAudition = null;
let simulatedFileBlobName = "";

// View Swapper Router
function switchView(clickedButton) {
    document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.app-view').forEach(view => view.classList.remove('active'));
    
    clickedButton.classList.add('active');
    const viewId = clickedButton.getAttribute('data-target');
    document.getElementById(viewId).classList.add('active');

    if(viewId === 'cart-view') renderCartView();
}

// Render Master Breakdown Pipeline
function renderBreakdowns(dataset = globalBreakdowns) {
    const container = document.getElementById('breakdowns-container');
    container.innerHTML = "";

    if(dataset.length === 0) {
        container.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align:center; color: var(--text-muted);">No open breakdowns match your structural filter parameters.</div>`;
        return;
    }

    dataset.forEach(item => {
        const isSaved = savedCartIds.includes(item.id);
        const cardHTML = `
            <div class="card breakdown-card" id="card-${item.id}">
                <div>
                    <div class="breakdown-header">
                        <h3>${item.production}</h3>
                        <span class="meta-badge">${item.type}</span>
                    </div>
                    <div class="role-title">Role: ${item.role}</div>
                    <div class="specs-inline-list">
                        <span><i class="fa-solid fa-user"></i> Range: <strong>${item.minAge}-${item.maxAge}</strong></span>
                        <span><i class="fa-solid fa-earth-americas"></i> <strong>${item.location}</strong></span>
                        <span><i class="fa-solid fa-dna"></i> <strong>${item.ethnicity}</strong></span>
                    </div>
                    <p class="role-description">${item.description}</p>
                </div>
                <div class="card-action-bar">
                    <button class="action-btn neutral-btn" onclick="toggleCartItem('${item.id}')" title="Save Role for Later">
                        <i class="${isSaved ? 'fa-solid' : 'fa-regular'} fa-bookmark text-accent"></i> ${isSaved ? 'Saved' : 'Save'}
                    </button>
                    <button class="action-btn" onclick="openAuditionWizard('${item.id}')">
                        <i class="fa-solid fa-video"></i> Audition Now
                    </button>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Multi-Parameter Filter Engine
function applyFilters() {
    const minAge = parseInt(document.getElementById('filter-min-age').value) || 0;
    const maxAge = parseInt(document.getElementById('filter-max-age').value) || Infinity;
    const locValue = document.getElementById('filter-location').value;
    const ethValue = document.getElementById('filter-ethnicity').value;

    const filtered = globalBreakdowns.filter(item => {
        const matchesMinAge = item.maxAge >= minAge;
        const matchesMaxAge = item.minAge <= maxAge;
        const matchesLoc = locValue === "" ? true : item.location === locValue;
        const matchesEth = ethValue === "" ? true : item.ethnicity === ethValue;
        return matchesMinAge && matchesMaxAge && matchesLoc && matchesEth;
    });

    renderBreakdowns(filtered);
}

// Save/Unsave Profile to Cart Logic
function toggleCartItem(id) {
    if(savedCartIds.includes(id)) {
        savedCartIds = savedCartIds.filter(item => item !== id);
    } else {
        savedCartIds.push(id);
    }
    document.getElementById('cart-count').innerText = savedCartIds.length;
    
    // Dynamically adjust current view rendering if items are mutated
    applyFilters();
    renderCartView();
}

// Render the Cart View Elements
function renderCartView() {
    const container = document.getElementById('cart-view');
    const cardsGrid = document.getElementById('cart-container');
    cardsGrid.innerHTML = "";

    const savedRoles = globalBreakdowns.filter(item => savedCartIds.includes(item.id));

    if(savedRoles.length === 0) {
        cardsGrid.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align:center; color: var(--text-muted); padding: 3rem 1rem;">Your saved structural tray is empty. Tap "Save" on the breakdowns dashboard.</div>`;
        return;
    }

    savedRoles.forEach(item => {
        const cardHTML = `
            <div class="card breakdown-card">
                <div>
                    <div class="breakdown-header">
                        <h3>${item.production}</h3>
                        <span class="meta-badge">${item.type}</span>
                    </div>
                    <div class="role-title">Role: ${item.role}</div>
                </div>
                <div class="card-action-bar">
                    <button class="action-btn neutral-btn" onclick="toggleCartItem('${item.id}')"><i class="fa-solid fa-trash-can"></i> Remove</button>
                    <button class="action-btn" onclick="openAuditionWizard('${item.id}')"><i class="fa-solid fa-video"></i> Launch Audition</button>
                </div>
            </div>
        `;
        cardsGrid.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Interactive Multi-Step Audition Wizard Controls
function openAuditionWizard(id) {
    activeTargetAudition = globalBreakdowns.find(item => item.id === id);
    document.getElementById('modal-project-title').innerText = `${activeTargetAudition.production} — Role: ${activeTargetAudition.role}`;
    
    // Clear wizard state structures
    advanceWizard(1);
    resetUploadZoneState();
    
    document.getElementById('audition-modal').classList.add('active');
}

function closeAuditionModal() {
    document.getElementById('audition-modal').classList.remove('active');
    activeTargetAudition = null;
}

function advanceWizard(stepNumber) {
    document.querySelectorAll('.wizard-phase').forEach(phase => phase.classList.remove('active'));
    document.querySelectorAll('.step-indicator').forEach(node => node.classList.remove('active'));

    document.getElementById(`audition-step-${stepNumber}`).classList.add('active');
    
    // Light up sequence trajectory indicators
    for(let i = 1; i <= stepNumber; i++) {
        document.getElementById(`step-node-${i}`).classList.add('active');
    }
}

// Emulated Processing Latency Engine
function simulateMediaProcessing(event) {
    const file = event.target.files[0];
    if(!file) return;

    simulatedFileBlobName = file.name;
    
    const progressContainer = document.getElementById('upload-progress-container');
    const progressBar = document.getElementById('upload-progress-bar');
    const statusText = document.getElementById('upload-status-text');
    const renameInput = document.getElementById('renamed-file-input');
    const finalBtn = document.getElementById('final-submit-btn');
    const backBtn = document.getElementById('wizard-back-btn-step3');

    // UI state locked down during upload phase
    progressContainer.classList.remove('hidden');
    renameInput.disabled = true;
    finalBtn.disabled = true;
    backBtn.disabled = true;

    let widthPercentage = 0;
    const trackingInterval = setInterval(() => {
        if(widthPercentage >= 100) {
            clearInterval(trackingInterval);
            statusText.innerHTML = `<span class="text-accent" style="color:var(--success-green); font-weight:700;"><i class="fa-solid fa-circle-check"></i> Processing Sequence Extracted!</span>`;
            renameInput.disabled = false;
            renameInput.value = `Slate_${simulatedFileBlobName.split('.')[0]}`;
            finalBtn.disabled = false;
            backBtn.disabled = false;
        } else {
            widthPercentage += 4;
            progressBar.style.width = widthPercentage + '%';
            statusText.innerText = `Encrypting and transferring payload stream: ${widthPercentage}%`;
        }
    }, 100);
}

function resetUploadZoneState() {
    document.getElementById('upload-progress-container').classList.add('hidden');
    document.getElementById('upload-progress-bar').style.width = '0%';
    document.getElementById('media-file-input').value = "";
    const renameField = document.getElementById('renamed-file-input');
    renameField.value = "";
    renameField.disabled = true;
    document.getElementById('final-submit-btn').disabled = true;
}

// Final Submission Commit Phase
function executeFinalAuditionCommit() {
    const fileIdentifier = document.getElementById('renamed-file-input').value || "Default_Asset_Manifest";
    
    const historicRecord = {
        production: activeTargetAudition.production,
        role: activeTargetAudition.role,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' }),
        manifestName: fileIdentifier
    };

    submissionHistory.unshift(historicRecord);
    
    // Synchronize count text badges
    document.getElementById('history-count').innerText = submissionHistory.length;
    
    renderHistoryTable();
    closeAuditionModal();

    // Custom non-blocking aesthetic flash completion confirmation
    alert(`⚡ AUDITION SUBMITTED! \nYour clip "${fileIdentifier}" is securely cached inside the casting agency's routing desk.`);
}

// History Table Builder
function renderHistoryTable() {
    const container = document.getElementById('history-container');
    container.innerHTML = "";

    submissionHistory.forEach(record => {
        const tr = `
            <tr>
                <td><strong>${record.production}</strong><br><span style="color:var(--accent-red); font-size:0.85rem;">${record.role}</span></td>
                <td><i class="fa-regular fa-calendar-days"></i> ${record.date}</td>
                <td><code style="background-color:var(--primary-dark); padding:0.25rem 0.5rem; border-radius:4px; border:1px solid var(--border-color);">${record.manifestName}</code></td>
                <td><span class="status-badge-complete"><i class="fa-solid fa-circle-check"></i> Directed</span></td>
            </tr>
        `;
        container.insertAdjacentHTML('beforeend', tr);
    });
}

// Profile Save System Form Handlers
function saveProfile(event) {
    event.preventDefault();
    const stageName = document.getElementById('prof-name').value;
    const agencyName = document.getElementById('prof-agent').value || "Unrepresented";

    document.getElementById('sidebar-stage-name').innerText = stageName;
    document.getElementById('sidebar-agent-badge').innerHTML = `<i class="fa-solid fa-user-tie"></i> ${agencyName}`;

    alert("🎭 Actor Profile Registry Data Sync Complete!");
}

// Render uploaded headshots safely locally
function previewAvatar(event) {
    const reader = new FileReader();
    reader.onload = function() {
        const preview = document.getElementById('profile-avatar-preview');
        preview.src = reader.result;
    }
    reader.readAsDataURL(event.target.files[0]);
}

// System Boot Sequence Initialization
document.addEventListener("DOMContentLoaded", () => {
    renderBreakdowns();
    renderHistoryTable();
});
