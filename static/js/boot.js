
const bootScreen = document.getElementById('boot-screen');
const logsContainer = document.getElementById('boot-logs');
const progressFill = document.getElementById('boot-progress-fill');
const progressText = document.getElementById('boot-percent');
const statusText = document.getElementById('boot-status');
const enterButton = document.getElementById('boot-enter');
const skipButton = document.getElementById('boot-skip');


const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;



const bootLogs = [
    'PEN-TEST KERNEL INITIALIZING...',
    'LOADING SECURITY MODULES...',
    'CHECKING SYSTEM INTEGRITY... OK',
    'INITIALIZING VISUAL ENGINE...',
    'LOADING 3D ENVIRONMENT...',
    'ESTABLISHING SIMULATED NODES...',
    'NETWORK TOPOLOGY INITIALIZED...',
    'SIMULATION ENGINE READY.',
    'ALL SYSTEMS OPERATIONAL.'
];

let currentProgress = 0;
let currentLog = 0;
let finished = false;

const delay = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

function addLog(message) {
    const line = document.createElement('div');
    line.className = 'boot-log';
    line.textContent = message;
    logsContainer.appendChild(line);
    while (logsContainer.children.length > 5) {
        logsContainer.removeChild(logsContainer.firstChild);
    }
}

function updateProgress(value) {
    currentProgress = value;

    progressFill.style.width = value + '%';
    progressText.textContent = value + '%';
}

async function startBoot() {

    if (reducedMotion) {
        bootLogs.forEach(addLog);
        updateProgress(100);
        finishBoot();
        return;
    }

    for (let i = 0; i < bootLogs.length; i++) {

        if (finished) return;


        addLog(bootLogs[i]);

        const progress = Math.round(
            ((i + 1) / bootLogs.length) * 100
        );

        updateProgress(progress);

        if (i < 3) {
            statusText.textContent = 'SYSTEM CHECK...';
        } else if (i < 6) {
            statusText.textContent = 'INITIALIZING NETWORK...';
        } else {
            statusText.textContent = 'FINALIZING...';
        }


        await delay(550);
    }

    finishBoot();
}

function finishBoot() {
    if (finished) return;

    finished = true;


    updateProgress(100);
    statusText.textContent = 'SYSTEM READY';
    enterButton.disabled = false;
    enterButton.classList.add('ready');
}

function enterEnvironment() {
    bootScreen.classList.add('hidden');
    document.body.classList.add('environment-ready');
    setTimeout(() => {
        bootScreen.remove();

    }, 1000);
}

enterButton.addEventListener('click', enterEnvironment);

skipButton.addEventListener('click', () => {
    finishBoot();
    enterEnvironment();
});


startBoot();
