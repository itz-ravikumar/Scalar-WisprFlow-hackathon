# Pan-India Multilingual Adaptation: Architecture & Engineering Blueprint

## 1. Executive Summary & Linguistic Landscape
India's retail economy is geographically distributed across **22 scheduled languages and over 720 dialects**. In states like Tamil Nadu, Andhra Pradesh, West Bengal, Maharashtra, and Karnataka, shopkeepers and customers conduct more than **95% of oral retail transactions in their native regional tongue**. 

National adoption of Bol-Khata requires that the conversational voice engine not simply "translate" words, but **natively understand the cultural, phonetic, and numerical idioms of each linguistic region**.

---

## 2. Multi-Zone Language Coverage Matrix

| Language | BCP-47 Tag | Script | Primary Region | Credit Term | Payment Term | Colloquial Number Sample | Read-Back Suffix |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **हिन्दी (Hindi)** | `hi-IN` | Devanagari | North / Central | *Udhaar* / *Baki* | *Jama* | *Dedh sau (150)*, *Dhai sau (250)* | *Sahi hai?* |
| **தமிழ் (Tamil)** | `ta-IN` | Tamil | Tamil Nadu | *Kadan* | *Varavu* | *Irunootri aimbadhu (250)* | *Sariya?* |
| **తెలుగు (Telugu)** | `te-IN` | Telugu | Andhra / Telangana | *Appu* / *Baaki* | *Jama* / *Chellimpu* | *Rendu vandala yaabhai (250)* | *Sarenena?* |
| **मराठी (Marathi)** | `mr-IN` | Devanagari | Maharashtra | *Udhari* | *Jama* / *Pavathi* | *Dhedshe (150)*, *Adichshe (250)* | *Barobar aahe ka?* |
| **বাংলা (Bengali)** | `bn-IN` | Bengali | West Bengal | *Baaki* | *Jama* | *Dedh-sho (150)*, *Duisho ponchash (250)* | *Thik ache ki?* |
| **ગુજરાતી (Gujarati)** | `gu-IN` | Gujarati | Gujarat | *Udhar* | *Jama* | *Dodi-so (150)*, *Adi-so (250)* | *Barabar che?* |
| **ಕನ್ನಡ (Kannada)** | `kn-IN` | Kannada | Karnataka | *Saala* | *Jama* | *Innoora aivathu (250)* | *Sariyaagideya?* |
| **ਪੰਜਾਬੀ (Punjabi)** | `pa-IN` | Gurmukhi | Punjab | *Udhaar* | *Jama* | *Do sau panjah (250)* | *Sahi hai ji?* |
| **Indian English** | `en-IN` | Latin | Pan-India | *Credit* | *Payment* | *Four hundred fifty (450)* | *Is this correct?* |

---

## 3. Acoustic Pipeline & Regional Model Selection

1. **IndicVoices Training Foundation**:
   - The IndicVoices corpus (7,348 hours, 16,237 speakers) provides pre-trained acoustic weights for all 22 scheduled languages.
   - Low-latency Conformer models are dynamically indexed by language code (`hi-IN`, `ta-IN`, `te-IN`, etc.).
2. **Web Speech API Regional Binding**:
   - When a user selects a language in Bol-Khata, the `SpeechRecognition` instance automatically binds its language parameter to the corresponding regional BCP-47 tag.
3. **Cross-Lingual Phonetic Disambiguation**:
   - Regional patronymics and honorifics (*garu* in Telugu, *avargale* in Tamil, *babu* in Bengali, *kaka* in Marathi, *avare* in Kannada) are stripped prior to phonetic distance calculation.
4. **Localized WhatsApp Slip Dispatch**:
   - Receipts automatically format into the customer's native script and vocabulary, building trust and eliminating customer disputes.
