import { useEffect, useState } from 'react';

/**
 * "Say it out loud": the phone speaks a phrase with its own built-in voice.
 * Helps blind customers, and Deaf customers who want the phone to speak to
 * hearing staff. Nothing is recorded or stored by Deaf-Verified.
 */

export type SpeechLang = 'en' | 'sw';

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function voicesFor(lang: SpeechLang): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang));
}

/** Best voice for a language: a Kenyan one if the phone has it. */
function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const voices = voicesFor(lang);
  return voices.find((v) => /-ke$/i.test(v.lang)) ?? voices.find((v) => v.localService) ?? voices[0];
}

/**
 * Which languages this phone can speak. English uses the default voice when no
 * English voice is listed; Kiswahili is offered only when the phone has a voice.
 */
export function useSpeechLangs(): { en: boolean; sw: boolean } {
  const check = () => ({ en: speechSupported(), sw: voicesFor('sw').length > 0 });
  const [langs, setLangs] = useState(check);
  useEffect(() => {
    if (!speechSupported()) return;
    const update = () => setLangs(check());
    update();
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', update);
  }, []);
  return langs;
}

export function speak(text: string, lang: SpeechLang, onEnd?: () => void): void {
  if (!speechSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? (lang === 'sw' ? 'sw-KE' : 'en-KE');
  u.rate = 0.9;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}
