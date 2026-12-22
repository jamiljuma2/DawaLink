'use client';

import { ChevronDown, MapPin, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { counties } from '@/lib/kenya';

export default function HomeSearch() {
  const [error, setError] = useState('');
  const [county, setCounty] = useState('');
  const [countyOpen, setCountyOpen] = useState(false);
  const countyPicker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (!countyPicker.current?.contains(event.target as Node)) setCountyOpen(false);
    }

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);

  function locate() {
    setError('');
    if (!navigator.geolocation) {
      setError('Location is not supported in this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
      const form = document.getElementById('home-search') as HTMLFormElement;
      for (const [name, value] of [
        ['lat', String(position.coords.latitude)],
        ['lon', String(position.coords.longitude)],
      ]) {
        let field = form.elements.namedItem(name) as HTMLInputElement | null;
        if (!field) {
          field = document.createElement('input');
          field.type = 'hidden';
          field.name = name;
          form.append(field);
        }
        field.value = value;
      }
      form.requestSubmit();
    }, () => setError('Location unavailable. Choose a county instead.'), { timeout: 10000 });
  }

  return <>
    <form id="home-search" className="home-search" action="/search">
      <label className="home-search-field">
        <Search size={20} />
        <span>
          <small>Medicine</small>
          <input name="q" aria-label="Medicine name" placeholder="Name, brand or ingredient" />
        </span>
      </label>
      <div className="home-search-location" ref={countyPicker}>
        <span id="home-county-label">County</span>
        <input type="hidden" name="county" value={county} />
        <button
          type="button"
          className="home-county-trigger"
          aria-label={`County: ${county || 'Any county'}`}
          aria-haspopup="menu"
          aria-expanded={countyOpen}
          aria-controls="home-county-options"
          onClick={() => setCountyOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setCountyOpen(true);
            }
            if (event.key === 'Escape') setCountyOpen(false);
          }}
        >
          <span>{county || 'Any county'}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        {countyOpen && <div id="home-county-options" className="home-county-menu" role="menu" aria-label="Choose county" onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setCountyOpen(false);
            countyPicker.current?.querySelector('button')?.focus();
          }
        }}>
          <button type="button" role="menuitemradio" aria-checked={!county} className="home-county-option" onClick={() => { setCounty(''); setCountyOpen(false); }}>Any county</button>
          {counties.map((item) => <button
            type="button"
            role="menuitemradio"
            aria-checked={county === item}
            className="home-county-option"
            key={item}
            onClick={() => { setCounty(item); setCountyOpen(false); }}
          >{item}</button>)}
        </div>}
      </div>
      <label className="home-search-town">
        <span>Town or area</span>
        <input name="town" aria-label="Town or area" placeholder="Optional" />
      </label>
      <button className="home-search-submit">Find medicine</button>
    </form>
    <div className="home-search-meta">
      <button type="button" className="home-location-button" onClick={locate} aria-label="Use current location">
        <MapPin size={16} />Use current location
      </button>
    </div>
    {error && <small className="home-search-error">{error}</small>}
  </>;
}
