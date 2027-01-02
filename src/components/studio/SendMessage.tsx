'use client';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import { STUDIO_EMAIL, gmail } from '@/lib/studio';

/**
 * The form's submit button opens the visitor's email app. Many people have none set up,
 * so Gmail and copying are always offered next to it.
 */
export default function SendMessage({ subject, body, label, opened }: {
  subject: string;
  body: string;
  label: string;
  opened: boolean;
}) {
  const [note, setNote] = useState('');

  const ready = (e: MouseEvent<HTMLButtonElement>) => e.currentTarget.form?.reportValidity() ?? true;

  const openGmail = (e: MouseEvent<HTMLButtonElement>) => {
    if (!ready(e)) return;
    window.open(gmail(subject, body), '_blank', 'noopener');
    setNote('Press Send in the Gmail tab to finish.');
  };

  const copy = async (e: MouseEvent<HTMLButtonElement>) => {
    if (!ready(e)) return;
    try {
      await navigator.clipboard.writeText(`To: ${STUDIO_EMAIL}\nSubject: ${subject}\n\n${body}`);
      setNote(`Message copied. Paste it into an email to ${STUDIO_EMAIL}.`);
    } catch {
      setNote(`Your browser blocked copying. Write to ${STUDIO_EMAIL} instead.`);
    }
  };

  return (
    <div className="send">
      <button type="submit" className="btn btn-primary">
        {label}<span className="btn-icon"></span>
      </button>
      <div className="send-alt">
        <button type="button" onClick={openGmail}>Use Gmail</button>
        <button type="button" onClick={copy}>Copy message</button>
      </div>
      <p className="send-note" aria-live="polite">
        {note || (opened
          ? 'Press Send in your email app to finish. Nothing opened? Use Gmail or copy the message.'
          : <>Opens a ready-written email to {STUDIO_EMAIL}. Nothing is sent until you press Send.</>)}
      </p>
    </div>
  );
}
