'use client';
import { useState } from 'react';
import { Chip, Scribble } from './ui';
import ProduceScene from './ProduceScene';

export default function Cta() {
  const [msg, setMsg] = useState('');
  function submit(e) {
    e.preventDefault();
    const v = e.currentTarget.email.value.trim();
    setMsg(/^\S+@\S+\.\S+$/.test(v) ? 'Thanks — your first field note arrives Thursday.' : 'Please enter a valid email address.');
  }
  return (
    <section className="cta">
      <ProduceScene />
      <div className="wrap cta__inner">
        <Chip variant="dark">Season 26 · Now open</Chip>
        <h2 className="serif reveal">Plant your first <Scribble light>row.</Scribble></h2>
        <form className="signup" onSubmit={submit} noValidate>
          <label className="sr" htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" placeholder="you@email.com" autoComplete="email" />
          <button className="btn btn--accent" type="submit">Get the weekly field note</button>
        </form>
        <p className="mono signup__msg" aria-live="polite">{msg}</p>
      </div>
    </section>
  );
}
