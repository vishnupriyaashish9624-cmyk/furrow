import { ViewTransition } from 'react';
import { Chip, Scribble } from '@/components/ui';
import { navSlide } from '@/components/transitions';
import Shop from '@/components/Shop';

export const metadata = { title: 'Farm shop', description: 'Harvest boxes and single produce from the Furrow fields.' };

export default function ShopPage() {
  return (
    <ViewTransition {...navSlide}>
      <main id="main" className="page">
        <section className="page-hero">
          <div className="wrap page-hero__head">
            <Chip>Furrow · Farm shop</Chip>
            <h1 className="page-title serif">Picked at dawn, <br />at your <Scribble>door.</Scribble></h1>
            <p className="sec-lede">Order by Tuesday midnight for Thursday delivery. Every item lists the field it came from.</p>
          </div>
        </section>
        <Shop />
      </main>
    </ViewTransition>
  );
}
