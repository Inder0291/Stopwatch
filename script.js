document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const millisecondsEl = document.getElementById('milliseconds');
    const stopwatchCircle = document.getElementById('stopwatchCircle');
    
    const btnStart = document.getElementById('btnStart');
    const btnPause = document.getElementById('btnPause');
    const btnResume = document.getElementById('btnResume');
    const btnReset = document.getElementById('btnReset');
    const btnLap = document.getElementById('btnLap');
    const btnClearLaps = document.getElementById('btnClearLaps');
    
    const lapsList = document.getElementById('lapsList');

    // State variables
    let startTime = 0;
    let elapsedTime = 0;
    let timerInterval = null;
    let laps = [];

    // Format Time Function
    function formatTime(time) {
        const ms = Math.floor((time % 1000) / 10);
        const s = Math.floor((time / 1000) % 60);
        const m = Math.floor((time / (1000 * 60)) % 60);
        const h = Math.floor((time / (1000 * 60 * 60)) % 24);

        return {
            hours: h.toString().padStart(2, '0'),
            minutes: m.toString().padStart(2, '0'),
            seconds: s.toString().padStart(2, '0'),
            milliseconds: ms.toString().padStart(2, '0')
        };
    }

    // Update Display
    function updateDisplay(time) {
        const formatted = formatTime(time);
        hoursEl.textContent = formatted.hours;
        minutesEl.textContent = formatted.minutes;
        secondsEl.textContent = formatted.seconds;
        millisecondsEl.textContent = formatted.milliseconds;
    }

    // Animation Loop for highly accurate time tracking
    function updateTimer() {
        const now = performance.now();
        const currentElapsed = elapsedTime + (now - startTime);
        updateDisplay(currentElapsed);
        timerInterval = requestAnimationFrame(updateTimer);
    }

    // Button Actions
    btnStart.addEventListener('click', () => {
        startTime = performance.now();
        timerInterval = requestAnimationFrame(updateTimer);
        
        // UI Updates
        stopwatchCircle.classList.add('running');
        btnStart.classList.add('hidden');
        btnPause.classList.remove('hidden');
        btnReset.classList.remove('hidden');
        btnLap.disabled = false;
    });

    btnPause.addEventListener('click', () => {
        cancelAnimationFrame(timerInterval);
        timerInterval = null;
        elapsedTime += performance.now() - startTime;
        
        // UI Updates
        stopwatchCircle.classList.remove('running');
        btnPause.classList.add('hidden');
        btnResume.classList.remove('hidden');
        btnLap.disabled = true;
    });

    btnResume.addEventListener('click', () => {
        startTime = performance.now();
        timerInterval = requestAnimationFrame(updateTimer);
        
        // UI Updates
        stopwatchCircle.classList.add('running');
        btnResume.classList.add('hidden');
        btnPause.classList.remove('hidden');
        btnLap.disabled = false;
    });

    btnReset.addEventListener('click', () => {
        cancelAnimationFrame(timerInterval);
        timerInterval = null;
        elapsedTime = 0;
        updateDisplay(0);
        
        // UI Updates
        stopwatchCircle.classList.remove('running');
        btnStart.classList.remove('hidden');
        btnPause.classList.add('hidden');
        btnResume.classList.add('hidden');
        btnReset.classList.add('hidden');
        btnLap.disabled = true;
    });

    // Lap Functionality
    btnLap.addEventListener('click', () => {
        const currentElapsed = elapsedTime + (performance.now() - startTime);
        laps.unshift(currentElapsed); // Add to top
        renderLaps();
    });

    btnClearLaps.addEventListener('click', () => {
        laps = [];
        renderLaps();
    });

    function renderLaps() {
        if (laps.length === 0) {
            lapsList.innerHTML = '<div class="empty-state">No laps recorded yet</div>';
            btnClearLaps.classList.add('hidden');
            return;
        }

        btnClearLaps.classList.remove('hidden');
        lapsList.innerHTML = '';
        
        laps.forEach((lapTime, index) => {
            const lapNumber = laps.length - index;
            const formatted = formatTime(lapTime);
            const timeString = `${formatted.hours}:${formatted.minutes}:${formatted.seconds}:${formatted.milliseconds}`;
            
            const lapEl = document.createElement('div');
            lapEl.classList.add('lap-item');
            
            // Apply slide-up animation only to the newly added (top) item
            if (index === 0) {
                lapEl.style.animationDelay = '0ms';
            } else {
                lapEl.style.animation = 'none';
                lapEl.style.opacity = '1';
                lapEl.style.transform = 'translateY(0)';
            }

            lapEl.innerHTML = `
                <span class="lap-number">Lap ${lapNumber}</span>
                <span class="lap-time">${timeString}</span>
            `;
            lapsList.appendChild(lapEl);
        });
    }

    // Ripple Effect Logic for Buttons
    const buttons = document.querySelectorAll('.ripple');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            if(this.disabled) return;
            
            const rect = e.target.getBoundingClientRect();
            // Handle clicking child elements inside button like svg
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple-circle');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});
