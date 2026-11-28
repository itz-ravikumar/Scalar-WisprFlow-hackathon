import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Radio,
  HelpCircle,
  Sparkles,
  Clock,
  Smartphone,
  Speaker,
  Wifi,
  BatteryCharging
} from 'lucide-react';
import AudioVisualizer from './AudioVisualizer';
import { soundEffects } from '../engine/soundEffects';
import { noiseSimulator } from '../engine/noiseSimulator';
import { parseSpokenTransaction, INTENTS } from '../engine/intentExtractor';
import { formatIndianCurrency } from '../engine/indicNumberParser';
import { SUPPORTED_LANGUAGES, getLexicon } from '../engine/i18n';

export default function SoundboxLedger({
  customers,
  onSaveTransaction,
  onUndoLast,
  onTriggerBalanceModal,
  onTriggerSummaryModal,
  hardwareViewMode,
  setHardwareViewMode,
  currentLang = 'hi'
}) {
  const [isListening, setIsListening] = useState(false);
  const [isAmbientNoiseActive, setIsAmbientNoiseActive] = useState(false);

  // Interaction Flow State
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

  const activeLangConfig =
    SUPPORTED_LANGUAGES.find((l) => l.id === currentLang) || SUPPORTED_LANGUAGES[0];
  const lexicon = getLexicon(currentLang);

  // Update initial placeholder when language changes
  useEffect(() => {
    if (flowState === 'IDLE') {
      setStatusMessage(
        `Bol kar likhein (${activeLangConfig.name}): "Sharma ji, 250 ${lexicon.creditTerm}"`
      );
    }
  }, [currentLang]);

  // Initialize Web Speech Recognition with dynamic regional BCP-47 tag
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = activeLangConfig.code;

        recognition.onstart = () => {
          setIsListening(true);
          soundEffects.playMicListeningChime();
          setFlowState('LISTENING');
          setStatusMessage(`Awaaz sun rahe hain (${activeLangConfig.name})...`);
        };

        recognition.onresult = (event) => {
          let interim = '';
          let final = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }
          const currentText = final || interim;
          setLiveTranscript(currentText);

          if (final) {
            processSpokenUtterance(final);
          }
        };

        recognition.onerror = (event) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
          if (flowState === 'LISTENING') {
            setFlowState('IDLE');
            setStatusMessage('Dubaara bolein ya button dabayein');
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
        } catch (e) {}
      }
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [currentLang, customers]);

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
        // Already active
      }
    } else {
      setStatusMessage(
        'Browser live voice support nahi karta — upar Preset Simulators bar use karein!'
      );
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);
  };

  // Core Processing Handler
  const processSpokenUtterance = (spokenText) => {
    setFlowState('PROCESSING');
    setStatusMessage('Hisaab samajh rahe hain...');

    if (flowState === 'CONFIRMATION_PENDING' && pendingTx) {
      const intent = parseSpokenTransaction(spokenText, customers, currentLang).intent;
      if (intent === INTENTS.CONFIRMATION_YES) {
        confirmAndSaveTransaction(pendingTx);
        return;
      } else if (intent === INTENTS.CONFIRMATION_NO) {
        cancelPendingTransaction();
        return;
      }
    }

    const result = parseSpokenTransaction(spokenText, customers, currentLang);

    if (result.status === 'CONFIRMATION_PENDING') {
      setPendingTx(result);
      setFlowState('CONFIRMATION_PENDING');
      setStatusMessage('Pushti ki jaa rahi hai (Reading back...)');

      setIsSpeakingTts(true);
      soundEffects.speakText(result.readBackText, activeLangConfig.code);
      setTimeout(() => setIsSpeakingTts(false), 2600);

      startCountdownTimer(result);
    } else if (result.status === 'AMBIGUOUS_NAME') {
      setAmbiguityData(result);
      setFlowState('AMBIGUOUS');
      soundEffects.playQuestionChime();
      soundEffects.speakText(result.clarificationPrompt, activeLangConfig.code);
      setStatusMessage('Naam me sanshay (Ambiguous name)');
    } else if (result.status === 'CLARIFICATION_REQUIRED') {
      setClarificationData(result);
      setFlowState('CLARIFICATION');
      soundEffects.playQuestionChime();
      soundEffects.speakText(result.clarificationPrompt, activeLangConfig.code);
      setStatusMessage(result.clarificationPrompt);
    } else if (result.status === 'BALANCE_RESULT') {
      setFlowState('IDLE');
      soundEffects.playSuccessSoundboxDing();
      soundEffects.speakText(result.readBackText, activeLangConfig.code);
      setStatusMessage(result.readBackText);
      onTriggerBalanceModal(result.customer);
    } else if (result.status === 'READY_TO_UNDO') {
      setFlowState('UNDO_SUCCESS');
      soundEffects.playCancelChime();
      soundEffects.speakText(result.readBackText, activeLangConfig.code);
      onUndoLast();
      setStatusMessage('Aakhiri hisaab cancel kar diya gaya');
      setTimeout(() => setFlowState('IDLE'), 2800);
    } else if (result.status === 'READY_SUMMARY') {
      setFlowState('IDLE');
      soundEffects.playSuccessSoundboxDing();
      soundEffects.speakText(result.readBackText, activeLangConfig.code);
      onTriggerSummaryModal();
    } else {
      setFlowState('IDLE');
      soundEffects.playCancelChime();
      setStatusMessage('Awaaz saaf nahi thi. Kripya dubaara bolein.');
    }
  };

  const startCountdownTimer = (tx) => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdown(6);

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimerRef.current);
          confirmAndSaveTransaction(tx);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const confirmAndSaveTransaction = (tx) => {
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
      timestamp: new Date().toISOString()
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
  };

  const cancelPendingTransaction = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    soundEffects.playCancelChime();
    setFlowState('IDLE');
    setPendingTx(null);
    setStatusMessage('Len-den cancel kar diya gaya');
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
      )
    };
    setAmbiguityData(null);
    setPendingTx(resolvedTx);
    setFlowState('CONFIRMATION_PENDING');
    soundEffects.speakText(resolvedTx.readBackText, activeLangConfig.code);
    startCountdownTimer(resolvedTx);
  };

  // External test trigger listener
  useEffect(() => {
    window.__simulateKiranaVoice = (text) => {
      setLiveTranscript(text);
      soundEffects.playMicListeningChime();
      setTimeout(() => {
        processSpokenUtterance(text);
      }, 400);
    };
    return () => {
      delete window.__simulateKiranaVoice;
    };
  }, [customers, flowState, pendingTx, ambiguityData, currentLang]);

  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-b from-surface-high via-surface-container to-surface-lowest p-5 shadow-[0_20px_50px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-2px_0_rgba(0,0,0,0.85)] overflow-hidden transition-all duration-300 ${
        hardwareViewMode ? 'max-w-lg mx-auto my-2' : 'w-full'
      }`}
    >
      {/* Industrial Corner Screw Rivets */}
      <div className="absolute top-3 left-3 w-3 h-3 rounded-full bg-surface-lowest shadow-[inset_0_1px_1px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-[1.5px] bg-[#5a403f] rotate-45" />
      </div>
      <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-surface-lowest shadow-[inset_0_1px_1px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-[1.5px] bg-[#5a403f] -rotate-45" />
      </div>
      <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full bg-surface-lowest shadow-[inset_0_1px_1px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-[1.5px] bg-[#5a403f] rotate-12" />
      </div>
      <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full bg-surface-lowest shadow-[inset_0_1px_1px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-[1.5px] bg-[#5a403f] rotate-90" />
      </div>

      {/* 1. Acoustic Chamber Speaker Grille */}
      <div className="rounded-xl bg-surface-lowest p-3 shadow-[inset_0_4px_8px_rgba(0,0,0,0.85)] flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-brass shadow-[0_0_6px_#f9bc53]" />
            <span className="font-mono text-[10px] font-semibold tracking-widest text-brass uppercase">
              ACOUSTIC CHAMBER 40MM
            </span>
          </div>
          <div className="px-2 py-0.5 rounded bg-surface-container shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span className="font-mono text-[9px] font-bold text-[#a98987] tracking-wider">
              {activeLangConfig.flag} {activeLangConfig.name.toUpperCase()} ASR
            </span>
          </div>
        </div>

        <div className="relative w-full h-16 rounded-lg speaker-grille-mesh overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] flex items-center justify-center">
          <div
            className={`absolute w-28 h-14 rounded-full blur-xl transition-opacity duration-300 ${
              isListening || isSpeakingTts
                ? 'bg-led-emerald/30 opacity-100'
                : 'bg-kirana-red/15 opacity-60'
            }`}
          />
          <div className="relative z-10 px-4 py-1.5 rounded-full bg-gradient-to-r from-brass-container via-brass to-brass-container text-brass-dark shadow-[0_4px_10px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.4)] flex items-center space-x-1.5">
            <Volume2 className="w-4 h-4" />
            <span className="text-xs font-extrabold tracking-wider">
              बोल-खाता AI SOUNDBOX
            </span>
          </div>
        </div>
      </div>

      {/* 2. Recessed High-Contrast OLED Digital Display */}
      <div className="mt-4 rounded-xl bg-[#07090b] p-4 shadow-[inset_0_4px_12px_rgba(0,0,0,0.95)] border border-white/[0.04] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />

        {/* OLED Status Header */}
        <div className="flex items-center justify-between relative z-10 mb-2">
          <div className="flex items-center space-x-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isListening
                  ? 'bg-red-500 animate-ping'
                  : flowState === 'CONFIRMED'
                  ? 'bg-led-emerald shadow-[0_0_8px_#5bde97]'
                  : flowState === 'CONFIRMATION_PENDING'
                  ? 'bg-brass animate-pulse shadow-[0_0_8px_#f9bc53]'
                  : 'bg-led-emerald/70'
              }`}
            />
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#e2e2e6]">
              {isListening
                ? 'LIVE TRANSCRIBING'
                : flowState === 'CONFIRMATION_PENDING'
                ? 'TWO-PARTY READ-BACK'
                : flowState === 'CONFIRMED'
                ? 'HISAAB RECORDED'
                : 'STANDBY • READY'}
            </span>
          </div>
          <span className="font-mono text-[10px] text-led-emerald bg-led-emeraldContainer/40 px-2 py-0.5 rounded">
            {activeLangConfig.code}
          </span>
        </div>

        {/* Waveform Visualizer */}
        <div className="my-2">
          <AudioVisualizer isListening={isListening} isSpeaking={isSpeakingTts} />
        </div>

        {/* Transcript Display Well */}
        <div className="mt-2 p-3 rounded-lg bg-surface-lowest/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.75)] relative z-10">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#a98987] mb-1">
            <span className="flex items-center space-x-1 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-brass" />
              <span>Spoken Utterance / Awaaz</span>
            </span>
            <span>{activeLangConfig.region}</span>
          </div>
          <p className="text-base font-bold text-brass min-h-[26px] leading-snug">
            {liveTranscript ? (
              `"${liveTranscript}"`
            ) : (
              <span className="text-[#a98987]/70 font-normal italic">
                "Sharma ji, 250 {lexicon.creditTerm}"
              </span>
            )}
          </p>
          <p className="text-xs text-[#e2bebb] mt-1">{statusMessage}</p>
        </div>

        {/* TWO-PARTY AUDIBLE READ-BACK CARD (OLED INLINE) */}
        {flowState === 'CONFIRMATION_PENDING' && pendingTx && (
          <div className="mt-3 p-3.5 rounded-xl bg-surface-container/95 border border-brass/50 shadow-[0_0_20px_rgba(249,188,83,0.12)] relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brass flex items-center space-x-1.5">
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                <span>Read-Back ({activeLangConfig.name})</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-brass flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{countdown}s</span>
              </span>
            </div>

            <div className="bg-surface-lowest p-2.5 rounded-lg border border-surface-high text-center mb-2.5">
              <p className="text-sm font-bold text-[#e2e2e6]">
                "{pendingTx.readBackText}"
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-1.5 text-[11px] text-[#a98987]">
                <span>
                  Customer: <strong className="text-[#e2e2e6]">{pendingTx.customer.name}</strong>
                </span>
                <span>
                  Amount:{' '}
                  <strong className="font-mono text-brass">
                    {formatIndianCurrency(pendingTx.amount)}
                  </strong>
                </span>
                <span
                  className={`font-mono font-bold ${
                    pendingTx.actionType === 'UDHAAR'
                      ? 'text-led-crimson'
                      : 'text-led-emerald'
                  }`}
                >
                  {pendingTx.actionType === 'UDHAAR'
                    ? lexicon.creditTerm.toUpperCase()
                    : lexicon.paymentTerm.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => confirmAndSaveTransaction(pendingTx)}
                className="py-2 px-3 rounded-lg bg-led-emeraldContainer hover:bg-kirana-green text-white font-bold text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center space-x-1.5 transition-all active:translate-y-0.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {lexicon.yesTerms[0].toUpperCase()} ({lexicon.confirmPrompt})
                </span>
              </button>
              <button
                onClick={cancelPendingTransaction}
                className="py-2 px-3 rounded-lg bg-surface-high hover:bg-surface-bright text-[#e2e2e6] font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all active:translate-y-0.5"
              >
                <XCircle className="w-4 h-4 text-led-crimson" />
                <span>{lexicon.noTerms[0].toUpperCase()} / Cancel</span>
              </button>
            </div>
          </div>
        )}

        {/* AMBIGUITY CARD */}
        {flowState === 'AMBIGUOUS' && ambiguityData && (
          <div className="mt-3 p-3.5 rounded-xl bg-surface-container border border-purple-400/50 relative z-10">
            <div className="flex items-center space-x-2 text-purple-300 mb-2">
              <AlertTriangle className="w-4 h-4" />
              <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider">
                Phonetic Collision: Similar Names
              </h4>
            </div>
            <p className="text-xs text-[#e2e2e6] font-semibold text-center mb-2.5">
              "{ambiguityData.clarificationPrompt}"
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ambiguityData.candidates.map((cand) => (
                <button
                  key={cand.id}
                  onClick={() => handleResolveAmbiguity(cand)}
                  className="p-2.5 rounded-lg bg-surface-lowest hover:bg-surface-high border border-purple-500/30 hover:border-purple-400 text-left transition-all"
                >
                  <div className="font-bold text-[#e2e2e6] text-xs">{cand.name}</div>
                  <div className="text-[11px] text-[#a98987] font-mono">
                    {lexicon.balanceTerm}:{' '}
                    <span className="text-led-crimson font-bold">
                      {formatIndianCurrency(cand.balance)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CLARIFICATION REQUIRED CARD */}
        {flowState === 'CLARIFICATION' && clarificationData && (
          <div className="mt-3 p-3.5 rounded-xl bg-surface-container border border-sky-400/50 relative z-10">
            <div className="flex items-center space-x-2 text-sky-300 mb-1.5">
              <HelpCircle className="w-4 h-4" />
              <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider">
                Clarification Needed
              </h4>
            </div>
            <p className="text-sm text-[#e2e2e6] font-bold text-center mb-2.5">
              "{clarificationData.clarificationPrompt}"
            </p>
            <div className="flex justify-center space-x-2">
              <button
                onClick={startListening}
                className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center space-x-1"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Mic on karein</span>
              </button>
              <button
                onClick={() => setFlowState('IDLE')}
                className="px-3 py-1.5 rounded-lg bg-surface-high text-[#e2e2e6] text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Centerpiece Tactile Push-To-Talk (PTT) Mic Button */}
      <div className="my-5 flex flex-col items-center justify-center relative">
        <div
          className={`w-36 h-36 rounded-full p-2.5 bg-gradient-to-b from-brass-container via-surface-highest to-surface-lowest shadow-[0_12px_28px_rgba(0,0,0,0.85),inset_0_2px_4px_rgba(255,255,255,0.22)] flex items-center justify-center relative transition-all duration-300 ${
            flowState === 'LISTENING'
              ? 'led-glow-listening'
              : flowState === 'CONFIRMED'
              ? 'led-glow-success scale-105'
              : flowState === 'CONFIRMATION_PENDING'
              ? 'led-glow-amber'
              : ''
          }`}
        >
          {/* LED Halo Ring */}
          <div
            className={`absolute inset-2 rounded-full border pointer-events-none ${
              flowState === 'LISTENING'
                ? 'border-led-emerald shadow-[0_0_20px_#5bde97]'
                : flowState === 'CONFIRMED'
                ? 'border-led-emerald shadow-[0_0_24px_#0fa968]'
                : 'border-brass/50 shadow-[0_0_14px_rgba(249,188,83,0.45)]'
            }`}
          />

          {flowState === 'CONFIRMED' ? (
            <div className="w-full h-full rounded-full bg-gradient-to-b from-led-emeraldContainer to-surface-lowest flex flex-col items-center justify-center text-led-emerald">
              <CheckCircle2 className="w-12 h-12 animate-bounce" />
              <span className="font-mono text-[10px] font-bold tracking-wider mt-1">
                SAVED
              </span>
            </div>
          ) : flowState === 'CONFIRMATION_PENDING' ? (
            <div className="w-full h-full rounded-full bg-gradient-to-b from-brass-container to-surface-lowest flex flex-col items-center justify-center text-brass">
              <Radio className="w-11 h-11 animate-spin" />
              <span className="font-mono text-[10px] font-bold tracking-wider mt-1">
                VERIFYING
              </span>
            </div>
          ) : (
            <button
              onClick={isListening ? stopListening : startListening}
              aria-label="Start Voice Recording"
              className="w-full h-full rounded-full bg-gradient-to-b from-kirana-red via-[#68000c] to-surface-lowest shadow-[inset_0_4px_8px_rgba(255,255,255,0.18),inset_0_-6px_10px_rgba(0,0,0,0.88),0_6px_14px_rgba(0,0,0,0.6)] flex flex-col items-center justify-center group active:scale-95 transition-all duration-75 cursor-pointer focus:outline-none"
            >
              {isListening ? (
                <MicOff className="w-10 h-10 text-white animate-pulse" />
              ) : (
                <Mic className="w-10 h-10 text-[#ffbbb6] group-hover:scale-110 transition-transform" />
              )}
              <span className="font-mono text-[10px] text-[#ffbbb6] font-extrabold tracking-wider mt-1">
                {isListening ? 'STOP MIC' : 'PRESS & SPEAK'}
              </span>
            </button>
          )}
        </div>

        <p className="mt-2.5 text-xs text-[#a98987] font-medium">
          {isListening
            ? `🎙️ ${activeLangConfig.name} Sun rahe hain...`
            : 'Bolne ke liye button dabayein ("बोल कर हिसाब लिखें")'}
        </p>
      </div>

      {/* 4. Hardware Tactile Rocker Switches & Diagnostics */}
      <div className="pt-4 bg-surface-lowest/70 -mx-5 -mb-5 px-5 pb-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          {/* Switch 1: Shop Noise Simulator */}
          <button
            onClick={toggleAmbientNoise}
            className={`flex items-center justify-between p-2.5 rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)] transition-all text-left ${
              isAmbientNoiseActive
                ? 'bg-kirana-crimson/60 border border-led-crimson/40'
                : 'bg-surface-low hover:bg-surface-container border border-surface-high/60'
            }`}
            title="Simulate noisy kirana shop (traffic, horn, market murmur)"
          >
            <div>
              <div className="font-mono text-[10px] text-[#a98987] uppercase">
                NOISE SIMULATOR
              </div>
              <div className="text-xs font-bold text-[#e2e2e6] mt-0.5">
                {isAmbientNoiseActive ? 'Market Noise ON' : 'Quiet Kirana'}
              </div>
            </div>
            {isAmbientNoiseActive ? (
              <Volume2 className="w-4 h-4 text-led-crimson animate-pulse" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#a98987]" />
            )}
          </button>

          {/* Switch 2: Hardware View Mode */}
          <button
            onClick={() => setHardwareViewMode(!hardwareViewMode)}
            className={`flex items-center justify-between p-2.5 rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)] transition-all text-left ${
              hardwareViewMode
                ? 'bg-brass-container/30 border border-brass/50'
                : 'bg-surface-low hover:bg-surface-container border border-surface-high/60'
            }`}
          >
            <div>
              <div className="font-mono text-[10px] text-[#a98987] uppercase">
                HARDWARE MODE
              </div>
              <div className="text-xs font-bold text-[#e2e2e6] mt-0.5">
                {hardwareViewMode ? 'Soundbox Solo' : 'Dual Deck'}
              </div>
            </div>
            {hardwareViewMode ? (
              <Smartphone className="w-4 h-4 text-brass" />
            ) : (
              <Speaker className="w-4 h-4 text-led-emerald" />
            )}
          </button>
        </div>

        {/* Bottom Hardware Telemetry */}
        <div className="flex items-center justify-between font-mono text-[10px] text-[#a98987] pt-1">
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-led-emerald" />
            <span>BOL-KHATA IOT v2.4</span>
          </span>
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1 text-led-emerald">
              <BatteryCharging className="w-3.5 h-3.5" />
              <span>88%</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1 text-brass">
              <Wifi className="w-3.5 h-3.5" />
              <span>4G VOLTE</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
