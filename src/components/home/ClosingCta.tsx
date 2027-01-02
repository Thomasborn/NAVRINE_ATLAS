import Link from 'next/link';
import { briefHref } from '@/lib/studio';
import AmbientVideo from './AmbientVideo';
import ChromeKnot from './ChromeKnot';

export default function ClosingCta() {
  return (
    <section className="closing-cta">
      <AmbientVideo name="hf-a4d6275d" className="closing-video" />
      <ChromeKnot />
      <h2 className="closing-title">
        Read the signals.
        <br />
        <em>Design the future.</em>
      </h2>
      <p className="closing-sub">
        Turn the Atlas into your brand direction — aesthetics, palettes, and
        prompt grammar applied to your next launch.
      </p>
      <div className="closing-ctas">
        <Link href={briefHref()} className="btn btn-primary">
          Start a project<span className="btn-icon"></span>
        </Link>
        <Link href="/submit" className="btn btn-ghost">Submit a Signal</Link>
      </div>
    </section>
  );
}
