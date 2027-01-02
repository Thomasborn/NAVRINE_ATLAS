import SubmitForm from '@/components/submit/SubmitForm';
import StickerBoard from './StickerBoard';

export default function SubmitSignal() {
  return (
    <section className="home-section" id="submit-signal">
      <header className="section-head">
        <span className="section-index">07</span>
        <h2 className="section-title">
          Spotted a <em>signal</em>?
        </h2>
        <p className="section-lede">
          Send us a trend, photography style, prompt, or asset idea. Editors review
          every entry, and accepted submissions get a public credit and a permanent
          Atlas page.
        </p>
      </header>
      <div className="submit-signal-grid">
        <StickerBoard />
        <SubmitForm />
      </div>
    </section>
  );
}
