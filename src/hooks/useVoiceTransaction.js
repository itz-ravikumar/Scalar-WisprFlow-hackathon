import { useState, useEffect, useRef, useCallback } from 'react';
import { soundEffects } from '../engine/soundEffects';
import { noiseSimulator } from '../engine/noiseSimulator';
import { parseSpokenTransaction, INTENTS } from '../engine/intentExtractor';
import { formatIndianCurrency } from '../engine/indicNumberParser';
import { SUPPORTED_LANGUAGES, getLexicon } from '../engine/i18n';

export function useVoiceTransaction({
  customers,
  currentLang = 'hi',
  onSaveTransaction,
  onUndoLast,
  onTriggerBalanceModal,
  onTriggerSummaryModal,
}) {
  const [isListening, setIsListening] = useState(false);
  const [isAmbientNoiseActive, setIsAmbientNoiseActive] = useState(false);
  const [flowState, setFlowState] = useState('IDLE');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [pendingTx, setPendingTx] = useState(null);
  const [ambiguityData, setAmbiguityData] = useState(null);
  const [clarificationData, setClarificationData] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Bol kar likhein...');
  const [countdown, setCountdown] = useState(6);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);

  const recognitionRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const flowStateRef = useRef(flowState);

  useEffect(() => {
    flowStateRef.current = flowState;
  }, [flowState]);

  const activeLangConfig =
    SUPPORTED_LANGUAGES.find((l) => l.id === currentLang) || SUPPORTED_LANGUAGES[0];
  const lexicon = getLexicon(currentLang);

  useEffect(() => {
    if (flowState === 'IDLE') {
      setStatusMessage(
        `Bol kar likhein (${activeLangConfig.name}): "Sharma ji, 250 ${lexicon.creditTerm}"`
      );
    }
  }, [currentLang, flowState, activeLangConfig.name, lexicon.creditTerm]);

  const confirmAndSaveTransaction = useCallback(
    (tx) => {
      if (!tx) return;
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      setFlowState('CONFIRMED');

      soundEffects.playSuccessSoundboxDing();

      onSaveTransaction({
        customerId: tx.customer.id,
        customerName: tx.customer.name,
        amount: tx.amount,
        type: tx.actionType,
        note:
          tx.actionType === 'UDHAAR'
            ? `${activeLangConfig.name} Credit`
            : `${activeLangConfig.name} Payment`,
        readBackText: tx.readBackText,
        confirmedBy: 'voice-two-party',
        timestamp: new Date().toISOString(),
      });

      setStatusMessage(
        `✅ ${tx.customer.name}: ${formatIndianCurrency(tx.amount)} ${
          tx.actionType === 'UDHAAR' ? lexicon.creditTerm : lexicon.paymentTerm
        } darj`
      );

      setTimeout(() => {
        setFlowState('IDLE');
        setPendingTx(null);
      }, 2400);
    },
    [onSaveTransaction, activeLangConfig.name, lexicon.creditTerm, lexicon.paymentTerm]
  );

  const cancelPendingTransaction = useCallback(() => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    soundEffects.playCancelChime();
    setFlowState('IDLE');
    setPendingTx(null);
    setStatusMessage('Len-den cancel kar diya gaya');
  }, []);

  const startCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdown(6);
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
  }, []);

  // Trigger auto-confirm outside state updater for React StrictMode purity
  useEffect(() => {
    if (flowState === 'CONFIRMATION_PENDING' && countdown === 0 && pendingTx) {
      confirmAndSaveTransaction(pendingTx);
    }
  }, [flowState, countdown, pendingTx, confirmAndSaveTransaction]);

  const processSpokenUtterance = useCallback(
    (spokenText, langOverride) => {
      const effectiveLang = langOverride || currentLang;
      const effectiveLangConfig =
        SUPPORTED_LANGUAGES.find((l) => l.id === effectiveLang) || SUPPORTED_LANGUAGES[0];

      setFlowState('PROCESSING');
      setStatusMessage('Hisaab samajh rahe hain...');

      if (flowStateRef.current === 'CONFIRMATION_PENDING' && pendingTx) {
        const intent = parseSpokenTransaction(spokenText, customers, effectiveLang).intent;
        if (intent === INTENTS.CONFIRMATION_YES) {
          confirmAndSaveTransaction(pendingTx);
          return;
        } else if (intent === INTENTS.CONFIRMATION_NO) {
          cancelPendingTransaction();
          return;
        }
      }

      const result = parseSpokenTransaction(spokenText, customers, effectiveLang);

      if (result.status === 'CONFIRMATION_PENDING') {
        setPendingTx(result);
        setFlowState('CONFIRMATION_PENDING');
        setStatusMessage('Pushti ki jaa rahi hai (Reading back...)');

        setIsSpeakingTts(true);
        soundEffects.speakText(result.readBackText, effectiveLangConfig.code);
        setTimeout(() => setIsSpeakingTts(false), 2600);

        startCountdownTimer();
      } else if (result.status === 'AMBIGUOUS_NAME') {
        setAmbiguityData(result);
        setFlowState('AMBIGUOUS');
        soundEffects.playQuestionChime();
        soundEffects.speakText(result.clarificationPrompt, effectiveLangConfig.code);
        setStatusMessage('Naam me sanshay (Ambiguous name)');
      } else if (result.status === 'CLARIFICATION_REQUIRED') {
        setClarificationData(result);
        setFlowState('CLARIFICATION');
        soundEffects.playQuestionChime();
        soundEffects.speakText(result.clarificationPrompt, effectiveLangConfig.code);
        setStatusMessage(result.clarificationPrompt);
      } else if (result.status === 'BALANCE_RESULT') {
        setFlowState('IDLE');
        soundEffects.playSuccessSoundboxDing();
        soundEffects.speakText(result.readBackText, effectiveLangConfig.code);
        setStatusMessage(result.readBackText);
        onTriggerBalanceModal(result.customer);
      } else if (result.status === 'READY_TO_UNDO') {
        setFlowState('UNDO_SUCCESS');
        soundEffects.playCancelChime();
        soundEffects.speakText(result.readBackText, effectiveLangConfig.code);
        onUndoLast();
        setStatusMessage('Aakhiri hisaab cancel kar diya gaya');
        setTimeout(() => setFlowState('IDLE'), 2800);
      } else if (result.status === 'READY_SUMMARY') {
        setFlowState('IDLE');
        soundEffects.playSuccessSoundboxDing();
        soundEffects.speakText(result.readBackText, effectiveLangConfig.code);
        onTriggerSummaryModal();
      } else {
        setFlowState('IDLE');
        soundEffects.playCancelChime();
        setStatusMessage('Awaaz saaf nahi thi. Kripya dubaara bolein.');
      }
    },
    [
      currentLang,
      customers,
      pendingTx,
      confirmAndSaveTransaction,
      cancelPendingTransaction,
      startCountdownTimer,
      onTriggerBalanceModal,
      onUndoLast,
      onTriggerSummaryModal,
    ]
  );

  // Web Speech API initialization
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = activeLangConfig.code;

        recognition.onstart = () => {
          setIsListening(true);
          setFlowState('LISTENING');
          setStatusMessage(`Sun rahe hain (${activeLangConfig.name})...`);
          soundEffects.playMicListeningChime();
        };

        recognition.onresult = (event) => {
          let interim = '';
          let final = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              final += transcript;
            } else {
              interim += transcript;
            }
          }
          setLiveTranscript(final || interim);
          if (final) {
            processSpokenUtterance(final);
          }
        };

        recognition.onerror = (event) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
          const errorMessages = {
            'not-allowed': 'Mic permission denied — browser settings mein mic allow karein',
            'audio-capture': 'Microphone nahi mila — device check karein',
            network: 'Voice service offline hai — Preset Simulators ya Quick Entry use karein',
            'no-speech': 'Awaaz nahi sunayi di — dubaara bolein',
          };
          if (flowStateRef.current === 'LISTENING' || errorMessages[event.error]) {
            setFlowState('IDLE');
            setStatusMessage(
              errorMessages[event.error] || 'Dubaara bolein ya button dabayein'
            );
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          console.debug('Speech recognition abort cleanup:', e);
        }
      }
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [activeLangConfig.code, activeLangConfig.name, processSpokenUtterance]);

  useEffect(() => {
    window.__simulateKiranaVoice = (text, langOverride) => {
      setLiveTranscript(text);
      soundEffects.playMicListeningChime();
      setTimeout(() => {
        processSpokenUtterance(text, langOverride);
      }, 400);
    };
    return () => {
      delete window.__simulateKiranaVoice;
    };
  }, [processSpokenUtterance]);

  const toggleAmbientNoise = () => {
    const active = noiseSimulator.toggle(0.12);
    setIsAmbientNoiseActive(active);
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        setLiveTranscript('');
        recognitionRef.current.lang = activeLangConfig.code;
        recognitionRef.current.start();
      } catch (e) {
        if (e?.name !== 'InvalidStateError') {
          console.warn('Failed to start speech recognition:', e);
          setIsListening(false);
          setFlowState('IDLE');
          setStatusMessage('Mic start nahi ho paya — Quick Entry button use karein');
        }
      }
    } else {
      setStatusMessage(
        'Browser live voice support nahi karta — Quick Entry ya Preset Simulators use karein!'
      );
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        if (e?.name !== 'InvalidStateError') {
          console.debug('Speech recognition stop cleanup:', e);
        }
      }
    }
    setIsListening(false);
  };

  const handleResolveAmbiguity = (chosenCustomer) => {
    if (!ambiguityData) return;
    const resolvedTx = {
      ...ambiguityData,
      customer: chosenCustomer,
      readBackText: lexicon.formatReadBack(
        chosenCustomer.name,
        ambiguityData.amount || 250,
        true
      ),
    };
    setAmbiguityData(null);
    setPendingTx(resolvedTx);
    setFlowState('CONFIRMATION_PENDING');
    soundEffects.speakText(resolvedTx.readBackText, activeLangConfig.code);
    startCountdownTimer();
  };

  return {
    isListening,
    isAmbientNoiseActive,
    flowState,
    setFlowState,
    liveTranscript,
    pendingTx,
    ambiguityData,
    clarificationData,
    setClarificationData,
    statusMessage,
    countdown,
    isSpeakingTts,
    activeLangConfig,
    lexicon,
    toggleAmbientNoise,
    startListening,
    stopListening,
    confirmAndSaveTransaction,
    cancelPendingTransaction,
    handleResolveAmbiguity,
  };
}
