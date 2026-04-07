document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const elements = {
        tempValue: document.getElementById('temp-value'),
        humValue: document.getElementById('hum-value'),
        tempProgress: document.getElementById('temp-progress'),
        humFill: document.getElementById('hum-fill'),
        statusBox: document.getElementById('system-status'),
        statusText: document.getElementById('status-text'),
        alertPanel: document.getElementById('alert-panel'),
        alertMessage: document.getElementById('alert-message'),
        timeUpdated: document.getElementById('time-updated'),
        unitC: document.getElementById('unit-c'),
        unitF: document.getElementById('unit-f'),
        currentUnit: document.getElementById('current-unit'),
        mockDataToggle: document.getElementById('mock-data-toggle'),
        channelIdInput: document.getElementById('channel-id')
    };

    // State Variables
    let state = {
        tempC: 0,
        humidity: 0,
        isMockData: false,
        isCelsius: true,
        channelId: '3330828',
        fetchInterval: null,
        mockInterval: null
    };

    // Configuration
    const THRESHOLD_HIGH_TEMP = 35.0; // °C
    const CIRCLE_CIRCUMFERENCE = 440; // 2 * pi * 70

    // Utility mapping function
    const mapRange = (value, inMin, inMax, outMin, outMax) => {
        return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
    };

    // Update UI Function
    const updateDashboard = () => {
        // Temperature format and unit conversion
        let displayTemp = state.isCelsius ? state.tempC : (state.tempC * 9/5) + 32;
        
        // Animate numbers
        animateValue(elements.tempValue, parseFloat(elements.tempValue.innerText) || 0, displayTemp, 1000);
        animateValue(elements.humValue, parseFloat(elements.humValue.innerText) || 0, state.humidity, 1000);
        
        // Update Time
        const now = new Date();
        elements.timeUpdated.innerText = now.toLocaleTimeString('en-US', { hour12: false });

        // Update Progress Bars
        // Temp ranges from 0 to 50 broadly for visual
        let tempPercentage = Math.max(0, Math.min(100, (state.tempC / 50) * 100));
        elements.tempProgress.style.width = `${tempPercentage}%`;

        // Humidity circular bar
        let humOffset = CIRCLE_CIRCUMFERENCE - (state.humidity / 100) * CIRCLE_CIRCUMFERENCE;
        elements.humFill.style.strokeDashoffset = humOffset;
        
        // Dynamic colors for humidity ring based on comfort (30-60 is normal roughly)
        if (state.humidity < 30 || state.humidity > 70) {
            elements.humFill.style.stroke = 'var(--warning)';
            elements.humFill.style.filter = 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.5))';
        } else {
            elements.humFill.style.stroke = 'var(--primary)';
            elements.humFill.style.filter = 'drop-shadow(0 0 6px var(--primary-glow))';
        }

        // Logic for Alerts
        if (state.tempC > THRESHOLD_HIGH_TEMP) {
            // HIGH TEMP DETECTED
            elements.statusBox.className = 'system-status alert';
            elements.statusText.innerText = 'ALERT';
            
            elements.alertPanel.className = 'card glass-card alert-panel status-danger';
            elements.alertMessage.innerText = `CRITICAL: High Temperature Detected!`;
            
            document.querySelector('.orb-1').style.background = 'radial-gradient(circle, var(--danger-glow) 0%, transparent 70%)';
        } else {
            // NORMAL TEMP
            elements.statusBox.className = 'system-status normal';
            elements.statusText.innerText = 'ONLINE';

            elements.alertPanel.className = 'card glass-card alert-panel status-normal';
            elements.alertMessage.innerText = 'Environment variables stable.';
            
            document.querySelector('.orb-1').style.background = 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)';
        }
    };

    // Number Animation Helper
    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = (progress * (end - start) + start).toFixed(1);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    };

    // Fetch from ThingSpeak Server
    const fetchThingSpeakData = async () => {
        if (!state.channelId) return;
        
        try {
            const response = await fetch(`https://api.thingspeak.com/channels/${state.channelId}/feeds.json?results=1&_=${new Date().getTime()}`);
            const data = await response.json();
            
            if (data.feeds && data.feeds.length > 0) {
                const latest = data.feeds[0];
                if (latest.field1) state.tempC = parseFloat(latest.field1);
                if (latest.field2) state.humidity = parseFloat(latest.field2);
                updateDashboard();
            } else {
                elements.statusText.innerText = 'NO DATA';
            }
        } catch (err) {
            console.error('Fetch Error:', err);
            elements.statusBox.className = 'system-status alert';
            elements.statusText.innerText = 'API ERR';
        }
    };

    // Simulated Mock Data Generator
    const generateMockData = () => {
        // Base temp around 28, with slight fluctuation. Occasionally jumps above 35
        const randomSpike = Math.random() > 0.85 ? 10 : 0; 
        const newTemp = 26 + (Math.random() * 5) + randomSpike;
        const newHum = 40 + (Math.random() * 30);
        
        state.tempC = newTemp;
        state.humidity = newHum;
        
        updateDashboard();
    };

    // Initialization & Event Listeners
    const init = () => {
        // Mock Toggle
        elements.mockDataToggle.addEventListener('change', (e) => {
            state.isMockData = e.target.checked;
            elements.channelIdInput.disabled = state.isMockData;
            
            clearInterval(state.fetchInterval);
            clearInterval(state.mockInterval);
            
            if (state.isMockData) {
                generateMockData();
                state.mockInterval = setInterval(generateMockData, 3000);
            } else {
                state.channelId = elements.channelIdInput.value;
                if(state.channelId) {
                    elements.statusText.innerText = 'Syncing...';
                    fetchThingSpeakData();
                    state.fetchInterval = setInterval(fetchThingSpeakData, 3000);
                } else {
                    elements.statusBox.className = 'system-status';
                    elements.statusText.innerText = 'IDLE (Enter Channel ID)';
                }
            }
        });

        // Channel ID input
        elements.channelIdInput.addEventListener('change', (e) => {
            if (!state.isMockData) {
                state.channelId = e.target.value;
                fetchThingSpeakData();
            }
        });

        // Temperature Unit Toggle
        elements.unitC.addEventListener('click', () => {
            if(!state.isCelsius) {
                state.isCelsius = true;
                elements.unitC.classList.add('active');
                elements.unitF.classList.remove('active');
                elements.currentUnit.innerText = '°C';
                updateDashboard();
            }
        });

        elements.unitF.addEventListener('click', () => {
            if(state.isCelsius) {
                state.isCelsius = false;
                elements.unitF.classList.add('active');
                elements.unitC.classList.remove('active');
                elements.currentUnit.innerText = '°F';
                updateDashboard();
            }
        });

        // Start App
        if (state.isMockData) {
            generateMockData();
            state.mockInterval = setInterval(generateMockData, 3000);
        } else {
            elements.channelIdInput.value = state.channelId;
            elements.channelIdInput.disabled = false;
            elements.mockDataToggle.checked = false;
            elements.statusText.innerText = 'Syncing...';
            fetchThingSpeakData();
            state.fetchInterval = setInterval(fetchThingSpeakData, 3000);
        }
    };

    init();
});
