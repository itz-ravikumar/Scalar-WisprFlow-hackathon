# Bol-Khata (बोल-खाता): Voice-AI Engineering & Architectural Blueprint

## 1. System Architecture Overview

```
 [ Kirana Counter Acoustic Environment ]
 (Street horns, weighing scale, market chatter, 65-80 dB SPL)
                    │
                    ▼
 [ Hardware / Device Audio Front-End (AFE) ]
 ├── Dual-mic Beamformer (Directional spatial filtering)
 ├── Noise Suppression (Spectral Subtraction & Wiener Filter)
 └── Acoustic Echo Cancellation (AEC) (Prevents device TTS feedback)
                    │
                    ▼
 [ Voice Activity Detector (VAD) & Edge Ring Buffer ]
 ├── WebRTC / Silero VAD (Speech presence probability threshold: 0.72)
 └── Wake Trigger: "Khata Likho" / PTT Counter Switch
                    │
                    ▼
 [ Indic Speech-to-Text (ASR) Pipeline ]
 ├── Fine-tuned Conformer-CTC on IndicVoices (7,348 hrs, 22 languages)
 ├── Multilingual Code-Switching Decoder (Hindi, Hinglish, Indian English)
 └── Language Model with Kirana Lexicon (Kirana product & currency vocabulary)
                    │
                    ▼
 [ Edge NLU & Conversational Intent Engine ]
 ├── Indic Fractional Number Normalizer (dedh sau -> 150, dhai hazaar -> 2500)
 ├── Indian Patronymic & Honorific Stripper (ji, bhaiya, aunty, seth)
 ├── Phonetic Collision Detector (Metaphone + Levenshtein + Bayesian Prior)
 └── Intent Classifier (RECORD_UDHAAR, RECORD_JAMA, CHECK_BALANCE, UNDO)
                    │
                    ▼
 [ Soundbox Audio Feedback & Two-Party Read-Back (TTS) ]
 ├── Concatenative / FastPitch Indic Neural TTS (hi-IN / en-IN)
 ├── Harmonic Retail Earcons (520 Hz -> 1040 Hz Soundbox Ding)
 └── Two-Party Spoken Read-Back ("Sharma ji, 250 rupaye udhaar. Sahi hai?")
                    │
                    ▼
 [ Offline-First Local Store & Cloud Sync ]
 ├── IndexedDB Local Ledger Queue (PWA offline operation)
 ├── WhatsApp / SMS API Webhook (Customer Ledger Receipt dispatch)
 └── End-to-End Encrypted Cloud Backup (AWS / GCP Mumbai Region)
```

---

## 2. Indic Speech-to-Text (ASR) & The IndicVoices Advantage

Traditional commercial STT engines (Google Speech, Whisper base) struggle with Indian Kirana speech because:
1. **Intense Code-Switching**: Sentences seamlessly intertwine Hindi grammar with English digits or loan words: *"Sharma ji ka five hundred rupees debit kar do."*
2. **Colloquial Numerals**: Standard models transcribe *"dedh sau"* as words rather than normalizing to integer `150`.
3. **Acoustic Diversity**: High diversity of regional accents across North, West, South, and East India.

### Leveraging the IndicVoices Dataset:
- **Scope**: 7,348 hours of spontaneous speech from 16,237 speakers across all 22 scheduled Indian languages.
- **Model Topology**: Emformer / Conformer-CTC hybrid architecture (80M parameters) capable of running on low-cost edge SoC processors (MediaTek Genio / Allwinner) with quantized INT8 weights.
- **Acoustic Latency Budget**:
  - Processing audio stream chunks of 160ms.
  - Total STT latency: $\le 280\text{ ms}$.
  - NLU parsing latency: $\le 45\text{ ms}$.
  - TTS audio read-back generation: $\le 120\text{ ms}$.
  - **Total round-trip interaction latency**: $\mathbf{\le 445\text{ ms}}$ (sub-second instantaneous counter response).

---

## 3. Phonetic Disambiguation & Ambiguity Resolution Algorithm

To prevent confusing similar-sounding customers (*Ramesh* vs *Rakesh*, *Suresh* vs *Mukesh*), the Bol-Khata engine uses a three-tier scoring formula:

$$\text{Final Score}(C_i) = w_1 \cdot \text{TextSim}(q, C_i) + w_2 \cdot \text{PhoneticSim}(q, C_i) + w_3 \cdot \text{Prior}(C_i)$$

Where:
- $q$: Cleaned query string (honorifics removed).
- $\text{TextSim}$: $1 - \frac{\text{Levenshtein}(q, C_i)}{\max(|q|, |C_i|)}$.
- $\text{PhoneticSim}$: Similarity between Indic Metaphone phonetic codes.
- $\text{Prior}(C_i)$: Bayesian frequency prior based on customer recency, outstanding balance, and frequency of visits.
- Weights: $w_1 = 0.40, w_2 = 0.45, w_3 = 0.15$.

### Collision Trigger Condition:
If the top candidate $C_1$ and runner-up $C_2$ satisfy:
$$\text{Score}(C_1) - \text{Score}(C_2) < 0.20 \quad \text{AND} \quad \text{Levenshtein}(C_1, C_2) \le 1$$
The engine **suppresses automatic execution** and emits a spoken clarification question:
$$\text{ReadBack} = \text{"}C_1.\text{name} \text{ ya } C_2.\text{name}? \text{ Kiske khate me likhna hai?}"$$

---

## 4. Hardware Form Factor: The "Bol-Khata 4G Smart Soundbox"

While Bol-Khata runs as a Progressive Web App (PWA) on any Android phone or tablet, the optimal counter hardware form factor is an **All-in-One Voice Soundbox Device**:
- **Processor**: Quad-core Cortex-A53 @ 1.4 GHz (MediaTek MT8765 / Rockchip RK3308).
- **Audio I/O**:
  - Dual Knowles MEMS digital microphones with 65 dB SNR.
  - 3-Watt high-excursion loudspeaker (delivering 85 dBA sound pressure at 1 meter, audible over loud street horns).
- **Physical Interface**:
  - 360-degree RGB LED ring (Blue = Listening, Yellow = Processing, Green = Saved, Red = Error).
  - High-contrast e-Paper or reflective LCD screen showing current amount and customer balance under direct sunlight.
  - Large tactile Push-to-Talk (PTT) button for instant rush-hour activation.
- **Connectivity**: 4G LTE Cat-1 with dual-SIM (eSIM fallback) + Wi-Fi 802.11 b/g/n.
- **Battery**: 2,600 mAh Li-ion battery providing 18 hours of standby time during frequent power cuts in rural and semi-urban bazaars.
