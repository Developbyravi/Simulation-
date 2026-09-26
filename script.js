/**
 * SIH26172 - LOW LATENCY AND EFFICIENT VOICE ACTIVATOR FOR EDGE DEVICES
 * Interactive Technical Prototype & Simulation Engine
 * Team: The Engineers
 */

// ==========================================
// 1. CONFIGURABLE PROJECT RESOURCE LINKS
// ==========================================
const LINKS = {
    github: "https://github.com/Developbyravi/Simulation-",
    report: "YOUR_REPORT_URL",
    demo: "YOUR_DEMO_VIDEO_URL",
    research: "YOUR_RESEARCH_URL",
    sih: "YOUR_SIH_URL"
};

// Component Technical Documentation Database for Interactive Modals
const COMPONENT_DETAILS = {
    inmp441: {
        title: "INMP441 Digital Microphone",
        icon: "🎙️",
        tag: "HARDWARE • SENSOR",
        desc: "The INMP441 is a high-performance, low-power, digital-output MEMS microphone with an integrated I2S interface.",
        bullets: [
            "Sample Rate: 16 kHz, 16-bit PCM mono audio stream",
            "Interface: Direct I2S digital output to ESP32-S3 (no analog ADC conversion noise)",
            "SNR: 61 dBA high signal-to-noise ratio for clear voice capture",
            "Operation: Continuous low-power local background acoustic sampling"
        ]
    },
    esp32s3: {
        title: "ESP32-S3 Edge Microcontroller",
        icon: "🔲",
        tag: "HARDWARE • EDGE MCU",
        desc: "Xtensa® 32-bit LX7 dual-core processor running up to 240 MHz with vector expansion instructions tailored for neural network vector math.",
        bullets: [
            "Hardware Acceleration: Vector instructions for accelerated SIMD DSP & Convolution math",
            "Memory Architecture: Internal SRAM + DMA ring buffers for zero-copy audio frame capture",
            "Power Efficiency: Low active power consumption suitable for edge deployment",
            "Role: Orchestrates local VAD, feature extraction, local INT8 inference, and selective network gate"
        ]
    },
    vad: {
        title: "Voice Activity Detection (VAD)",
        icon: "📈",
        tag: "DSP • LOCAL ALGORITHM",
        desc: "Low-complexity time-domain and frequency-domain energy thresholding algorithm to filter out silence and stationary background noise.",
        bullets: [
            "Function: Evaluates frame energy & zero-crossing rate before neural inference",
            "Power Optimization: Prevents running heavy neural inference during silence",
            "Frame Size: 20 ms windowing with 10 ms stride",
            "Output: Triggers downstream feature extraction only when voice spectrum is detected"
        ]
    },
    mfcc: {
        title: "MFCC / Log-Mel Feature Extractor",
        icon: "📊",
        tag: "DSP • FEATURE PIPELINE",
        desc: "Transforms raw time-domain PCM speech signals into compact 2D spatial-frequency matrices suited for 2D convolutional networks.",
        bullets: [
            "FFT Size: 512-point Fast Fourier Transform with Hanning windowing",
            "Filterbank: 40 triangular Mel-scale filters mapped to human auditory perception",
            "Outputs: Log-Mel Spectrograms or 10-13 Mel-Frequency Cepstral Coefficients (MFCCs)",
            "Temporal Depth: 1-second sliding context window (49 time frames x 40 mel bins)"
        ]
    },
    dscnn: {
        title: "INT8 DS-CNN (Keyword Spotting Model)",
        icon: "🧠",
        tag: "EDGE AI • QUANTIZED CNN",
        desc: "Depthwise Separable Convolutional Neural Network quantized to full INT8 precision for minimal footprint and low-latency inference on MCU.",
        bullets: [
            "Architecture: Depthwise Separable Convolutions (drastically reduces MAC operations)",
            "Quantization: Full integer INT8 quantization (weights & activations)",
            "Framework: TensorFlow Lite for Microcontrollers (TFLite Micro)",
            "Responsiveness: Performs local keyword classification in real-time on ESP32-S3"
        ]
    },
    wakeword: {
        title: "Wake Word Decision Gate",
        icon: "⚡",
        tag: "LOCAL LOGIC • THRESHOLD",
        desc: "Statistical posterior evaluation and confidence score smoothing to ensure robust wake word activation without false triggers.",
        bullets: [
            "Posterior Averaging: Softmax score smoothing over consecutive time windows",
            "Threshold Gate: Activates network transmit ONLY when confidence score crosses threshold",
            "Default State: Network hardware remains OFF/STANDBY during non-wake speech",
            "Core SIH Innovation: Local edge decision eliminates 24/7 continuous cloud streaming"
        ]
    },
    triggeredaudio: {
        title: "Triggered Audio Stream Manager",
        icon: "📦",
        tag: "SYSTEM • RING BUFFER",
        desc: "Ring buffer mechanism that buffers pre-wake audio frames and packages post-wake voice command PCM bytes for transmission.",
        bullets: [
            "Pre-roll Buffer: Holds ~500ms of pre-trigger audio so initial command syllable is not clipped",
            "Payload Framing: Formats PCM audio into WebSocket binary frames",
            "Stream Control: Automatically stops streaming when end-of-speech silence is detected"
        ]
    },
    websocket: {
        title: "WebSocket Transport Layer",
        icon: "🔌",
        tag: "NETWORK • TRANSPORT",
        desc: "Low-latency full-duplex TCP WebSocket connection established on-demand between ESP32-S3 and remote ASR server.",
        bullets: [
            "On-Demand Activation: Connection opens ONLY after local wake word signal",
            "Overhead: Minimal header framing compared to continuous HTTP POST requests",
            "Security: Secure TLS/WSS transport encryption",
            "Bandwidth Saving: 0 bytes transferred over network during local listening mode"
        ]
    },
    remoteasr: {
        title: "Remote ASR Engine",
        icon: "☁️",
        tag: "CLOUD • SPEECH RECOGNITION",
        desc: "Server-side high-parameter Automatic Speech Recognition engine decoding full natural speech into text transcripts.",
        bullets: [
            "Model Size: Full-parameter deep learning ASR (e.g. Whisper / Kaldi / DeepSpeech)",
            "Input: Receives streamed audio payload triggered post-wake word",
            "Output: Real-time textual command transcription returned to application listener",
            "Simulated Component: Demonstration output labeled explicitly as SIMULATED ASR OUTPUT"
        ]
    }
};

