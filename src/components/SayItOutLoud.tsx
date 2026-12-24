import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speak, stopSpeaking, useSpeechLangs, type SpeechLang } from '@/lib/speech';

interface SayItOutLoudProps {
  english: string;
  kiswahili?: string;
  /** 'light' for white cards, 'dark' for the navy staff screen. */
  tone?: 'light' | 'dark';
  className?: string;
}

/** Buttons that make the phone speak a phrase in English and, where the phone can, Kiswahili. */
export function SayItOutLoud({ english, kiswahili, tone = 'light', className = '' }: SayItOutLoudProps) {
  const langs = useSpeechLangs();
  const [speaking, setSpeaking] = useState<SpeechLang | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  if (!langs.en) return null;

  const say = (lang: SpeechLang, text: string) => {
    setSpeaking(lang);
    speak(text, lang, () => setSpeaking(null));
  };

  const base =
    tone === 'dark' ? 'btn bg-white/10 text-white hover:bg-white/20' : 'btn btn-secondary';
  const on = tone === 'dark' ? 'btn bg-amber text-navy' : 'btn bg-teal text-white';

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => say('en', english)}
        aria-pressed={speaking === 'en'}
        className={speaking === 'en' ? on : base}
      >
        <Volume2 aria-hidden="true" className="h-5 w-5" />
        Say it out loud
      </button>
      {kiswahili && langs.sw && (
        <button
          type="button"
          lang="sw"
          onClick={() => say('sw', kiswahili)}
          aria-pressed={speaking === 'sw'}
          className={speaking === 'sw' ? on : base}
        >
          <Volume2 aria-hidden="true" className="h-5 w-5" />
          Sema kwa sauti
        </button>
      )}
    </div>
  );
}
