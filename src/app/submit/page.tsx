import type { Metadata } from 'next';
import SubmitForm from '@/components/submit/SubmitForm';

export const metadata: Metadata = {
  title: 'Submit a signal — Navrine Atlas',
  description: 'Send the Atlas editors a trend, aesthetic, photography style, prompt or asset idea.',
};

export default function SubmitPage() {
  return (
    <section id="submit">
      <div className="shell">
        <div className="submit-wrap">
          <div className="submit-info">
            <span className="eyebrow" style={{marginBottom:18, display:"block"}}>Submit to the Atlas</span>
            <h1 className="section-title">Spotted a <em>signal</em>?</h1>
            <p>Submit a trend, aesthetic, photography style, prompt, viral pattern, or asset idea. Editors review every entry. Accepted submissions get a public credit and a permanent Atlas page.</p>
            <ul className="info-list">
              <li><span className="ix">01</span><span className="it">Trend &amp; aesthetic submissions</span></li>
              <li><span className="ix">02</span><span className="it">Photography &amp; visual references</span></li>
              <li><span className="ix">03</span><span className="it">Brand concepts &amp; design systems</span></li>
              <li><span className="ix">04</span><span className="it">Viral content patterns</span></li>
              <li><span className="ix">05</span><span className="it">Prompts &amp; asset packs</span></li>
            </ul>
          </div>

          <SubmitForm />
        </div>
      </div>
    </section>
  );
}