// Simulation State Tracking
const SIM_PHASES = {
    IDLE: 0,
    CAPTURING_AUDIO: 1,
    VAD_DETECTED: 2,
    EXTRACTING_FEATURES: 3,
    NN_INFERENCE: 4,
    WAKE_DETECTED: 5,
    STREAMING_AUDIO: 6,
    REMOTE_ASR: 7,
    TRANSCRIPTION_COMPLETE: 8
};

let currentPhase = SIM_PHASES.IDLE;
let isAutoRunning = false;
let autoTimer = null;
let simSpeed = 1.0;
let customTranscriptCommand = "Voice command received";

// Canvas Elements & Contexts
let mainWaveformCanvas, mainWaveformCtx;
let mainSpectrogramCanvas, mainSpectrogramCtx;
let nodeWaveformCanvas, nodeWaveformCtx;
let nodeSpectrogramCanvas, nodeSpectrogramCtx;
let nodeNnCanvas, nodeNnCtx;

// Animation Frame Request ID
let animFrameId = null;
let animTick = 0;

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    initCanvasVisualizers();
    initEventListeners();
    updateWiresPosition();
    setPhaseState(SIM_PHASES.IDLE);
    startAnimationLoop();

    // Re-draw connection lines on window resize
    window.addEventListener("resize", () => {
        updateWiresPosition();
    });
});

// Setup Canvases
function initCanvasVisualizers() {
    mainWaveformCanvas = document.getElementById("main-waveform-canvas");
    mainWaveformCtx = mainWaveformCanvas ? mainWaveformCanvas.getContext("2d") : null;

    mainSpectrogramCanvas = document.getElementById("main-spectrogram-canvas");
    mainSpectrogramCtx = mainSpectrogramCanvas ? mainSpectrogramCanvas.getContext("2d") : null;

    nodeWaveformCanvas = document.getElementById("waveform-canvas");
    nodeWaveformCtx = nodeWaveformCanvas ? nodeWaveformCanvas.getContext("2d") : null;

    nodeSpectrogramCanvas = document.getElementById("spectrogram-canvas");
    nodeSpectrogramCtx = nodeSpectrogramCanvas ? nodeSpectrogramCanvas.getContext("2d") : null;

    nodeNnCanvas = document.getElementById("nn-canvas");
    nodeNnCtx = nodeNnCanvas ? nodeNnCanvas.getContext("2d") : null;
}

