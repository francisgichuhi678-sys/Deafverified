import { useEffect, useRef, useState } from 'react';
import { Monitor, PenLine, Reply } from 'lucide-react';
import { FullScreen } from '@/components/FullScreen';

const IDLE_MS = 60_000;

type Role = 'customer' | 'staff';

type View =
  | { kind: 'home' }
  | { kind: 'compose'; role: Role }
  | { kind: 'shown'; role: Role };

export interface ConversationPrefill {
  text: string;
  seq: number;
}

interface CounterConversationProps {
  variant: 'page' | 'counter';
  businessName?: string;
  onExitCounter?: () => void;
  prefill?: ConversationPrefill | null;
  onPrefillConsumed?: () => void;
}

export function CounterConversation({
  variant,
  businessName,
  onExitCounter,
  prefill,
  onPrefillConsumed,
}: CounterConversationProps) {
  const [view, setView] = useState<View>({ kind: 'home' });
  const [draft, setDraft] = useState('');
  const activityRef = useRef(Date.now());

  const reset = () => {
    setView({ kind: 'home' });
    setDraft('');
    activityRef.current = Date.now();
  };

  useEffect(() => {
    const onActivity = () => {
      activityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);
    const timer = window.setInterval(() => {
      if (Date.now() - activityRef.current >= IDLE_MS) reset();
    }, 5_000);
    return () => {
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setDraft(prefill.text);
    setView({ kind: 'compose', role: 'customer' });
    activityRef.current = Date.now();
    onPrefillConsumed?.();
  }, [prefill, onPrefillConsumed]);

  const startCompose = (role: Role) => {
    setDraft('');
    setView({ kind: 'compose', role });
    activityRef.current = Date.now();
  };

  const show = () => {
    if (view.kind !== 'compose' || !draft.trim()) return;
    setView({ kind: 'shown', role: view.role });
    activityRef.current = Date.now();
  };

  const home = (
    <HomeChoices
      compact={variant === 'page'}
      onWrite={() => startCompose('customer')}
      onStaffReply={() => startCompose('staff')}
    />
  );

  if (variant === 'counter') {
    return (
      <main
        className="fixed inset-0 z-50 flex flex-col overflow-auto bg-cream px-4 py-6"
        aria-label={`Counter mode for ${businessName}`}
      >
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
          <div className="flex items-center justify-between gap-4">
            <p className="font-bold text-navy-soft">{businessName}</p>
            <button
              type="button"
              onClick={onExitCounter}
              className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-navy/15 bg-white px-4 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
            >
              <Monitor aria-hidden="true" className="mr-2 h-5 w-5" />
              Exit counter mode
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-10">
            {view.kind === 'home' && home}
          </div>
        </div>
        {view.kind === 'compose' && (
          <ComposeScreen
            role={view.role}
            draft={draft}
            onDraftChange={(value) => {
              setDraft(value);
              activityRef.current = Date.now();
            }}
            onShow={show}
            onBack={reset}
          />
        )}
        {view.kind === 'shown' && (
          <ShownScreen
            role={view.role}
            text={draft.trim()}
            onReplyAgain={() => startCompose(view.role === 'customer' ? 'staff' : 'customer')}
            onDone={reset}
          />
        )}
      </main>
    );
  }

  return (
    <section aria-labelledby="conversation-heading" className="mt-12">
      <h2 id="conversation-heading" className="text-xl font-bold">
        Write to each other
      </h2>
      {view.kind === 'home' && <div className="mt-4">{home}</div>}
      {view.kind === 'compose' && (
        <ComposeScreen
          role={view.role}
          draft={draft}
          onDraftChange={(value) => {
            setDraft(value);
            activityRef.current = Date.now();
          }}
          onShow={show}
          onBack={reset}
        />
      )}
      {view.kind === 'shown' && (
        <ShownScreen
          role={view.role}
          text={draft.trim()}
          onReplyAgain={() => startCompose(view.role === 'customer' ? 'staff' : 'customer')}
          onDone={reset}
        />
      )}
    </section>
  );
}

function HomeChoices({
  compact = false,
  onWrite,
  onStaffReply,
}: {
  compact?: boolean;
  onWrite: () => void;
  onStaffReply: () => void;
}) {
  if (compact) {
    return (
      <div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onWrite}
            className="flex min-h-20 items-center gap-3 rounded-[20px] bg-teal px-5 text-left text-lg font-bold text-white transition duration-150 hover:bg-teal-dark active:scale-[0.98]"
          >
            <PenLine aria-hidden="true" className="h-6 w-6 shrink-0" />
            I want to write a message
          </button>
          <button
            type="button"
            onClick={onStaffReply}
            className="flex min-h-20 items-center gap-3 rounded-[20px] bg-white px-5 text-left text-lg font-bold text-navy ring-[1.5px] ring-navy/15 transition duration-150 hover:ring-teal active:scale-[0.98]"
          >
            <Reply aria-hidden="true" className="h-6 w-6 shrink-0 text-teal" />
            Staff: reply to the customer
          </button>
        </div>
        <p className="mt-3 text-sm text-navy-soft">
          One screen, passed back and forth. Nothing is sent or saved.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <button
        type="button"
        onClick={onWrite}
        className="flex min-h-32 w-full max-w-md items-center justify-center gap-3 rounded-[24px] bg-teal p-6 text-2xl font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
      >
        <PenLine aria-hidden="true" className="h-8 w-8" />
        I want to write
      </button>
      <button
        type="button"
        onClick={onStaffReply}
        className="flex min-h-32 w-full max-w-md items-center justify-center gap-3 rounded-[24px] bg-white p-6 text-2xl font-bold text-navy ring-[1.5px] ring-navy/15 transition-colors duration-150 hover:ring-teal"
      >
        <Reply aria-hidden="true" className="h-8 w-8 text-teal" />
        Staff reply
      </button>
      <p className="text-center text-navy-soft">
        One screen, passed back and forth on the business&apos;s device.
      </p>
    </div>
  );
}

interface ComposeScreenProps {
  role: Role;
  draft: string;
  onDraftChange: (value: string) => void;
  onShow: () => void;
  onBack: () => void;
}

function ComposeScreen({
  role,
  draft,
  onDraftChange,
  onShow,
  onBack,
}: ComposeScreenProps) {
  return (
    <FullScreen
      label={role === 'customer' ? 'Customer writes' : 'Staff reply'}
      onClose={onBack}
    >
      <label
        htmlFor="conversation-draft"
        className="text-2xl font-bold text-navy"
      >
        {role === 'customer'
          ? 'Type your message'
          : 'Staff: type your reply'}
      </label>
      <textarea
        id="conversation-draft"
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        rows={3}
        autoFocus
        style={{ fontSize: '24px' }}
        className="mt-4 w-full max-w-xl rounded-2xl border-[1.5px] border-navy/15 bg-white p-4"
        onClick={(event) => event.stopPropagation()}
      ></textarea>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onShow();
        }}
        disabled={!draft.trim()}
        className="mt-6 inline-flex min-h-14 items-center rounded-full bg-teal px-8 text-xl font-bold text-white transition-colors duration-150 hover:bg-teal-dark disabled:opacity-50"
      >
        {role === 'customer' ? 'Show to staff' : 'Show to customer'}
      </button>
      <p className="mt-4 text-navy-soft">
        Nothing is sent or saved. This clears after 60 seconds idle.
      </p>
    </FullScreen>
  );
}

