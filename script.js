class AirMusicPlayground {
    constructor() {
        this.hands = null;
        this.camera = null;
        this.audioContext = null;
        this.oscillators = {};
        this.gainNodes = {};
        this.isPlaying = false;
        this.currentFingers = [false, false, false, false, false];
        this.currentFingersRight = [false, false, false, false, false];
        this.volume = 0.5;
        
        // Escalas musicales (frecuencias en Hz)
        this.scales = {
            pentatonic: [261.63, 293.66, 329.63, 392.00, 440.00], // C, D, E, G, A
            major: [261.63, 293.66, 329.63, 349.23, 392.00], // C, D, E, F, G
            minor: [261.63, 293.66, 311.13, 349.23, 392.00], // C, D, Eb, F, G
            blues: [261.63, 311.13, 349.23, 369.99, 392.00]  // C, Eb, F, F#, G
        };
        
        // Escalas para mano derecha (octava más alta)
        this.scalesRight = {
            pentatonic: [523.25, 587.33, 659.25, 783.99, 880.00], // C5, D5, E5, G5, A5
            major: [523.25, 587.33, 659.25, 698.46, 783.99], // C5, D5, E5, F5, G5
            minor: [523.25, 587.33, 622.25, 698.46, 783.99], // C5, D5, Eb5, F5, G5
            blues: [523.25, 622.25, 698.46, 739.99, 783.99]  // C5, Eb5, F5, F#5, G5
        };
        
        this.currentScale = 'pentatonic';
        this.fingerNames = ['thumb', 'index', 'middle', 'ring', 'pinky'];
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeMediaPipe();
    }
    
    initializeElements() {
        this.videoElement = document.getElementById('input_video');
        this.canvasElement = document.getElementById('output_canvas');
        this.canvasCtx = this.canvasElement.getContext('2d');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumeValue = document.getElementById('volumeValue');
        this.noteDisplay = document.getElementById('noteDisplay');
        this.scaleSelect = document.getElementById('scaleSelect');
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startCamera());
        this.stopBtn.addEventListener('click', () => this.stopCamera());
        
        this.volumeSlider.addEventListener('input', (e) => {
            this.volume = e.target.value / 100;
            this.volumeValue.textContent = e.target.value + '%';
            this.updateVolume();
        });
        
        this.scaleSelect.addEventListener('change', (e) => {
            this.currentScale = e.target.value;
            this.updateNotesDisplay();
        });
    }
    
    initializeMediaPipe() {
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });
        
        this.hands.setOptions({
            maxNumHands: 2,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });
        
        this.hands.onResults((results) => this.onResults(results));
    }
    
    async startCamera() {
        try {
            // Inicializar Audio Context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Configurar cámara
            this.camera = new Camera(this.videoElement, {
                onFrame: async () => {
                    await this.hands.send({image: this.videoElement});
                },
                width: 640,
                height: 480
            });
            
            await this.camera.start();
            
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.isPlaying = true;
            
            console.log('Cámara iniciada correctamente');
        } catch (error) {
            console.error('Error al iniciar la cámara:', error);
            alert('Error al acceder a la cámara. Por favor, asegúrate de dar permisos.');
        }
    }
    
    stopCamera() {
        if (this.camera) {
            this.camera.stop();
        }
        
        this.stopAllNotes();
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.isPlaying = false;
        
        // Limpiar canvas
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        
        // Resetear indicadores
        this.currentFingers = [false, false, false, false, false];
        
        this.noteDisplay.textContent = 'Cámara detenida';
    }
    
    onResults(results) {
        // Limpiar canvas
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
        
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        
        // Dibujar imagen de video
        this.canvasCtx.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);
        
        if (results.multiHandLandmarks && results.multiHandedness) {
            // Resetear estados de dedos
            this.currentFingers = [false, false, false, false, false];
            this.currentFingersRight = [false, false, false, false, false];
            
            // Actualizar contador de manos detectadas
            const handsDetectedElement = document.getElementById('hands-detected');
            if (handsDetectedElement) {
                handsDetectedElement.textContent = results.multiHandLandmarks.length;
            }

            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
                const landmarks = results.multiHandLandmarks[i];
                const handedness = results.multiHandedness[i];
                const isRightHand = handedness.label === 'Right';
                
                // Dibujar landmarks de la mano
                this.drawHandLandmarks(landmarks);

                // Detectar dedos levantados para esta mano
                const fingersUp = this.detectFingersUp(landmarks);
                
                if (isRightHand) {
                    this.currentFingersRight = fingersUp;
                } else {
                    this.currentFingers = fingersUp;
                }
                
                this.playNotesForFingers(fingersUp, isRightHand);
            }

            // Actualizar display de notas
            this.updateNotesDisplay();
        } else {
            // No hay manos detectadas, resetear todo
            this.currentFingers = [false, false, false, false, false];
            this.currentFingersRight = [false, false, false, false, false];
            this.stopAllNotes();
            
            // Actualizar contador de manos
            const handsDetectedElement = document.getElementById('hands-detected');
            if (handsDetectedElement) {
                handsDetectedElement.textContent = '0';
            }
            
            this.updateNotesDisplay();
        }
        
        this.canvasCtx.restore();
    }
    
    drawHandLandmarks(landmarks) {
        // Dibujar conexiones de la mano
        drawConnectors(this.canvasCtx, landmarks, HAND_CONNECTIONS, {
            color: '#00FF00',
            lineWidth: 2
        });
        
        // Dibujar puntos de landmarks
        drawLandmarks(this.canvasCtx, landmarks, {
            color: '#FF0000',
            lineWidth: 1,
            radius: 3
        });
        
        // Dibujar círculos especiales en las puntas de los dedos
        const fingerTips = [4, 8, 12, 16, 20]; // Índices de las puntas de los dedos
        fingerTips.forEach((tipIndex, fingerIndex) => {
            const tip = landmarks[tipIndex];
            const x = tip.x * this.canvasElement.width;
            const y = tip.y * this.canvasElement.height;
            
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(x, y, 8, 0, 2 * Math.PI);
            this.canvasCtx.fillStyle = this.currentFingers[fingerIndex] ? '#FFD700' : '#FF6B6B';
            this.canvasCtx.fill();
            this.canvasCtx.strokeStyle = '#FFFFFF';
            this.canvasCtx.lineWidth = 2;
            this.canvasCtx.stroke();
        });
    }
    
    detectFingersUp(landmarks) {
        const fingersUp = [false, false, false, false, false];
        
        // Pulgar (comparar x en lugar de y debido a la orientación)
        if (landmarks[4].x > landmarks[3].x) {
            fingersUp[0] = true;
        }
        
        // Otros dedos (comparar y)
        const fingerTips = [8, 12, 16, 20];
        const fingerPips = [6, 10, 14, 18];
        
        for (let i = 0; i < fingerTips.length; i++) {
            if (landmarks[fingerTips[i]].y < landmarks[fingerPips[i]].y) {
                fingersUp[i + 1] = true;
            }
        }
        
        return fingersUp;
    }
    
    updateFingerStates(fingersUp) {
        this.currentFingers = fingersUp;
        this.updateNotesDisplay();
    }
    
    playNotesForFingers(fingersUp, isRightHand = false) {
        const scale = isRightHand ? this.scalesRight[this.currentScale] : this.scales[this.currentScale];
        const handPrefix = isRightHand ? 'right' : 'left';
        
        fingersUp.forEach((isUp, fingerIndex) => {
            const frequency = scale[fingerIndex];
            const oscillatorKey = `${handPrefix}_finger_${fingerIndex}`;
            
            if (isUp && !this.oscillators[oscillatorKey]) {
                // Iniciar nota
                this.startNote(frequency, oscillatorKey);
            } else if (!isUp && this.oscillators[oscillatorKey]) {
                // Detener nota
                this.stopNote(oscillatorKey);
            }
        });
    }
    
    startNote(frequency, key) {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.1, this.audioContext.currentTime + 0.1);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.start();
        
        this.oscillators[key] = oscillator;
        this.gainNodes[key] = gainNode;
    }
    
    stopNote(key) {
        if (this.oscillators[key]) {
            const gainNode = this.gainNodes[key];
            const oscillator = this.oscillators[key];
            
            gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.1);
            
            setTimeout(() => {
                oscillator.stop();
                delete this.oscillators[key];
                delete this.gainNodes[key];
            }, 100);
        }
    }
    
    stopAllNotes() {
        Object.keys(this.oscillators).forEach(key => {
            this.stopNote(key);
        });
    }
    
    updateVolume() {
        Object.values(this.gainNodes).forEach(gainNode => {
            gainNode.gain.setValueAtTime(this.volume * 0.1, this.audioContext.currentTime);
        });
    }
    
    updateNotesDisplay() {
        const activeNotes = [];
        
        // Agregar notas de mano izquierda
        this.currentFingers.forEach((isUp, index) => {
            if (isUp) {
                const frequency = this.scales[this.currentScale][index];
                const noteName = this.frequencyToNoteName(frequency);
                activeNotes.push(`L: ${noteName}`);
            }
        });
        
        // Agregar notas de mano derecha
        this.currentFingersRight.forEach((isUp, index) => {
            if (isUp) {
                const frequency = this.scalesRight[this.currentScale][index];
                const noteName = this.frequencyToNoteName(frequency);
                activeNotes.push(`R: ${noteName}`);
            }
        });
        
        const notesElement = document.getElementById('current-notes');
        if (notesElement) {
            notesElement.textContent = activeNotes.length > 0 ? activeNotes.join(', ') : 'Ninguna nota activa';
        }
    }
    
    frequencyToNoteName(frequency) {
        const noteNames = {
            261.63: 'C4',
            293.66: 'D4',
            329.63: 'E4',
            349.23: 'F4',
            392.00: 'G4',
            440.00: 'A4',
            311.13: 'Eb4',
            369.99: 'F#4'
        };
        
        return noteNames[frequency] || `${Math.round(frequency)}Hz`;
    }
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    const app = new AirMusicPlayground();
    console.log('Air Music Playground inicializado');
});