// ==========================================
// EVENT LISTENERS & NAVIGATION
// ==========================================
function initEventListeners() {
    // Top Hero Buttons
    const startSimBtn = document.getElementById("start-simulation-btn");
    const navSimBtn = document.getElementById("nav-sim-btn");
    const viewArchBtn = document.getElementById("view-architecture-btn");
    const jumpManualBtn = document.getElementById("jump-manual-btn");

    if (startSimBtn) startSimBtn.addEventListener("click", () => {
        scrollToElement("simulation-workspace");
        startAutomatedSimulation();
    });
    if (navSimBtn) navSimBtn.addEventListener("click", () => {
        scrollToElement("simulation-workspace");
        startAutomatedSimulation();
    });
    if (viewArchBtn) viewArchBtn.addEventListener("click", () => scrollToElement("architecture"));
    if (jumpManualBtn) jumpManualBtn.addEventListener("click", () => scrollToElement("manual-demo-section"));

    // Simulation Control Bar
    const simPlayBtn = document.getElementById("sim-play-pause-btn");
    const simStepBtn = document.getElementById("sim-step-btn");
    const simResetBtn = document.getElementById("sim-reset-btn");
    const speedSelect = document.getElementById("speed-select");
    const modeAutoBtn = document.getElementById("mode-auto-btn");
    const modeManualBtn = document.getElementById("mode-manual-btn");

    if (simPlayBtn) simPlayBtn.addEventListener("click", toggleAutoRun);
    if (simStepBtn) simStepBtn.addEventListener("click", stepNextPhase);
    if (simResetBtn) simResetBtn.addEventListener("click", resetSimulation);
    if (speedSelect) speedSelect.addEventListener("change", (e) => {
        simSpeed = parseFloat(e.target.value);
    });

    if (modeAutoBtn) modeAutoBtn.addEventListener("click", () => {
        modeAutoBtn.classList.add("active");
        if (modeManualBtn) modeManualBtn.classList.remove("active");
        startAutomatedSimulation();
    });

    if (modeManualBtn) modeManualBtn.addEventListener("click", () => {
        if (modeManualBtn) modeManualBtn.classList.add("active");
        if (modeAutoBtn) modeAutoBtn.classList.remove("active");
        stopAutoRun();
        scrollToElement("manual-demo-section");
    });

    // Manual Demo Controls (Steps 1 to 6)
    const btnStep1 = document.getElementById("btn-step-1");
    const btnStep2 = document.getElementById("btn-step-2");
    const btnStep3 = document.getElementById("btn-step-3");
    const btnStep4 = document.getElementById("btn-step-4");
    const btnStep5 = document.getElementById("btn-step-5");
    const btnStep6 = document.getElementById("btn-step-6");
    const manualResetBtn = document.getElementById("manual-reset-btn");
    const applyCmdBtn = document.getElementById("apply-command-btn");
    const cmdSelect = document.getElementById("custom-wake-command");

    if (btnStep1) btnStep1.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.IDLE); updateManualActiveBtn(btnStep1); });
    if (btnStep2) btnStep2.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.VAD_DETECTED); updateManualActiveBtn(btnStep2); });
    if (btnStep3) btnStep3.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.EXTRACTING_FEATURES); updateManualActiveBtn(btnStep3); });
    if (btnStep4) btnStep4.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.WAKE_DETECTED); updateManualActiveBtn(btnStep4); });
    if (btnStep5) btnStep5.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.STREAMING_AUDIO); updateManualActiveBtn(btnStep5); });
    if (btnStep6) btnStep6.addEventListener("click", () => { stopAutoRun(); setPhaseState(SIM_PHASES.TRANSCRIPTION_COMPLETE); updateManualActiveBtn(btnStep6); });
    if (manualResetBtn) manualResetBtn.addEventListener("click", () => { stopAutoRun(); resetSimulation(); updateManualActiveBtn(btnStep1); });

    if (applyCmdBtn && cmdSelect) {
        applyCmdBtn.addEventListener("click", () => {
            customTranscriptCommand = cmdSelect.value;
            const telemCmd = document.getElementById("telem-command-text");
            if (telemCmd) telemCmd.textContent = `"${customTranscriptCommand}"`;
            if (currentPhase === SIM_PHASES.TRANSCRIPTION_COMPLETE) {
                renderTranscriptOutput();
            }
        });
    }

    // Modal Triggers for Clickable Architecture Blocks
    document.querySelectorAll("[data-arch], [data-node]").forEach(el => {
        el.addEventListener("click", () => {
            const key = el.getAttribute("data-arch") || el.getAttribute("data-node");
            openComponentModal(key);
        });
    });

    const modalCloseBtn = document.getElementById("modal-close-btn");
    const modalOkBtn = document.getElementById("modal-ok-btn");
    const modalOverlay = document.getElementById("arch-modal");

    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
    if (modalOkBtn) modalOkBtn.addEventListener("click", closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    // Configurable Project Links
    document.querySelectorAll(".proj-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const key = link.getAttribute("data-link-key");
            const targetUrl = LINKS[key];
            if (!targetUrl || targetUrl.startsWith("YOUR_")) {
                alert(`Placeholder Link: [${key.toUpperCase()}]\n\nTo configure, update the LINKS object in script.js with your actual URL.`);
            } else {
                window.open(targetUrl, "_blank");
            }
        });
    });
}

