'use client';
import { startTransition, useRef, useState, ViewTransition } from 'react';
import { boxes, products, slug, u } from './data';
import { useBasket } from './Basket';
import { morph } from './transitions';

const CATS = ['All', 'Vegetables', 'Fruit', 'Pantry', 'Garden'];

function AddButton({ item, imgRef, label }) {
  const { add } = useBasket();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`btn btn--dark btn--sm add-btn${done ? ' is-done' : ''}`}
      aria-label={`Add ${item.name} to basket, €${item.price.toFixed(2)}`}
      onClick={() => {
        add(item, imgRef.current);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      <span className="btn__ico btn__ico--accent" aria-hidden="true">
        <svg viewBox="0 0 16 16">{done ? <path d="M3 8l3 3 7-7" /> : <path d="M8 3v10M3 8h10" />}</svg>
      </span>
      {done ? 'Added' : label}
    </button>
  );
}

function BoxTile({ b }) {
  const img = useRef(null);
  const item = { id: `box-${slug(b.name)}`, name: b.name, price: b.price, img: b.img };
  return (
    <li className="product product--box" id={slug(b.name)}>
      <div className="product__img">
        <ViewTransition name={`box-${slug(b.name)}`} {...morph}>
          <img ref={img} src={u(b.img, 700)} alt={b.name} />
        </ViewTransition>
        <span className="price serif">€{b.price}</span>
      </div>
      <div className="product__body">
        <span className="mono product__cat">{b.cat} · {b.level}</span>
        <h3 className="serif">{b.name}</h3>
        <p className="mono product__unit">{b.inside}</p>
        <AddButton item={item} imgRef={img} label="Add box" />
      </div>
    </li>
  );
}

function ProductCard({ p }) {
  const img = useRef(null);
  return (
    <li className="product">
      <div className="product__img">
        <img ref={img} src={u(p.img, 600)} alt={p.name} loading="lazy" />
        <span className="price serif">€{p.price.toFixed(2)}</span>
      </div>
      <div className="product__body">
        <span className="mono product__cat">{p.cat}</span>
        <h3 className="serif">{p.name}</h3>
        <p className="mono product__unit">{p.unit}</p>
        <AddButton item={p} imgRef={img} label="Add to basket" />
      </div>
    </li>
  );
}

/** Shop grid: harvest boxes (morph from the home deck) + single produce with a category filter. */
export default function Shop() {
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? products : products.filter((p) => p.cat === cat);

  return (
    <>
      <section className="wrap shop-block" aria-labelledby="shop-boxes">
        <h2 id="shop-boxes" className="shop-h mono">Harvest boxes · weekly</h2>
        <ul className="products products--boxes">
          {boxes.map((b) => <BoxTile key={b.name} b={b} />)}
        </ul>
      </section>

      <section className="wrap shop-block" aria-labelledby="shop-market">
        <div className="shop-bar">
          <h2 id="shop-market" className="shop-h mono">Market stall</h2>
          <div className="filters" role="group" aria-label="Filter by category">
            {CATS.map((c) => (
              <button key={c} type="button" className={c === cat ? 'is-active' : ''} aria-pressed={c === cat} onClick={() => startTransition(() => setCat(c))}>{c}</button>
            ))}
          </div>
        </div>
        <ViewTransition key={cat} enter="auto" default="none">
          <ul className="products">
            {list.map((p) => <ProductCard key={p.id} p={p} />)}
          </ul>
        </ViewTransition>
      </section>
    </>
  );
}
