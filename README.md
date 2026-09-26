# SIH 2026 Interactive Prototype & Technical Simulation

**SIH Problem Statement:** SIH26172  
**Project:** Low Latency and Efficient Voice Activator for Edge Devices  
**Team Name:** The Engineers  
**Presentation Link Target:** `INTERACTIVE PROTOTYPE / SIMULATION`

---

## 🌟 Overview

This repository contains the interactive, web-based simulation and technical prototype interface for **SIH26172: Low Latency and Efficient Voice Activator for Edge Devices**.

The website is designed specifically for judges and evaluators at **Smart India Hackathon 2026** to demonstrate the intended end-to-end working architecture of our proposed system in real-time.

### Key Architectural Concept
> **"Detect locally. Transmit selectively. Recognize remotely."**

Unlike traditional voice assistants that continuously stream raw audio 24/7 over the network to cloud servers, our proposed solution executes Voice Activity Detection (VAD) and INT8 quantized keyword spotting (DS-CNN via TensorFlow Lite Micro) **locally on the ESP32-S3 microcontroller**. 

Only upon local wake-word verification does the system open a full-duplex WebSocket connection to transmit post-wake voice command audio to a Remote ASR engine.

---

## 📐 System Pipeline Architecture

```text
INMP441 (Digital I2S Mic)
   ↓
ESP32-S3 (Edge MCU - Local Ring Buffer)
   ↓
VAD (Voice Activity Detection)
   ↓
MFCC / LOG-MEL (512-Point FFT Feature Extraction)
   ↓
INT8 DS-CNN (Quantized Keyword Spotting Model)
   ↓
WAKE WORD? (Local Decision Gate)
   ↓
TRIGGERED AUDIO (Selective Audio Ring Buffer)
   ↓
WEBSOCKET (On-Demand Transport Socket)
   ↓
REMOTE ASR (Cloud Speech Engine)
   ↓
TRANSCRIPTION ("Voice Command Received")
```

---

## 🚀 Features & Interactive Capabilities

1. **Automated End-to-End Simulation**:
   - Progressive visualization starting from local ambient listening, speech detection, FFT spectral feature extraction, INT8 DS-CNN inference, local wake verification, through to network gate unlocking and remote transcription.

2. **Visual Network Gateway Transition**:
   - Explicit visual indicator showing the network connection remaining **OFF / DISCONNECTED** during local listening, and unlocking **ONLY** after wake word verification.

3. **Manual Judge Demonstration Controls**:
   - Interactive step-by-step buttons (`Start Listening`, `Simulate Speech`, `Compute MFCC`, `Simulate Wake Word`, `Start Stream`, `Run ASR`) allowing evaluators to manually test individual pipeline stages.

4. **Real-Time Visualizer Canvases**:
   - Time-domain audio waveform visualizer.
   - Frequency-domain Log-Mel spectrogram canvas.
   - Neural network activation node visualizer.

5. **Interactive Component Architecture Explorer**:
   - Clickable hardware and software blocks with technical specification modals.

6. **Edge vs Cloud Paradigm Comparison**:
   - Visual comparison highlighting bandwidth, battery, and privacy benefits of local edge activation over continuous cloud streaming.

---

## 📁 Repository Structure

```text
/
├── index.html          # Core HTML structure & interactive components
├── style.css           # Custom dark cyber design system & animations
├── script.js           # Simulation engine, canvas renderers, & modal logic
├── assets/
│   ├── logo/           # Project logos and badges
│   └── icons/          # Technical vector icons
└── README.md           # Documentation & deployment guide
```

---

## 🛠️ Local Setup & Running

This project is built using pure **HTML5, CSS3, and Vanilla JavaScript** with **zero external framework dependencies**.

### Steps to Run Locally:
1. Clone or download this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/sih26172-voice-activator-simulation.git
   ```
2. Open `index.html` directly in any standard browser (Chrome, Firefox, Edge, Safari).
3. Alternatively, serve via a local static web server (e.g. Python):
   ```bash
   python -m http.server 8000
   ```
   Then navigate to `http://localhost:8000` in your browser.

---

## 🌐 Deploying to GitHub Pages

This project is fully static and ready for 1-click deployment on **GitHub Pages**:

1. Push your codebase to your GitHub repository.
2. Navigate to repository **Settings** → **Pages**.
3. Under **Build and deployment**:
   - **Source**: Select `Deploy from a branch`
   - **Branch**: Select `main` (or `master`) and folder `/ (root)`
4. Click **Save**.
5. Your interactive simulation will be live at:
   `https://<your-username>.github.io/<repository-name>/`

---

## ⚙️ Configuring Resource Links

In `script.js`, update the `LINKS` configuration object with your actual team URLs prior to presenting:

```javascript
const LINKS = {
    github: "https://github.com/YOUR_TEAM/YOUR_REPO",
    report: "https://drive.google.com/your-technical-report",
    demo: "https://youtube.com/your-demo-video",
    research: "https://arxiv.org/abs/your-paper",
    sih: "https://sih.gov.in/sih2026"
};
```

---

## ⚖️ Technical Accuracy & Transparency Statement

This web application represents a **visual simulation and technical workflow prototype** of the proposed HEY ISRO edge voice activator architecture for SIH 2026. All displayed metrics represent architectural hardware specifications rather than live hardware telemetry. ASR output is generated via the simulation engine and clearly identified with the `SIMULATED ASR OUTPUT` badge.

---

## 👥 Team Details

- **Problem Statement Code:** SIH26172
- **Problem Statement Title:** Low Latency and Efficient Voice Activator for Edge Devices
- **Team Name:** The Engineers
- **Event:** Smart India Hackathon 2026