function scrollToElement(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => updateWiresPosition(), 300);
        setTimeout(() => updateWiresPosition(), 700);
    }
}

function updateManualActiveBtn(activeBtn) {
    document.querySelectorAll(".manual-step-btn").forEach(b => b.classList.remove("active-step"));
    if (activeBtn) activeBtn.classList.add("active-step");
}

// ==========================================
// MODAL CONTROLLER
// ==========================================
function openComponentModal(key) {
    const data = COMPONENT_DETAILS[key] || COMPONENT_DETAILS["esp32s3"];
    const modal = document.getElementById("arch-modal");
    const modalIcon = document.getElementById("modal-icon");
    const modalTitle = document.getElementById("modal-title");
    const modalTag = document.getElementById("modal-tag");
    const modalBody = document.getElementById("modal-body");

    if (!modal) return;

    if (modalIcon) modalIcon.textContent = data.icon;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalTag) modalTag.textContent = data.tag;

    let html = `<p>${data.desc}</p>`;
    if (data.bullets && data.bullets.length > 0) {
        html += `<ul>`;
        data.bullets.forEach(b => {
            html += `<li>${b}</li>`;
        });
        html += `</ul>`;
    }

    if (modalBody) modalBody.innerHTML = html;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
    const modal = document.getElementById("arch-modal");
    if (modal) {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }
}

// ==========================================
// SIMULATION ENGINE & STATE MACHINE
// ==========================================
function startAutomatedSimulation() {
    stopAutoRun();
    isAutoRunning = true;
    updatePlayPauseUI();
    setPhaseState(SIM_PHASES.IDLE);
    // Immediately step to Capturing Audio phase for instant responsiveness
    stepNextPhase();
    runAutoSequence();
}

function stopAutoRun() {
    isAutoRunning = false;
    if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
    }
    updatePlayPauseUI();
}

function toggleAutoRun() {
    if (isAutoRunning) {
        stopAutoRun();
    } else {
        startAutomatedSimulation();
    }
}

function updatePlayPauseUI() {
    const icon = document.getElementById("play-icon");
    const text = document.getElementById("play-text");
    if (icon) icon.textContent = isAutoRunning ? "⏸" : "▶";
    if (text) text.textContent = isAutoRunning ? "Pause" : "Auto Run";
}

function runAutoSequence() {
    if (!isAutoRunning) return;

    const baseDelay = 1600 / simSpeed;

    autoTimer = setTimeout(() => {
        if (!isAutoRunning) return;
        stepNextPhase();

        if (currentPhase !== SIM_PHASES.TRANSCRIPTION_COMPLETE) {
            runAutoSequence();
        } else {
            // Reached end of simulation sequence
            stopAutoRun();
        }
    }, baseDelay);
}

function stepNextPhase() {
    let next = currentPhase + 1;
    if (next > SIM_PHASES.TRANSCRIPTION_COMPLETE) {
        next = SIM_PHASES.IDLE;
    }
    setPhaseState(next);
}

function resetSimulation() {
    stopAutoRun();
    setPhaseState(SIM_PHASES.IDLE);
}

