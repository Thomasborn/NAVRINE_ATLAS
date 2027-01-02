'use client';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { mailto } from '@/lib/studio';
import SendMessage from './SendMessage';

const NEEDS = ['Brand identity', 'Website or product UI', 'Campaign direction', 'Not sure yet'];
const TIMING = ['Flexible', 'Within a month', 'In 1–3 months', 'Later'];

export default function BriefForm({ reference, directions }: {
  reference: string;
  directions: { title: string; image: string }[];
}) {
  const [need, setNeed] = useState(NEEDS[0]);
  const [about, setAbout] = useState('');
  const [ref, setRef] = useState(reference);
  const [timing, setTiming] = useState(TIMING[0]);
  const [opened, setOpened] = useState(false);

  const subject = `Project brief: ${need}`;
  const body = [
    `What I need: ${need}`,
    `Atlas reference: ${ref || 'None yet'}`,
    `Timing: ${timing}`,
    '',
    about,
  ].join('\n');

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = mailto(subject, body);
    setOpened(true);
  };

  return (
    <form className="submit-form brief" id="brief" onSubmit={send}>
      <h2 className="brief-title">Start a project</h2>

      <fieldset>
        <legend>What do you need?</legend>
        <div className="brief-options">
          {NEEDS.map((n) => (
            <label key={n} className="brief-option">
              <input type="radio" name="need" value={n} checked={need === n} onChange={() => setNeed(n)} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-field">
        <label htmlFor="br-about">Tell us about the project</label>
        <textarea
          id="br-about"
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="What you make, who it is for, and what should change"
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="br-ref">Atlas reference (optional)</label>
        <input
          id="br-ref"
          value={ref}
          maxLength={120}
          onChange={(e) => setRef(e.target.value)}
          placeholder="Pick one below, or type a style you like"
        />
        <div className="brief-directions">
          {directions.map((d) => (
            <button
              key={d.title}
              type="button"
              aria-pressed={ref === d.title}
              aria-label={`Use ${d.title} as the reference`}
              title={d.title}
              onClick={() => setRef(ref === d.title ? '' : d.title)}
            >
              <img src={d.image} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="br-timing">When do you want to start?</label>
        <select id="br-timing" value={timing} onChange={(e) => setTiming(e.target.value)}>
          {TIMING.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <SendMessage subject={subject} body={body} label="Email the studio" opened={opened} />
    </form>
  );
}
