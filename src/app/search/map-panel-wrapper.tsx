'use client';

import dynamic from 'next/dynamic';

const MapPanel = dynamic(() => import('./map-panel'), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});

export default MapPanel;