// Master State Handler
function setPhaseState(phase) {
    currentPhase = phase;

    const phaseDisplay = document.getElementById("current-phase-display");
    const telemLocal = document.getElementById("telem-local-state");
    const telemNet = document.getElementById("telem-net-state");
    const stepTitle = document.getElementById("step-title");
    const stepDesc = document.getElementById("step-desc");

    // Clear active nodes
    document.querySelectorAll(".node-card").forEach(node => {
        node.classList.remove("active-node", "wake-triggered", "network-unlocked");
    });

    const gateBanner = document.getElementById("network-gate-banner");
    const gateIcon = document.getElementById("gate-icon");
    const gateTitle = document.getElementById("gate-title");
    const gateSubtitle = document.getElementById("gate-subtitle");
    const gateBadge = document.getElementById("gate-badge");
    const wakeDecisionBadge = document.getElementById("wake-decision-badge");
    const wsPill = document.getElementById("ws-pill-status");
    const telemBufferBar = document.getElementById("telem-buffer-bar");
    const telemBufferText = document.getElementById("telem-buffer-text");
    const bufferProgressBar = document.getElementById("buffer-progress-bar");

    // Status texts
    const statusMic = document.getElementById("status-mic");
    const statusEsp = document.getElementById("status-esp");
    const statusVad = document.getElementById("status-vad");
    const statusMfcc = document.getElementById("status-mfcc");
    const statusNn = document.getElementById("status-nn");
    const statusWake = document.getElementById("status-wake");
    const statusTrigger = document.getElementById("status-trigger");
    const statusWs = document.getElementById("status-ws");
    const statusAsr = document.getElementById("status-asr");
    const statusTranscription = document.getElementById("status-transcription");

    switch (phase) {
        case SIM_PHASES.IDLE:
            if (phaseDisplay) phaseDisplay.textContent = "IDLE - LOCAL LISTENING";
            if (stepTitle) stepTitle.textContent = "1. Local Listening (Idle)";
            if (stepDesc) stepDesc.textContent = "ESP32-S3 continuously samples audio via the INMP441 I2S microphone. Continuous audio is processed completely on-device. Network stream remains OFF.";
            
            highlightNodes(["node-mic", "node-esp", "node-vad"]);
            if (statusMic) statusMic.textContent = "Capturing 16kHz PCM";
            if (statusVad) statusVad.textContent = "Silence / Background Noise";
            if (statusWake) statusWake.textContent = "Standby";
            if (wakeDecisionBadge) wakeDecisionBadge.textContent = "PENDING";
            
            // Network OFF
            if (gateBanner) gateBanner.classList.remove("active-gateway");
            if (gateIcon) gateIcon.textContent = "🔒";
            if (gateTitle) gateTitle.textContent = "NETWORK GATEWAY: DISCONNECTED (OFF)";
            if (gateSubtitle) gateSubtitle.textContent = "Zero data sent over network during continuous local listening.";
            if (gateBadge) gateBadge.textContent = "LOCAL ONLY MODE";
            if (wsPill) wsPill.textContent = "GATE CLOSED";
            if (telemNet) { telemNet.textContent = "OFF (GATED)"; telemNet.className = "telem-status-badge status-off"; }
            if (telemLocal) { telemLocal.textContent = "ACTIVE"; telemLocal.className = "telem-status-badge status-active"; }
            if (telemBufferBar) telemBufferBar.style.width = "0%";
            if (telemBufferText) telemBufferText.textContent = "0 / 1.5s";
            if (bufferProgressBar) bufferProgressBar.style.width = "0%";
            setWiresActive(false);
            logTerminal("> System listening locally. Network streaming: OFF.");
            break;

        case SIM_PHASES.CAPTURING_AUDIO:
            if (phaseDisplay) phaseDisplay.textContent = "INMP441 - CAPTURING SPEECH AUDIO";
            if (stepTitle) stepTitle.textContent = "2. Audio Frame Capture";
            if (stepDesc) stepDesc.textContent = "Acoustic speech wave picked up by INMP441 MEMS element and transferred via I2S DMA directly to ESP32-S3 ring buffer.";
            highlightNodes(["node-mic", "node-esp"]);
            if (statusMic) statusMic.textContent = "Speech Acoustic Wave";
            if (statusEsp) statusEsp.textContent = "DMA Ring Buffering";
            logTerminal("> Audio frame captured via I2S DMA.");
            break;

        case SIM_PHASES.VAD_DETECTED:
            if (phaseDisplay) phaseDisplay.textContent = "VAD - SPEECH ACTIVITY DETECTED";
            if (stepTitle) stepTitle.textContent = "3. Voice Activity Detection";
            if (stepDesc) stepDesc.textContent = "VAD algorithm measures frame spectral energy. Speech frame detected above ambient noise threshold!";
            highlightNodes(["node-vad"]);
            if (statusVad) statusVad.textContent = "SPEECH DETECTED ⚡";
            setVadBar(85);
            logTerminal("> VAD: Voice activity frame detected. Triggering Feature Extraction.");
            break;

        case SIM_PHASES.EXTRACTING_FEATURES:
            if (phaseDisplay) phaseDisplay.textContent = "DSP - EXTRACTING MFCC / LOG-MEL";
            if (stepTitle) stepTitle.textContent = "4. Spectrogram Feature Extraction";
            if (stepDesc) stepDesc.textContent = "ESP32-S3 computes 512-point FFT Hanning window transformation and maps spectral magnitude into 40 Log-Mel filterbank channels.";
            highlightNodes(["node-mfcc"]);
            if (statusMfcc) statusMfcc.textContent = "Computing 512-Pt FFT";
            logTerminal("> DSP: 512-point FFT window calculated. Log-Mel spectrogram generated.");
            break;

        case SIM_PHASES.NN_INFERENCE:
            if (phaseDisplay) phaseDisplay.textContent = "INT8 DS-CNN - RUNNING INFERENCE";
            if (stepTitle) stepTitle.textContent = "5. INT8 DS-CNN Local Inference";
            if (stepDesc) stepDesc.textContent = "TensorFlow Lite Micro runs quantized depthwise separable convolution layers on the ESP32-S3 vector engine.";
            highlightNodes(["node-nn"]);
            if (statusNn) statusNn.textContent = "TFLite INT8 Inference...";
            logTerminal("> INT8 DS-CNN: Executing depthwise separable convolution layers on ESP32-S3...");
            break;

        case SIM_PHASES.WAKE_DETECTED:
            if (phaseDisplay) phaseDisplay.textContent = "⚡ WAKE WORD DETECTED!";
            if (stepTitle) stepTitle.textContent = "6. Local Wake Word Verification";
            if (stepDesc) stepDesc.textContent = "Model confidence score > threshold! Local wake word verified! Triggering immediate network gateway activation.";
            const wakeNode = document.getElementById("node-wake");
            if (wakeNode) wakeNode.classList.add("active-node", "wake-triggered");
            if (statusWake) statusWake.textContent = "MATCH CONFIRMED ⚡";
            if (wakeDecisionBadge) wakeDecisionBadge.textContent = "✓ WAKE WORD MATCH";
            logTerminal("> WAKE DECISION: Wake word score crossed threshold! UNLOCKING NETWORK GATEWAY.");
            break;

        case SIM_PHASES.STREAMING_AUDIO:
            if (phaseDisplay) phaseDisplay.textContent = "NETWORK GATE OPEN - STREAMING AUDIO";
            if (stepTitle) stepTitle.textContent = "7. Selective Triggered Audio Stream";
            if (stepDesc) stepDesc.textContent = "THIS IS THE CORE INNOVATION: Network gateway unlocks ONLY after wake event. WebSocket opens and streams PCM payload to Remote ASR.";
            highlightNodes(["node-trigger", "node-ws"]);
            unlockNetworkNodes();
            
            // Network ON
            if (gateBanner) gateBanner.classList.add("active-gateway");
            if (gateIcon) gateIcon.textContent = "🔓";
            if (gateTitle) gateTitle.textContent = "NETWORK GATEWAY: UNLOCKED & STREAMING";
            if (gateSubtitle) gateSubtitle.textContent = "WebSocket connected! Streaming post-wake audio payload to Remote ASR.";
            if (gateBadge) gateBadge.textContent = "WEBSOCKET ACTIVE";
            if (wsPill) wsPill.textContent = "CONNECTED (WS)";
            if (telemNet) { telemNet.textContent = "ACTIVE STREAMING"; telemNet.className = "telem-status-badge status-active"; }
            if (telemBufferBar) telemBufferBar.style.width = "100%";
            if (telemBufferText) telemBufferText.textContent = "1.5s / 1.5s Streamed";
            if (bufferProgressBar) bufferProgressBar.style.width = "100%";
            setWiresActive(true);
            logTerminal("> WEBSOCKET: Connection established. Streaming post-wake audio buffer...");
            break;

        case SIM_PHASES.REMOTE_ASR:
            if (phaseDisplay) phaseDisplay.textContent = "REMOTE ASR - PROCESSING STREAM";
            if (stepTitle) stepTitle.textContent = "8. Remote Speech Recognition";
            if (stepDesc) stepDesc.textContent = "Remote ASR server receives audio packet stream via WebSocket and decodes full acoustic phrase.";
            highlightNodes(["node-asr"]);
            unlockNetworkNodes();
            if (statusAsr) statusAsr.textContent = "Decoding Streamed Speech...";
            logTerminal("> REMOTE ASR: Receiving audio stream. Decoding sentence semantics...");
            break;

        case SIM_PHASES.TRANSCRIPTION_COMPLETE:
            if (phaseDisplay) phaseDisplay.textContent = "TRANSCRIPTION RECEIVED";
            if (stepTitle) stepTitle.textContent = "9. Transcription Output";
            if (stepDesc) stepDesc.textContent = "Decoded command transcript returned from remote ASR server. System ready for next command.";
            highlightNodes(["node-transcription"]);
            unlockNetworkNodes();
            if (statusTranscription) statusTranscription.textContent = "Transcript Ready";
            renderTranscriptOutput();
            logTerminal(`> TRANSCRIPTION COMPLETE: "${customTranscriptCommand}"`);
            break;
    }

    updateWiresPosition();
}

