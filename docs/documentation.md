# Smart Temperature Monitoring System
**Comprehensive Engineering Documentation**

---

## 1. Project Title & Abstract
**Smart IoT Environmental Monitoring and Alert System**

Monitoring environmental parameters has become paramount in industrial, agricultural, and server-room ecosystems. This project presents a Smart Temperature Monitoring System built around the robust ESP32 microcontroller. The system accurately processes real-time thermal conditions through a DHT22 sensor, visually presents data locally utilizing an I2C LCD interface, and implements a multi-tier alert mechanism including LED indicators and a piezo buzzer. In addition to local processing, the edge device transmits metric streams to the ThingSpeak Cloud Platform over WiFi every 15 seconds via HTTP REST commands. The comprehensive design successfully bridges the gap between hardware-level sensory data and remote cloud monitoring capabilities.

---

## 2. Objectives
1. **Real-time Sensory Analysis:** Precisely sample and translate localized temperature and humidity parameters every 2 seconds.
2. **Dynamic Local Visualization:** Seamlessly supply alternating visual data (exact metrics vs. system status) to local operators through a 16x2 I2C Display.
3. **Threshold-based Alerting Mechanism:** Execute immediate, hardware-level warnings (Red LED & Buzzer) when surrounding extremes (> 35°C) are detected.
4. **Cloud Database Integration:** Establish a stable internet connection for uploading telemetric data points to an online ThingSpeak dashboard for historical analysis.
5. **System Resiliency & Error Management:** Handle WiFi disconnection gracefully with robust built-in reconnect protocols and sensor anomaly handlers.

---

## 3. Components List

| Component | Quantity | Specifications | Role |
| :--- | :--- | :--- | :--- |
| **ESP32 DevKit V1** | 1 | 32-bit MCU, 2.4 GHz Wi-Fi | Central processing unit, WiFi handler |
| **DHT22** | 1 | -40 to 80°C range, ±0.5°C accuracy | Main thermal & humidity data collection |
| **16x2 LCD Display**| 1 | I2C controlled, Address 0x27 | Local human-machine interface (HMI) |
| **Red LED** | 1 | Standard 5mm | Visual alarm for High Temperature |
| **Green LED** | 1 | Standard 5mm | Visual indicator for System Normal |
| **Active Buzzer** | 1 | 5V Piezoelectric | Audible alerting output |
| **Resistors** | 2 | 220 Ω | Current-limiting mechanism for LEDs |
| **Jumper Wires** | -- | Male-to-Male (Wokwi) | Establishing component circuit links |

---

## 4. Circuit Diagram Description
The ESP32 acts as the central hub.
- The **DHT22** relies on full VCC (3.3V) and Ground, with its main data pin wired to ESP32 **GPIO 4**. 
- The **16x2 LCD** receives 5V (VIN) and Ground. Its I2C communication pathways—SDA and SCL—connect to the hardware I2C pins of the ESP32 (**GPIO 21** and **GPIO 22**, respectively). 
- The Alert peripherals are straightforward: The **Red LED** bridges via a 220Ω resistor to **GPIO 26**, while the **Green LED** routes via another 220Ω resistor to **GPIO 27**. Given the ESP32 outputs 3.3V, these limiters ensure the diodes don't burn out physically. 
- Finally, the positive lead of the **Buzzer** reaches **GPIO 25**, tying the remaining terminal to system Ground.

---

## 5. System Architecture
**Data Flow Layering:**
`[Environment] ➔ Sensor (DHT22) ➔ Microcontroller (ESP32) ➔ Outputs {Local LCD, Actuators, Cloud}`

1. **Sensing Layer:** The DHT22 reads physical quantities, providing them as digital bits over a one-wire proprietary protocol to the edge node.
2. **Processing Layer:** The ESP32 parses this raw data, scaling it into °C, °F, and %. It then checks this data against the pre-programmed safety thresholds.
3. **Actuation & Local Interface Layer:** Using GPIO thresholds and I2C commands, the ESP32 writes updates directly onto the LCD, and toggles voltages for the LEDs/Buzzer based on conditions.
4. **Cloud Network Layer:** Through the embedded WiFi controller, HTTP GET requests embed the variables into the URI string, depositing data safely into ThingSpeak's RESTful architecture.

---

