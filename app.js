// App State
let medicines = JSON.parse(localStorage.getItem('medicines')) || [
    { id: 1, name: 'Vitamin C', time: '09:00', taken: false }
];
let appointments = JSON.parse(localStorage.getItem('appointments')) || [
    { id: 1, doctor: 'Dr. Smith', date: '2023-11-15', time: '10:00' }
];

// Initialize Speech APIs
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synthesis = window.speechSynthesis;
let recognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
}

// Speak Function
function speak(text) {
    if (synthesis.speaking) {
        console.error('speechSynthesis.speaking');
        return;
    }
    const utterThis = new SpeechSynthesisUtterance(text);
    utterThis.pitch = 1;
    utterThis.rate = 1;
    synthesis.speak(utterThis);
}

// Render Functions
function renderMedicines() {
    const list = document.getElementById('medicine-list');
    list.innerHTML = '';
    
    if (medicines.length === 0) {
        list.innerHTML = '<p style="color:gray; font-size:14px;">No medicines added yet.</p>';
        return;
    }

    medicines.forEach(med => {
        const row = document.createElement('div');
        row.className = 'item-row';
        
        const isTaken = med.taken;
        const btnClass = isTaken ? 'btn btn-mark taken' : 'btn btn-mark';
        const btnText = isTaken ? 'Taken ✓' : 'Mark Taken';

        row.innerHTML = `
            <div class="item-details">
                <strong style="${isTaken ? 'text-decoration: line-through; color: gray;' : ''}">${med.name}</strong>
                <span>${med.time}</span>
            </div>
            <button class="${btnClass}" onclick="markTaken(${med.id})">${btnText}</button>
        `;
        list.appendChild(row);
    });
}

function renderAppointments() {
    const list = document.getElementById('appointment-list');
    list.innerHTML = '';

    if (appointments.length === 0) {
        list.innerHTML = '<p style="color:gray; font-size:14px;">No appointments added yet.</p>';
        return;
    }

    appointments.forEach(app => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="item-details">
                <strong>${app.doctor}</strong>
                <span>${app.date} at ${app.time}</span>
            </div>
            <button class="btn" style="background:#EF4444; color:white" onclick="deleteAppointment(${app.id})">Cancel</button>
        `;
        list.appendChild(row);
    });
}

// Logic Functions
function markTaken(id) {
    medicines = medicines.map(med => {
        if (med.id === id) {
            med.taken = true;
            speak(`Great job taking your ${med.name}.`);
        }
        return med;
    });
    saveData();
    renderMedicines();
}

function deleteAppointment(id) {
    appointments = appointments.filter(app => app.id !== id);
    speak("Appointment canceled.");
    saveData();
    renderAppointments();
}

function addMedicine(e) {
    e.preventDefault();
    const name = document.getElementById('med-name').value;
    const time = document.getElementById('med-time').value;
    
    if(name && time) {
        medicines.push({ id: Date.now(), name, time, taken: false });
        document.getElementById('med-name').value = '';
        saveData();
        renderMedicines();
        speak(`${name} added to your medicines. Reminder set for ${time}.`);
        switchTab('home');
    }
}

function addAppointment(e) {
    e.preventDefault();
    const doctor = document.getElementById('app-doc').value;
    const date = document.getElementById('app-date').value;
    const time = document.getElementById('app-time').value;
    
    if(doctor && date && time) {
        appointments.push({ id: Date.now(), doctor, date, time });
        document.getElementById('app-doc').value = '';
        saveData();
        renderAppointments();
        speak(`Appointment with ${doctor} scheduled.`);
        switchTab('appointments');
    }
}

function saveData() {
    localStorage.setItem('medicines', JSON.stringify(medicines));
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

// Navigation
function switchTab(tabId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    // Remove active from nav tabs
    document.querySelectorAll('.nav-item').forEach(nav => {
        nav.classList.remove('active');
    });
    
    // Show requested screen
    document.getElementById(`screen-${tabId}`).classList.add('active');
    // Set active tab
    document.querySelector(`[onclick="switchTab('${tabId}')"]`).classList.add('active');

    if(tabId === 'home') renderMedicines();
    if(tabId === 'appointments') renderAppointments();
}

// Voice Assistant
const voiceBtn = document.getElementById('voice-btn');
const voiceStatus = document.getElementById('voice-status');

if(recognition) {
    voiceBtn.addEventListener('click', () => {
        recognition.start();
        voiceBtn.classList.add('listening');
        voiceStatus.innerText = "Listening...";
        voiceStatus.classList.add('show');
    });

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        voiceStatus.innerText = `You said: "${transcript}"`;
        
        processCommand(transcript);

        setTimeout(() => {
            voiceStatus.classList.remove('show');
            voiceBtn.classList.remove('listening');
        }, 2000);
    };

    recognition.onerror = (event) => {
        voiceStatus.innerText = "Error, try again.";
        voiceBtn.classList.remove('listening');
        setTimeout(() => voiceStatus.classList.remove('show'), 2000);
    };
} else {
    voiceBtn.style.display = 'none';
    voiceStatus.innerText = "Voice not supported in this browser.";
}

function processCommand(cmd) {
    if(cmd.includes('add medicine')) {
        switchTab('medicines');
        speak("I opened the medicines page. What medicine do you want to add?");
    } else if (cmd.includes('add appointment')) {
        switchTab('appointments');
        speak("I opened the appointments page.");
    } else if (cmd.includes('mark')) {
        speak("Please click the mark button on your screen.");
    } else {
        speak("I didn't catch that. Please say Add medicine, or Add appointment.");
    }
}

// Setup Event Listeners
document.getElementById('form-add-med').addEventListener('submit', addMedicine);
document.getElementById('form-add-app').addEventListener('submit', addAppointment);

// Initial Load
renderMedicines();
renderAppointments();