function highlightNodes(nodeIds) {
    nodeIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add("active-node");
    });
}

function unlockNetworkNodes() {
    document.querySelectorAll(".node-network-group").forEach(n => {
        n.classList.add("network-unlocked");
    });

    const netArrow = document.getElementById("network-arrow");
    if (netArrow) netArrow.classList.add("unlocked");
}

function setVadBar(percent) {
    const vadBar = document.getElementById("vad-level-bar");
    if (vadBar) vadBar.style.width = `${percent}%`;
}

function renderTranscriptOutput() {
    const mini = document.getElementById("mini-transcript");
    if (mini) mini.textContent = `"${customTranscriptCommand}"`;

    logTerminal(`\n=========================================\n[SIMULATED ASR OUTPUT]:\n"${customTranscriptCommand}"\n=========================================`);
}

function logTerminal(msg) {
    const term = document.getElementById("terminal-output-text");
    if (term) {
        term.innerHTML += `<br>${msg}`;
        const parent = document.getElementById("sim-terminal-box");
        if (parent) parent.scrollTop = parent.scrollHeight;
    }
}

// ==========================================
// DYNAMIC SVG CONNECTORS SETUP
// ==========================================
function updateWiresPosition() {
    const wrapper = document.getElementById("nodes-flow-wrapper");
    if (!wrapper) return;

    const wrapperRect = wrapper.getBoundingClientRect();

    const connections = [
        { from: "node-mic", to: "node-esp", wireId: "wire-1" },
        { from: "node-esp", to: "node-vad", wireId: "wire-2" },
        { from: "node-vad", to: "node-mfcc", wireId: "wire-3" },
        { from: "node-mfcc", to: "node-nn", wireId: "wire-4" },
        { from: "node-nn", to: "node-wake", wireId: "wire-5" },
        { from: "node-wake", to: "node-trigger", wireId: "wire-6" },
        { from: "node-trigger", to: "node-ws", wireId: "wire-7" },
        { from: "node-ws", to: "node-asr", wireId: "wire-8" }
    ];

    connections.forEach(conn => {
        const fromEl = document.getElementById(conn.from);
        const toEl = document.getElementById(conn.to);
        const wireEl = document.getElementById(conn.wireId);

        if (fromEl && toEl && wireEl) {
            const fRect = fromEl.getBoundingClientRect();
            const tRect = toEl.getBoundingClientRect();

            const x1 = fRect.right - wrapperRect.left;
            const y1 = fRect.top + fRect.height / 2 - wrapperRect.top;

            const x2 = tRect.left - wrapperRect.left;
            const y2 = tRect.top + tRect.height / 2 - wrapperRect.top;

            const dx = (x2 - x1) / 2;
            const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
            wireEl.setAttribute("d", pathD);
        }
    });
}

