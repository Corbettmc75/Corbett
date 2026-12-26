# Direct Flowtime connection in an iPhone app

Checked 26 December 2026 from Entertech's public pages and repositories. Nothing here has been compiled or tried on a headband.

**Short answer: yes, it is possible.** Entertech, the maker of Flowtime, publishes an iOS SDK that connects to the headband over Bluetooth and collects raw EEG and heart rate. Safari on iPhone has no Web Bluetooth, so a page or Home Screen app there cannot do it alone.

## Now built into the app (`headset.js`)

The app speaks to the headband itself, in any browser with Web Bluetooth: Chrome or Edge on Android, Mac and Windows, and the Bluefy browser on iPhone. It has been tested only against a stand-in that sends packets in the documented format, never on a real headband.

- Identifiers share the suffix `-1212-ABCD-1523-785FEABCD123`: `0000FF10` advertised, `FF21` commands, `FF31` brain data, `FF32` sensor contact, `FF51` heart rate.
- `0x05` starts brain and heart data together, `0x06` stops it. Contact detection has to be on first.
- Heart rate arrives as one number, calculated once a second. There is no beat-to-beat timing, so **HRV cannot be measured this way** and the app says so. Coherence is calculated from the rhythm of the heart rate.
- Brainwave shares are calculated on the device. They are not interchangeable with Flowtime's, so the app keeps a separate baseline for each source.

## What Entertech offers

| Piece | What it does | What to know |
|---|---|---|
| [Bluetooth SDK for iOS](https://github.com/Entertech/Enter-Biomodule-BLE-iOS-SDK) | Connects, starts and stops collection, delivers raw EEG and heart rate | iOS 11 and up, installed with CocoaPods, version 2.2.0. Last code change May 2025 |
| [Affective Cloud SDK for iOS](https://github.com/Entertech/Enter-AffectiveCloud-iOS-SDK) | Sends raw signals to Entertech's servers. Returns brainwave rhythms, HRV, attention, relaxation and more | MIT licence. Needs an app key and secret from Entertech. Last code change March 2026 |
| [Offline analysis SDK](https://github.com/Entertech/Enter-Affective-Offline-Authentication-SDK) | The same kind of analysis without a network | The published one is for Android. I found no public iOS version |
| [Raw signal format](https://developer.entertech.cn/docs/data/raw-data-protocol/eeg-data-protocol) | Documents the EEG packets: 20 bytes, two channels, 250 samples a second | Makes our own on-device analysis possible |

## Recommendation for a native app

Use the Bluetooth SDK, and calculate the brainwave bands on the phone.

- Brain signals stay on the person's phone, which suits this app's promise of privacy.
- No Entertech account, key or server is needed for the bands.
- The numbers will not match Flowtime's own app, so a person should not mix both sources in one 30-day experiment.

The Affective Cloud route is quicker, and it gives Flowtime-style scores. It also sends raw brain data to another company, and its secret should sit on a small server of ours rather than inside the app.

## To settle with Entertech before building

1. The licence of the Bluetooth SDK. Its package file says MIT, but I could not find the licence file it refers to.
2. Commercial use, the cost of an app key, and where cloud data is stored.
3. Whether an offline iOS SDK is available on request.
4. Whether any command makes the headband send beat-to-beat timing, which HRV needs.

## Risks

- The Bluetooth SDK relies on older libraries, including Nordic's firmware updater 4.13.0. It may need repair for the current Xcode.
- The headband probably talks to one app at a time, so the Flowtime app would have to be closed. This needs a test.

## Order of work

1. One-screen test app: connect, show signal contact, save 12 minutes of raw data.
2. Record the same sit twice, once in each app, and compare heart rate and alpha direction.
3. Add band calculation and artifact rejection, tested with eyes open against eyes closed.
4. Bring Back to Zero across. The practices, prompts, scoring rules and roadmap carry over as they are.

This needs a Mac with Xcode, an iPhone, the headband and an Apple Developer account.
