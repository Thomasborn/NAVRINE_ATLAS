'use client';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import SendMessage from '@/components/studio/SendMessage';
import { mailto } from '@/lib/studio';

export default function SubmitForm() {
  const [draftOpened, setDraftOpened] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", category:"Aesthetic", title:"", desc:"", source:"", tags:"", images:"" });
  const upd = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(current => ({ ...current, [k]: e.target.value }));
  // No submissions backend yet — hand the entry to the editors' inbox
  const subject = `Atlas submission: ${form.title || "New signal"}`;
  const body = [
    `Name: ${form.name}`, `Email: ${form.email}`, `Category: ${form.category}`, `Title: ${form.title}`,
    `Source: ${form.source}`, `Tags: ${form.tags}`, `References: ${form.images}`, "", form.desc,
  ].join("\n");
  const handle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = mailto(subject, body);
    setDraftOpened(true);
  };

  return (
    <form className="submit-form" onSubmit={handle}>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="sf-name">Name</label>
          <input id="sf-name" value={form.name} onChange={upd("name")} placeholder="Your name" autoComplete="name" required />
        </div>
        <div className="form-field">
          <label htmlFor="sf-email">Email</label>
          <input id="sf-email" type="email" value={form.email} onChange={upd("email")} placeholder="you@studio.com" autoComplete="email" required />
        </div>
        <div className="form-field">
          <label htmlFor="sf-cat">Category</label>
          <select id="sf-cat" value={form.category} onChange={upd("category")}>
            <option>Aesthetic</option>
            <option>Trend</option>
            <option>Photography Style</option>
            <option>Brand Concept</option>
            <option>Viral Pattern</option>
            <option>Prompt</option>
            <option>Asset</option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="sf-title">Title</label>
          <input id="sf-title" value={form.title} onChange={upd("title")} placeholder="e.g. Notes App Manifesto" required />
        </div>
        <div className="form-field full">
          <label htmlFor="sf-desc">Description</label>
          <textarea id="sf-desc" value={form.desc} onChange={upd("desc")} placeholder="Why is this rising? Where have you seen it? Who is it for?" required></textarea>
        </div>
        <div className="form-field">
          <label htmlFor="sf-src">Source / reference</label>
          <input id="sf-src" value={form.source} onChange={upd("source")} placeholder="URL or @handle" />
        </div>
        <div className="form-field">
          <label htmlFor="sf-tags">Tags</label>
          <input id="sf-tags" value={form.tags} onChange={upd("tags")} placeholder="comma, separated, tags" />
        </div>
        <div className="form-field full">
          <label htmlFor="sf-images">Reference images</label>
          <input id="sf-images" value={form.images} onChange={upd("images")} placeholder="Image links — or attach files in the email that opens" />
        </div>
      </div>

      <SendMessage subject={subject} body={body} label="Email the editors" opened={draftOpened} />
    </form>
  );
}