function setWiresActive(isNetworkActive) {
    document.querySelectorAll(".wire-path").forEach((w, idx) => {
        if (idx < 5) {
            w.classList.add("active");
        } else {
            if (isNetworkActive) {
                w.classList.add("active");
            } else {
                w.classList.remove("active");
            }
        }
    });
}

// ==========================================
// ANIMATION CANVAS LOOP (WAVEFORM & SPECTROGRAM)
// ==========================================
function startAnimationLoop() {
    function animate() {
        animTick++;

        drawWaveforms(animTick);
        drawSpectrograms(animTick);
        drawNnCanvas(animTick);

        animFrameId = requestAnimationFrame(animate);
    }
    animate();
}

function drawWaveforms(tick) {
    const isSpeechPhase = (currentPhase >= SIM_PHASES.CAPTURING_AUDIO && currentPhase <= SIM_PHASES.STREAMING_AUDIO);
    
    // Main Waveform
    if (mainWaveformCtx && mainWaveformCanvas) {
        const w = mainWaveformCanvas.width;
        const h = mainWaveformCanvas.height;
        mainWaveformCtx.clearRect(0, 0, w, h);

        mainWaveformCtx.beginPath();
        mainWaveformCtx.lineWidth = 2;
        mainWaveformCtx.strokeStyle = isSpeechPhase ? "#00ff9d" : "#00f0ff";

        const sliceWidth = w / 100;
        let x = 0;

        for (let i = 0; i < 100; i++) {
            const amp = isSpeechPhase ? 25 : 6;
            const freq = isSpeechPhase ? 0.15 : 0.05;
            const noise = (Math.random() - 0.5) * (isSpeechPhase ? 12 : 3);
            const y = h / 2 + Math.sin(i * freq + tick * 0.1) * amp + noise;

            if (i === 0) mainWaveformCtx.moveTo(x, y);
            else mainWaveformCtx.lineTo(x, y);

            x += sliceWidth;
        }
        mainWaveformCtx.stroke();
    }

    // Mini Node Waveform
    if (nodeWaveformCtx && nodeWaveformCanvas) {
        const w = nodeWaveformCanvas.width;
        const h = nodeWaveformCanvas.height;
        nodeWaveformCtx.clearRect(0, 0, w, h);

        nodeWaveformCtx.beginPath();
        nodeWaveformCtx.lineWidth = 1.5;
        nodeWaveformCtx.strokeStyle = "#00f0ff";

        const sliceWidth = w / 40;
        let x = 0;

        for (let i = 0; i < 40; i++) {
            const amp = isSpeechPhase ? 12 : 3;
            const y = h / 2 + Math.sin(i * 0.2 + tick * 0.12) * amp;
            if (i === 0) nodeWaveformCtx.moveTo(x, y);
            else nodeWaveformCtx.lineTo(x, y);
            x += sliceWidth;
        }
        nodeWaveformCtx.stroke();
    }
}

