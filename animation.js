let eventCounter = 0;
let animationRunning = false;
let animationInterval = null;

const YELLOW_SPEED_X = 5;
const YELLOW_SPEED_Y = 1;
const RED_SPEED_X = 0.5;
const RED_SPEED_Y = 4;
const ANIMATION_INTERVAL = 15;

let yellowCircle = {
    x: 0,
    y: 0,
    radius: 10,
    speedX: YELLOW_SPEED_X,
    speedY: YELLOW_SPEED_Y,
    element: null
};

let redCircle = {
    x: 0,
    y: 0,
    radius: 25,
    speedX: RED_SPEED_X,
    speedY: RED_SPEED_Y,
    element: null
};

let animAreaWidth = 0;
let animAreaHeight = 0;

function getFormattedTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(6, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${ms}`;
}


function logEvent(message) {
    eventCounter++;
    const timestamp = getFormattedTimestamp();
    
    const eventData = {
        eventNumber: eventCounter,
        timestamp: timestamp,
        message: message
    };
    
    const eventMessageEl = document.getElementById('eventMessage');
    if (eventMessageEl) {
        eventMessageEl.textContent = `Event ${eventCounter}: ${message}`;
    }
    
    sendToServerImmediately(eventData);  
    saveToLocalStorage(eventData);       
}

function sendToServerImmediately(eventData) {
    fetch('save_event.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            method: 'immediate',
            ...eventData
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Server response (immediate):', data);
    })
    .catch(error => {
        console.error('Error sending to server:', error);
    });
}


function saveToLocalStorage(eventData) {
    let events = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    events.push(eventData);
    localStorage.setItem('animationEvents', JSON.stringify(events));
}

function sendLocalStorageToServer() {
    const events = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    
    if (events.length === 0) {
        console.log('No events in LocalStorage to send');
        return Promise.resolve();
    }
    
    return fetch('save_event.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            method: 'batch',
            events: events
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Server response (batch):', data);
        return data;
    })
    .catch(error => {
        console.error('Error sending batch to server:', error);
        throw error;
    });
}

function checkCircleOverlap() {
    const dx = yellowCircle.x - redCircle.x;
    const dy = yellowCircle.y - redCircle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance + yellowCircle.radius <= redCircle.radius) {
        return true;
    }
    return false;
}

function updateCircles() {
    if (!animationRunning) return;
    
    yellowCircle.x += yellowCircle.speedX;
    yellowCircle.y += yellowCircle.speedY;
    redCircle.x += redCircle.speedX;
    redCircle.y += redCircle.speedY;
    
    if (yellowCircle.x - yellowCircle.radius <= 0 || yellowCircle.x + yellowCircle.radius >= animAreaWidth) {
        yellowCircle.speedX = -yellowCircle.speedX;
        yellowCircle.x = Math.max(yellowCircle.radius, Math.min(animAreaWidth - yellowCircle.radius, yellowCircle.x));
        logEvent('Yellow circle hit wall');
    }
    
    if (yellowCircle.y - yellowCircle.radius <= 0 || yellowCircle.y + yellowCircle.radius >= animAreaHeight) {
        yellowCircle.speedY = -yellowCircle.speedY;
        yellowCircle.y = Math.max(yellowCircle.radius, Math.min(animAreaHeight - yellowCircle.radius, yellowCircle.y));
        logEvent('Yellow circle hit wall');
    }
    
    if (redCircle.x - redCircle.radius <= 0 || redCircle.x + redCircle.radius >= animAreaWidth) {
        redCircle.speedX = -redCircle.speedX;
        redCircle.x = Math.max(redCircle.radius, Math.min(animAreaWidth - redCircle.radius, redCircle.x));
        logEvent('Red circle hit wall');
    }
    
    if (redCircle.y - redCircle.radius <= 0 || redCircle.y + redCircle.radius >= animAreaHeight) {
        redCircle.speedY = -redCircle.speedY;
        redCircle.y = Math.max(redCircle.radius, Math.min(animAreaHeight - redCircle.radius, redCircle.y));
        logEvent('Red circle hit wall');
    }
    
    yellowCircle.element.style.left = (yellowCircle.x - yellowCircle.radius) + 'px';
    yellowCircle.element.style.top = (yellowCircle.y - yellowCircle.radius) + 'px';
    redCircle.element.style.left = (redCircle.x - redCircle.radius) + 'px';
    redCircle.element.style.top = (redCircle.y - redCircle.radius) + 'px';
    
    logEvent('Circle step');
    
    if (checkCircleOverlap()) {
        stopAnimation();
        logEvent('Complete overlap - animation stopped');
    }
}

function startAnimation() {
    if (animationRunning) return;
    
    animationRunning = true;
    logEvent('Start button pressed');
    
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'inline-block';
    
    animationInterval = setInterval(updateCircles, ANIMATION_INTERVAL);
}

function stopAnimation() {
    if (!animationRunning) return;
    
    animationRunning = false;
    clearInterval(animationInterval);
    logEvent('Stop button pressed');
    
    document.getElementById('stopBtn').style.display = 'none';
    document.getElementById('reloadBtn').style.display = 'inline-block';
}

function reloadAnimation() {
    logEvent('Reload button pressed');
    
    yellowCircle.x = yellowCircle.radius;
    yellowCircle.y = animAreaHeight / 2;
    yellowCircle.speedX = YELLOW_SPEED_X;
    yellowCircle.speedY = YELLOW_SPEED_Y;
    
    redCircle.x = animAreaWidth / 2;
    redCircle.y = redCircle.radius;
    redCircle.speedX = RED_SPEED_X;
    redCircle.speedY = RED_SPEED_Y;
    
    yellowCircle.element.style.left = (yellowCircle.x - yellowCircle.radius) + 'px';
    yellowCircle.element.style.top = (yellowCircle.y - yellowCircle.radius) + 'px';
    redCircle.element.style.left = (redCircle.x - redCircle.radius) + 'px';
    redCircle.element.style.top = (redCircle.y - redCircle.radius) + 'px';
    
    document.getElementById('reloadBtn').style.display = 'none';
    document.getElementById('startBtn').style.display = 'inline-block';
}

function createWorkField() {
    const mainContent = document.getElementById('mainContent');

    localStorage.removeItem('animationEvents');
    eventCounter = 0;
    
    const resultsContainer = document.getElementById('resultsContainer');
    if (resultsContainer) {
        resultsContainer.innerHTML = '';
    }
    
    const originalContent = mainContent.innerHTML;
    mainContent.setAttribute('data-original', originalContent);
    
    mainContent.innerHTML = '';
    
    const workField = document.createElement('div');
    workField.id = 'workField';
    workField.className = 'active';
    
    const controls = document.createElement('div');
    controls.id = 'controls';
    
    const leftControls = document.createElement('div');
    leftControls.className = 'left-controls';
    
    const closeBtn = document.createElement('button');
    closeBtn.id = 'closeBtn';
    closeBtn.textContent = 'Close';
    closeBtn.onclick = closeAnimation;
    
    const startBtn = document.createElement('button');
    startBtn.id = 'startBtn';
    startBtn.textContent = 'Start';
    startBtn.onclick = startAnimation;
    
    const stopBtn = document.createElement('button');
    stopBtn.id = 'stopBtn';
    stopBtn.textContent = 'Stop';
    stopBtn.style.display = 'none';
    stopBtn.onclick = stopAnimation;
    
    const reloadBtn = document.createElement('button');
    reloadBtn.id = 'reloadBtn';
    reloadBtn.textContent = 'Reload';
    reloadBtn.style.display = 'none';
    reloadBtn.onclick = reloadAnimation;
    
    leftControls.appendChild(closeBtn);
    leftControls.appendChild(startBtn);
    leftControls.appendChild(stopBtn);
    leftControls.appendChild(reloadBtn);
    
    const eventMessage = document.createElement('div');
    eventMessage.id = 'eventMessage';
    eventMessage.textContent = 'Ready to start';
    
    controls.appendChild(leftControls);
    controls.appendChild(eventMessage);
    
    const animArea = document.createElement('div');
    animArea.id = 'animArea';
    
    mainContent.appendChild(workField);
    workField.appendChild(controls);
    workField.appendChild(animArea);
    
    setTimeout(() => {

        const Wmax = mainContent.clientWidth;
        const Hmax = mainContent.clientHeight;

        const animOuterWidth = Wmax - 10;
        const animOuterHeight = Hmax - 50;

        animArea.style.width = animOuterWidth + 'px';
        animArea.style.height = animOuterHeight + 'px';
        

        animAreaWidth = animOuterWidth;   
        animAreaHeight = animOuterHeight; 
        
        if (animAreaHeight < 350) {
            animAreaHeight = 400;
            animArea.style.height = animAreaHeight + 'px';
        }
        
        const yellowCircleEl = document.createElement('div');
        yellowCircleEl.id = 'yellowCircle';
        yellowCircleEl.className = 'circle';
        
        const redCircleEl = document.createElement('div');
        redCircleEl.id = 'redCircle';
        redCircleEl.className = 'circle';
        
        yellowCircle.x = yellowCircle.radius;
        yellowCircle.y = animAreaHeight / 2;
        yellowCircle.element = yellowCircleEl;
        yellowCircle.speedX = YELLOW_SPEED_X;
        yellowCircle.speedY = YELLOW_SPEED_Y;

        redCircle.x = animAreaWidth / 2;
        redCircle.y = redCircle.radius;
        redCircle.element = redCircleEl;
        redCircle.speedX = RED_SPEED_X;
        redCircle.speedY = RED_SPEED_Y;
        
        yellowCircleEl.style.left = (yellowCircle.x - yellowCircle.radius) + 'px';
        yellowCircleEl.style.top = (yellowCircle.y - yellowCircle.radius) + 'px';
        redCircleEl.style.left = (redCircle.x - redCircle.radius) + 'px';
        redCircleEl.style.top = (redCircle.y - redCircle.radius) + 'px';
        
        animArea.appendChild(yellowCircleEl);
        animArea.appendChild(redCircleEl);
        
        logEvent('Work field created');
    }, 50);
}

function closeAnimation() {
    if (animationRunning) {
        stopAnimation();
    }
    
    logEvent('Close button pressed');
    sendLocalStorageToServer().then(() => {
        setTimeout(showResults, 500);
    }).catch(error => {
        console.error('Error in batch send, showing results anyway:', error);
        setTimeout(showResults, 500);
    });
    
    const mainContent = document.getElementById('mainContent');
    const originalContent = mainContent.getAttribute('data-original');
    mainContent.innerHTML = originalContent;
}

function showResults() {
    const resultsContainer = document.getElementById('resultsContainer');
    
    if (!resultsContainer) {
        console.error('Results container not found');
        return;
    }
    
    const localEvents = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    
    fetch('get_events.php')
        .then(response => response.json())
        .then(data => {
            displayResultsTable(localEvents, data.immediateEvents || [], data.batchEvents || []);
        })
        .catch(error => {
            console.error('Error fetching server events:', error);
            displayResultsTable(localEvents, [], []);
        });
}

function displayResultsTable(localEvents, immediateEvents, batchEvents) {
    const resultsContainer = document.getElementById('resultsContainer');
    
    resultsContainer.innerHTML = `
        <h3 style="color: rgb(226, 212, 193); font-family: 'Segoe Print'; margin: 20px 0;">
            Comparison Results
        </h3>
        <p style="color: rgb(183, 190, 170); font-family: 'Ink Free'; font-size: 14px; margin: 10px 0;">
            Method 1 (Immediate): ${immediateEvents.length} events | 
            Method 2 (Batch): ${batchEvents.length} events
        </p>
    `;
    
    const table = document.createElement('table');
    table.id = 'resultsTable';
    
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th>Method 1: Immediate Server Send</th>
            <th>Method 2: LocalStorage Batch</th>
        </tr>
    `;
    table.appendChild(thead);
    
    const tbody = document.createElement('tbody');
    
    const maxRows = Math.max(immediateEvents.length, batchEvents.length);
    
    for (let i = 0; i < maxRows; i++) {
        const row = document.createElement('tr');
        
        const cell1 = document.createElement('td');
        if (immediateEvents[i]) {
            cell1.innerHTML = `
                <strong>#${immediateEvents[i].eventNumber}</strong><br>
                Client: ${immediateEvents[i].clientTimestamp || 'N/A'}<br>
                Server: ${immediateEvents[i].serverTimestamp}<br>
                Message: ${immediateEvents[i].message}
            `;
        } else {
            cell1.textContent = '-';
        }
        
        const cell2 = document.createElement('td');
        if (batchEvents[i]) {
            cell2.innerHTML = `
                <strong>#${batchEvents[i].eventNumber}</strong><br>
                Local: ${batchEvents[i].timestamp}<br>
                Server: ${batchEvents[i].serverTimestamp}<br>
                Message: ${batchEvents[i].message}
            `;
        } else {
            cell2.textContent = '-';
        }
        
        row.appendChild(cell1);
        row.appendChild(cell2);
        tbody.appendChild(row);
    }
    
    table.appendChild(tbody);
    resultsContainer.appendChild(table);
}

let resizeTimeout;
window.addEventListener('resize', function() {
    const workField = document.getElementById('workField');
    if (!workField || !workField.classList.contains('active')) return;
    
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (animationRunning) {
            stopAnimation();
        }
        logEvent('Window resized');
        alert('Window size was changed. Press Close and reopen animation.');
    }, 500);
});

document.addEventListener('DOMContentLoaded', function() {
    const playBtn = document.getElementById('playBtn');
    
    if (playBtn) {
        playBtn.addEventListener('click', function() {
            createWorkField();
        });
    }
});