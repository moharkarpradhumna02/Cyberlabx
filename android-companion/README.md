# 📱 CYBERLAB X — Android Companion Application

The **CYBERLAB X Android Companion App** provides an explicit, user-consent-driven bridge between Android mobile devices connected via USB Type-C and the CYBERLAB X web security laboratory.

---

## 🔒 Architectural Principles & Security Model

1. **Zero Silent Extraction**:
   - Web browsers communicating via the WebUSB API cannot access Android system databases, contacts, call logs, SMS, or application sandboxes.
   - All shared data categories require explicit user opt-in through runtime switches in this companion app.

2. **Android Permission & Policy Disclaimers**:
   - `READ_CONTACTS`: Requires runtime user permission prompt (`ActivityResultContracts.RequestPermission()`).
   - `READ_CALL_LOG`: Considered a High-Risk/Sensitive Permission by Google Play. Only apps acting as default dialer or with explicit enterprise/research policy exemptions can publish on Play Store. In CYBERLAB X, this permission is only queried when explicitly enabled by the phone owner.
   - **Files & Documents**: Uses Android's official Storage Access Framework (SAF) document picker. Does not demand broad `MANAGE_EXTERNAL_STORAGE` or raw disk imaging.
   - **WhatsApp & Messaging**: Explains clearly to the user that private WhatsApp chat databases are hardware-backed and encrypted. The app **never** attempts to scrape, steal session tokens, or bypass end-to-end encryption.

3. **Consent Protocol**:
   - Title: `CYBERLAB X DATA SHARING REQUEST`
   - Independent category switches (Device Info, Contacts, Phone Numbers, Call History, Files, Photos).
   - Instant Revocation: One-click `REVOKE ACCESS` terminates all active sync sessions and purges transient tokens.

---

## 🛠️ Building & Installing

### Requirements
- Android Studio Hedgehog / Iguana / Jellyfish (or later)
- Android SDK 34 (Android 14)
- JDK 17
- Gradle 8.2+

### Quick Build
```bash
cd android-companion
./gradlew assembleDebug
```
The debug APK will be generated at `app/build/outputs/apk/debug/app-debug.apk`. Sideload onto test device via:
```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
