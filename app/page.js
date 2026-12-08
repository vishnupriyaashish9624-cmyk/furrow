import { ViewTransition } from 'react';
import Loader from '@/components/Loader';
import Hero from '@/components/Hero';
import Fields from '@/components/Fields';
import Boxes from '@/components/Boxes';
import HowItWorks from '@/components/HowItWorks';
import Stats from '@/components/Stats';
import Growers from '@/components/Growers';
import Calendar from '@/components/Calendar';
import LiveFarm from '@/components/LiveFarm';
import FarmMap from '@/components/FarmMap';
import Voices from '@/components/Voices';
import Shares from '@/components/Shares';
import Faq from '@/components/Faq';
import Cta from '@/components/Cta';
import Marquee from '@/components/Marquee';
import GsapEffects from '@/components/GsapEffects';
import { navSlide } from '@/components/transitions';

export default function Home() {
  return (
    <ViewTransition {...navSlide}>
      <main id="main">
        <Loader />
        <Hero />
        <Marquee dir="left" />
        <Fields />
        <Boxes />
        <div className="stack">
          <HowItWorks />
          <Stats />
          <Growers />
          <Calendar />
        </div>
        <Marquee dir="right" tone="accent" />
        <LiveFarm />
        <FarmMap />
        <Voices />
        <Shares />
        <Faq />
        <Cta />
        <GsapEffects />
      </main>
    </ViewTransition>
  );
}
