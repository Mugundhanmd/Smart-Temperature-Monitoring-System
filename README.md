# 🌡️ Smart Temperature Monitoring System

![Arduino](https://img.shields.io/badge/-Arduino-00979D?style=for-the-badge&logo=Arduino&logoColor=white)
![ESP32](https://img.shields.io/badge/-ESP32-E7352C?style=for-the-badge&logo=espressif&logoColor=white)
![Wokwi](https://img.shields.io/badge/Simulator-Wokwi-blue?style=for-the-badge)
![ThingSpeak](https://img.shields.io/badge/-ThingSpeak-009ECA?style=for-the-badge)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)

> A comprehensive IoT-based environmental monitoring system with local LCD display, high-temperature alerts, and ThingSpeak cloud integration.

---

## ✨ Features
- **Real-Time Data Collection:** Reads temperature and humidity via the DHT22 sensor every 2 seconds.
- **Local Monitoring:** Alternate LCD display showing exact readings and status messages.
- **Alert System:** Visual (LEDs) and audio (Buzzer) alerts for high temperature thresholds (>35°C).
- **Cloud Analytics:** Automatically pushes IoT data over WiFi to a ThingSpeak channel every 15 seconds.
- **Fault Tolerance:** Built-in connection retry loops for persistent WiFi drops.

---

## 🛠️ Hardware Requirements

| Component | Specifications / Role |
|-----------|----------------------|
| **ESP32** | Main Microcontroller (WiFi Enabled) |
| **DHT22** | Digital Temperature & Humidity Sensor |
| **LCD 16x2** | I2C Display (Address 0x27) |
| **LED (Red)** | High temperature indicator |
| **LED (Green)** | Normal status indicator |
| **Buzzer** | Active buzzer for audio alerts |
| **Resistors** | 220Ω (x2) |

---

## 🚀 Setup & Execution

### 1. Run the Frontend Dashboard locally
We have built a premium, glassmorphic UI that pairs with the simulation. To bypass browser CORS security and view it smoothly:
1. Open up your Mac's Terminal.
2. Navigate to the project's frontend folder: `cd /path/to/smart-temp-monitor/frontend`
3. Launch a quick local web server by typing:
   ```bash
   python3 -m http.server 8000
   ```
4. Open your web browser and go to **`http://localhost:8000`**

*(Note: Ensure the Channel ID in the developer controls box matches your ThingSpeak channel!)*

### 2. Wokwi Simulation Setup
1. Go to [Wokwi.com](https://wokwi.com/) and create a new **ESP32** project.
2. Copy the contents of `circuit/diagram.json` into the `diagram.json` tab on Wokwi.
3. Open the `src/main.ino` file and copy its contents into Wokwi's `sketch.ino`.
4. Ensure the `wokwi.toml` dependencies file has the `DHT` and `LiquidCrystal_I2C` libraries if needed (Wokwi auto-manages basic ones).
5. Click **Play / Run Simulation**.

### 3. ThingSpeak Cloud Setup
1. Create a free account at [ThingSpeak](https://thingspeak.com/).
2. Create a **New Channel**.
   - Field 1: `Temperature` (Check the box)
   - Field 2: `Humidity` (Check the box)
3. Extremely Important: Go to **Sharing** and set the channel to **"Share channel view with everyone"** so the dashboard can read it!
4. Save the channel and navigate to the **API Keys** tab.
5. Copy the **Write API Key**.
6. Open `src/main.ino` and replace `YOUR_THINGSPEAK_API_KEY` with your copied key:
   ```cpp
   const String THINGSPEAK_API_KEY = "XYZ123456789"; 
   ```

---

## 📂 Folder Structure

```text
smart-temp-monitor/
├── src/
│   └── main.ino              ← Main ESP32 source code
├── circuit/
│   └── diagram.json          ← Wokwi circuit JSON file
├── frontend/                 ← Beautiful glassmorphic web dashboard
├── docs/
│   └── documentation.md      ← Full project documentation
├── assets/                   ← Media & Screenshots
├── README.md                 ← GitHub README (you are here)
└── wokwi.toml                ← Wokwi simulation config file
```

---

## 📸 Media & Screenshots

Here are snapshots of the environment running smoothly throughout the various interfaces:

<p align="center">
  <img src="assets/Screenshot%202026-04-08%20at%201.15.07%E2%80%AFAM.png" width="400" alt="Dashboard Interface" /> 
  <img src="assets/Screenshot%202026-04-08%20at%2012.37.44%E2%80%AFAM.png" width="400" alt="System View" />
</p>
<p align="center">
  <img src="assets/Screenshot%202026-04-08%20at%2012.38.06%E2%80%AFAM.png" width="400" alt="Data Streams" />
  <img src="assets/Screenshot%202026-04-08%20at%2012.46.09%E2%80%AFAM.png" width="400" alt="Metrics" />
</p>

---

## 🎥 Demo Video Script & Walkthrough

**(0–10s) Introduction**
* Visual: Show the full Wokwi circuit running and initialized successfully.
* Audio: "Welcome to the Smart Temperature Monitoring System. Our ESP32 is powered and connected to the WiFi network."

**(10–25s) Basic Readings**
* Visual: Zoom in on the DHT22 reading values. Zoom on the LCD alternately showing Temperature and Humidity, then the `Status: NORMAL` message.
* Audio: "The DHT22 reads environment data every two seconds. As you can see on the LCD, it alternates between exact values and overall status smoothly."

**(25–40s) High Temp Alert**
* Visual: Click the DHT22 in Wokwi, drag the slider above 35°C. The red LED immediately turns ON, the green LED turns OFF, the buzzer visibly pulses 3 times, and the LCD switches to `!! ALERT !! HIGH TEMP`.
* Audio: "When the temperature surges past 35 degrees, the system triggers severe alerts to ensure immediate intervention. The red LED and buzzer are activated."

**(40–55s) Cloud Connectivity**
* Visual: Switch browser tabs to the ThingSpeak dashboard showing live charts of temperature and humidity rising. 
* Audio: "Simultaneously, the ESP32 pushes these metrics out to the ThingSpeak cloud API every 15 seconds, creating live, globally accessible data visualizations."

**(55–60s) Project Structure**
* Visual: Briefly show the GitHub repository and source code structure.
* Audio: "All the source code and comprehensive documentations are open-source and easy to deploy. Thanks for watching."

---

## 📄 License

This project is licensed under the **MIT License**. See the system logs for full details. Build freely.