interface ShownScreenProps {
  role: Role;
  text: string;
  onReplyAgain: () => void;
  onDone: () => void;
}

function ShownScreen({ role, text, onReplyAgain, onDone }: ShownScreenProps) {
  return (
    <FullScreen
      label={role === 'customer' ? 'Message to staff' : 'Staff reply'}
      onClose={onDone}
    >
      <p
        className="break-words px-2 font-bold"
        style={{ fontSize: 'clamp(2.5rem, 9vw, 7rem)', lineHeight: 1.1 }}
      >
        {text}
      </p>
      {role === 'customer' ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onReplyAgain();
          }}
          className="mt-8 inline-flex min-h-16 items-center rounded-full bg-teal px-8 text-2xl font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
        >
          Staff: tap to reply
        </button>
      ) : (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onReplyAgain();
            }}
            className="inline-flex min-h-14 items-center rounded-full border-[1.5px] border-navy/15 bg-white px-6 text-xl font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
          >
            Reply again
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDone();
            }}
            className="inline-flex min-h-14 items-center rounded-full bg-teal px-6 text-xl font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
          >
            Done (clear)
          </button>
        </div>
      )}
      <p className="mt-4 text-navy-soft">
        One screen, passed back and forth. This clears after 60 seconds idle.
      </p>
    </FullScreen>
  );
}