function drawSpectrograms(tick) {
    const isActive = (currentPhase >= SIM_PHASES.EXTRACTING_FEATURES);

    // Main Spectrogram
    if (mainSpectrogramCtx && mainSpectrogramCanvas) {
        const w = mainSpectrogramCanvas.width;
        const h = mainSpectrogramCanvas.height;
        mainSpectrogramCtx.clearRect(0, 0, w, h);

        const cols = 32;
        const colWidth = w / cols;

        for (let i = 0; i < cols; i++) {
            const numBins = 8;
            const binHeight = h / numBins;

            for (let j = 0; j < numBins; j++) {
                const val = isActive ? 
                    (Math.sin((i + tick * 0.2) * 0.3) + Math.cos(j * 0.5) + 2) / 4 : 
                    Math.random() * 0.2;

                const hue = 180 + val * 120; // Cyan to Magenta
                mainSpectrogramCtx.fillStyle = `hsla(${hue}, 100%, 50%, ${val})`;
                mainSpectrogramCtx.fillRect(i * colWidth, h - (j + 1) * binHeight, colWidth - 1, binHeight - 1);
            }
        }
    }

    // Node Mini Spectrogram
    if (nodeSpectrogramCtx && nodeSpectrogramCanvas) {
        const w = nodeSpectrogramCanvas.width;
        const h = nodeSpectrogramCanvas.height;
        nodeSpectrogramCtx.clearRect(0, 0, w, h);

        const cols = 16;
        const colWidth = w / cols;
        for (let i = 0; i < cols; i++) {
            const heightFactor = isActive ? (Math.sin(i * 0.4 + tick * 0.15) + 1.2) / 2.2 : 0.15;
            const barH = heightFactor * (h - 4);
            nodeSpectrogramCtx.fillStyle = isActive ? "#00f0ff" : "#304560";
            nodeSpectrogramCtx.fillRect(i * colWidth, h - barH, colWidth - 2, barH);
        }
    }
}

function drawNnCanvas(tick) {
    if (!nodeNnCtx || !nodeNnCanvas) return;
    const w = nodeNnCanvas.width;
    const h = nodeNnCanvas.height;
    nodeNnCtx.clearRect(0, 0, w, h);

    const isActive = (currentPhase >= SIM_PHASES.NN_INFERENCE);

    // 3 layers of mini nodes
    const layers = [
        [{x: 20, y: 10}, {x: 20, y: 20}, {x: 20, y: 30}],
        [{x: 80, y: 8}, {x: 80, y: 20}, {x: 80, y: 32}],
        [{x: 140, y: 15}, {x: 140, y: 25}]
    ];

    // Draw connection lines
    nodeNnCtx.lineWidth = 1;
    for (let l = 0; l < layers.length - 1; l++) {
        for (let n1 of layers[l]) {
            for (let n2 of layers[l+1]) {
                nodeNnCtx.strokeStyle = isActive ? "rgba(0, 240, 255, 0.4)" : "rgba(255, 255, 255, 0.1)";
                nodeNnCtx.beginPath();
                nodeNnCtx.moveTo(n1.x, n1.y);
                nodeNnCtx.lineTo(n2.x, n2.y);
                nodeNnCtx.stroke();
            }
        }
    }

    // Draw node dots
    for (let l = 0; l < layers.length; l++) {
        for (let n of layers[l]) {
            nodeNnCtx.beginPath();
            nodeNnCtx.arc(n.x, n.y, 3, 0, Math.PI * 2);
            nodeNnCtx.fillStyle = isActive ? "#d946ef" : "#50647c";
            nodeNnCtx.fill();
        }
    }
}