## 6. Source Code Explanation
The C++ script runs systematically:
- `setup()`: Instantiates the Serial monitor, toggles pinModes appropriately for the LEDs/Buzzer. Initializes the standard `dht` object and boots the I2C LCD. Immediately searches and attaches to the "Wokwi-GUEST" network.
- `loop()`: Replaces the `delay()` halting-function with `millis()` tracking to ensure multitasking. It evaluates 2-second, 3-second, and 15-second intervals.
- `readSensors()`: Requests standard metrics. If an internal anomaly interrupts data from DHT22, it sets a global `sensorError` flag to prevent garbage data propagation.
- `checkAlerts()`: Implements the `if/else if/else` logic tree. Temperature above 35.0 triggers `digitalWrite(PIN_RED_LED, HIGH)`, mutes green, and loops a `tone()` 3 times.
- `updateLCD()`: Using a boolean toggle, this switches screens. State 1 shows standard values, State 2 overlays "!! ALERT !!", "NORMAL", or "LOW WARNING". 
- `sendToCloud()`: Constructs a formatted URL using the `THINGSPEAK_API_KEY` and calls `http.GET()`. Monitors the internal payload delivery through standard `HTTP 200` type responses.

---

## 7. Cloud Integration Steps (ThingSpeak)
1. **Account Creation:** Use an email to activate a new ThingSpeak environment.
2. **Channel Setup:** Create a new channel titled "ESP32 Temp Data". Select Checkbox 1 and name it "Temperature". Select Checkbox 2 and name it "Humidity".
3. **API Retrieval:** Click the **API Keys** tab. Under "Write API Key", copy the 16-character alphanumeric code.
4. **Endpoint Integration:** Apply this key into the ESP32 code global variables. As long as Wokwi is connected to `Wokwi-GUEST` (Wokwi's bridged virtual network), ThingSpeak will receive data fields as `field1` and `field2`.

*(Note: Provide screenshots of your newly generated ThingSpeak graphs here).*

---

## 8. Results & Output Descriptions
- **Serial Monitor**: Continually outputs parsed data logs: `[14s] Temp: 37.5C | Humidity: 88.0% | Status: HIGH TEMP`.
- **LCD Rendering**: Clean strings showing exact °C/°F variables alternate smoothly with clear system statuses.
- **Actuation Validation**: The LEDs and buzzer synchronize perfectly to the simulated temperature bar inside Wokwi.
- **ThingSpeak Chart**: Visually draws precise interpolation lines.
- **Dashboard UI**: Glassmorphic frontend pulls live data from the API to securely monitor remote hardware in real-time.

<p align="center">
  <img src="../assets/Screenshot%202026-04-08%20at%201.15.07%E2%80%AFAM.png" width="400" alt="Dashboard Interface" /> 
  <img src="../assets/Screenshot%202026-04-08%20at%2012.37.44%E2%80%AFAM.png" width="400" alt="ThingSpeak Charts" />
</p>
<p align="center">
  <img src="../assets/Screenshot%202026-04-08%20at%2012.38.06%E2%80%AFAM.png" width="400" alt="Wokwi Data Streams" />
  <img src="../assets/Screenshot%202026-04-08%20at%2012.46.09%E2%80%AFAM.png" width="400" alt="Metrics Snapshot" />
</p>

---

## 9. Challenges & Solutions
**Challenge 1: Code execution delays blocking WiFi.**
Using standard `delay(2000)` pauses the entire instruction pipeline of the ESP32. This makes network reconnects and HTTP requests incredibly spotty and locks the LCD updates or buzzer loops.
*Solution:* Adopted non-blocking paradigm using `millis()` timing loops. This permits the ESP32 to track time concurrently without stopping other computational cycles.

**Challenge 2: Intermittent JSON formatting issues in Wokwi wiring.**
Correcting Wokwi parts and coordinate mappings can prove finicky.
*Solution:* Cleaned standard nodes visually and explicitly referenced standard ESP32 nomenclature (`D4`, `D26`) inside the JSON list under "connections".

---

## 10. Future Enhancements
1. **Machine Learning Anomaly Detection:** Implementing TinyML models to catch predicting temperature spikes before they breach physical thresholds.
2. **Mobile Application Framework:** Deploy a Flutter or React Native dashboard bridging directly to Firebase / ThingSpeak MQTT endpoints for push notifications.
3. **Relay Control:** Integration of high-powered relays to automatically switch on fans or cooling apparatus units inside a real-world server chassis.
4. **Data Export & Archiving:** Use an SD Card expansion unit to log long-term data when WiFi experiences multi-day total drops.
5. **Advanced Security:** Enact secure HTTPS (Port 443) usage through Bearer Tokens instead of basic plaintext HTTP GET commands.

---

## 11. References
* Espressif Systems. *ESP32 Technical Reference Manual.*
* Adafruit Industries. *DHT Sensor Library Documentation.*
* ThingSpeak API Guide. *MathWorks Cloud Computing Frameworks.*
* Wokwi Simulations. *Online Platform Resources for Embedded Logic.*
