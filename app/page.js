import Loader from '@/components/Loader';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Fields from '@/components/Fields';
import Boxes from '@/components/Boxes';
import HowItWorks from '@/components/HowItWorks';
import Stats from '@/components/Stats';
import Growers from '@/components/Growers';
import Calendar from '@/components/Calendar';
import Voices from '@/components/Voices';
import Shares from '@/components/Shares';
import Faq from '@/components/Faq';
import Cta from '@/components/Cta';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import Marquee from '@/components/Marquee';
import GsapEffects from '@/components/GsapEffects';
import SmoothScroll from '@/components/SmoothScroll';

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <main id="top">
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
        <Voices />
        <Shares />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <Reveal />
      <SmoothScroll />
      <GsapEffects />
    </>
  );
}
