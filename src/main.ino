#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <LiquidCrystal_I2C.h>

// --- Pins ---
#define DHTPIN 4
#define DHTTYPE DHT22
#define PIN_RED_LED 26
#define PIN_GREEN_LED 27
#define PIN_BUZZER 25

// --- Network & Cloud Settings ---
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";
const String THINGSPEAK_API_KEY = "FHM3EABEBRDSSZOQ"; 
const String THINGSPEAK_URL = "http://api.thingspeak.com/update";

// --- Globals ---
DHT dht(DHTPIN, DHTTYPE);
LiquidCrystal_I2C lcd(0x27, 16, 2);

unsigned long lastSensorReadTime = 0;
unsigned long lastCloudUpdateTime = 0;
unsigned long lastLcdToggleTime = 0;
bool lcdShowStatus = false;

float currentTempC = 0.0;
float currentTempF = 0.0;
float currentHumidity = 0.0;
bool sensorError = false;

void setup() {
  Serial.begin(115200);

  // Initialize Pins
  pinMode(PIN_RED_LED, OUTPUT);
  pinMode(PIN_GREEN_LED, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  
  // Default states
  digitalWrite(PIN_RED_LED, LOW);
  digitalWrite(PIN_GREEN_LED, HIGH); // System alive
  noTone(PIN_BUZZER);

  // Initialize LCD
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("System Starting");

  // Initialize DHT Sensor
  dht.begin();

  // Initialize WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("\nConnecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected!");
  
  lcd.clear();
}

void loop() {
  unsigned long currentMillis = millis();

  // 1. Read sensors & Print to serial monitor every 2 seconds
  if (currentMillis - lastSensorReadTime >= 2000) {
    lastSensorReadTime = currentMillis;
    readSensors();
    checkAlerts();
    printToSerial();
  }

  // 2. Toggle LCD Display every 3 seconds
  if (currentMillis - lastLcdToggleTime >= 3000) {
    lastLcdToggleTime = currentMillis;
    lcdShowStatus = !lcdShowStatus;
    updateLCD();
  }

  // 3. Send data to ThingSpeak every 15 seconds
  if (currentMillis - lastCloudUpdateTime >= 15000) {
    lastCloudUpdateTime = currentMillis;
    sendToCloud();
  }

  // Handle WiFi Reconnection if connection drops
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

// --- Helper Functions ---

void readSensors() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  float f = dht.readTemperature(true);

  if (isnan(h) || isnan(t) || isnan(f)) {
    Serial.println("Failed to read from DHT sensor!");
    sensorError = true;
    return;
  }
  
  sensorError = false;
  currentHumidity = h;
  currentTempC = t;
  currentTempF = f;
}

void checkAlerts() {
  if (sensorError) return;

  if (currentTempC > 35.0) {
    // High Temperature Detected
    digitalWrite(PIN_RED_LED, HIGH);
    digitalWrite(PIN_GREEN_LED, LOW);
    
    // Buzz 3 times
    for(int i = 0; i < 3; i++) {
      tone(PIN_BUZZER, 1000);
      delay(200);
      noTone(PIN_BUZZER);
      delay(200);
    }
  } 
  else if (currentTempC >= 20.0 && currentTempC <= 35.0) {
    // Normal Temperature
    digitalWrite(PIN_GREEN_LED, HIGH);
    digitalWrite(PIN_RED_LED, LOW);
    noTone(PIN_BUZZER);
  } 
  else if (currentTempC < 20.0) {
    // Low Temperature Warning
    digitalWrite(PIN_GREEN_LED, LOW);
    digitalWrite(PIN_RED_LED, LOW); // Only LCD shows warning, hardware quiet
    noTone(PIN_BUZZER);
  }
}

void updateLCD() {
  lcd.clear();
  
  if (sensorError) {
    lcd.setCursor(0, 0);
    lcd.print("Sensor Error!");
    return;
  }

  if (lcdShowStatus) {
    if (currentTempC > 35.0) {
      lcd.setCursor(0, 0);
      lcd.print("!! ALERT !!");
      lcd.setCursor(0, 1);
      lcd.print("HIGH TEMP");
    } 
    else if (currentTempC < 20.0) {
      lcd.setCursor(0, 0);
      lcd.print("LOW TEMP WARNING");
    } 
    else {
      lcd.setCursor(0, 0);
      lcd.print("Status: NORMAL");
    }
  } else {
    // Show standard temp and humidity
    lcd.setCursor(0, 0);
    lcd.print("Temp: ");
    lcd.print(currentTempC, 1);
    lcd.print("C ");
    lcd.print(currentTempF, 1);
    lcd.print("F");

    lcd.setCursor(0, 1);
    lcd.print("Humidity: ");
    lcd.print(currentHumidity, 1);
    lcd.print("%");
  }
}

void printToSerial() {
  if (sensorError) return;

  String status = "NORMAL";
  if (currentTempC > 35.0) status = "HIGH TEMP";
  else if (currentTempC < 20.0) status = "LOW TEMP";
  
  // Format: [TIME] Temp: 28.5C | Humidity: 65% | Status: NORMAL
  Serial.print("[");
  Serial.print(millis() / 1000);
  Serial.print("s] Temp: ");
  Serial.print(currentTempC, 1);
  Serial.print("C | Humidity: ");
  Serial.print(currentHumidity, 1);
  Serial.print("% | Status: ");
  Serial.println(status);
}

void sendToCloud() {
  if (sensorError) return;
  
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = THINGSPEAK_URL + "?api_key=" + THINGSPEAK_API_KEY + "&field1=" + String(currentTempC) + "&field2=" + String(currentHumidity);
    
    http.begin(url);
    int httpResponseCode = http.GET();
    
    if (httpResponseCode > 0) {
      // Successfully reached the server
      Serial.print("ThingSpeak Update Success! HTTP Code: ");
      Serial.println(httpResponseCode);
    } else {
      // Failed to reach server
      Serial.print("ThingSpeak Update Failed! Error code: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  } else {
    Serial.println("Skipped cloud upload - WiFi not connected.");
  }
}
