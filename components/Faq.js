'use client';
import { useState } from 'react';
import { faqs } from './data';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="faq section" id="faq">
      <div className="wrap faq__grid">
        <div>
          <Chip>Field 09 · Questions</Chip>
          <h2 className="sec-title serif reveal">
            Asked at <br />the farm <Scribble>gate.</Scribble>
          </h2>
          <p className="sec-lede">Still wondering? Write to the growers directly — someone replies within a day, usually from the field.</p>
          <Scene3D model="can" className="s3d--can" />
        </div>
        <div className="acc">
          {faqs.map((f, k) => (
            <div key={f.q} className={`acc__item${open === k ? ' is-open' : ''}`}>
              <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? -1 : k)}>
                <span className="mono">0.0{k + 1}</span>
                <span className="serif">{f.q}</span>
                <i className="plus" />
              </button>
              <div className="acc__body"><div><p>{f.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
