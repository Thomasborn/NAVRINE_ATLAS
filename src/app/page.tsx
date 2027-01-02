import './home.css';
import OrbitHero from '@/components/hero/OrbitHero';
import SearchSignalsBar from '@/components/home/SearchSignalsBar';
import AtlasIndex from '@/components/home/AtlasIndex';
import DirectionsGrid from '@/components/home/DirectionsGrid';
import SignalsBento from '@/components/home/SignalsBento';
import TagMarquee from '@/components/home/TagMarquee';
import PaletteStrip from '@/components/home/PaletteStrip';
import PromptsShowcase from '@/components/home/PromptsShowcase';
import TrendsTicker from '@/components/home/TrendsTicker';
import JournalShowcase from '@/components/home/JournalShowcase';
import SubmitSignal from '@/components/home/SubmitSignal';
import ClosingCta from '@/components/home/ClosingCta';

export const metadata = {
  title: 'Navrine Atlas // Visual Culture & Creative Intelligence',
  description: 'The definitive visual culture catalog and taste architecture engine mapped by Navrine Studio.',
};

export default function HomePage() {
  return (
    <>
      <OrbitHero />
      <AtlasIndex />
      <SearchSignalsBar />
      <DirectionsGrid />
      <SignalsBento />
      <TagMarquee />
      <PaletteStrip />
      <PromptsShowcase />
      <TrendsTicker />
      <JournalShowcase />
      <SubmitSignal />
      <ClosingCta />
    </>
  );
}
