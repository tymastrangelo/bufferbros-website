'use client';

/* Winter snowfall (react-snowfall, canvas), on while the live offer's Snow switch is on
   (dashboard, Marketing → Offers). Two layers: `page` drifts soft gray-blue flakes across the
   whole hero behind the copy (white would vanish on the white page), `photo` puts white flakes
   over the hero car. Pointer events are off so the before/after slider still drags. Skipped
   entirely for reduced motion. The one deliberate loop on the site. */
import { useEffect, useState } from 'react';
import Snow from 'react-snowfall';

const LAYERS = {
  page: { color: '#c3d0de', snowflakeCount: 70, radius: [1, 3.2], speed: [0.3, 1.1], wind: [-0.2, 0.9], opacity: 0.9 },
  photo: { color: '#ffffff', snowflakeCount: 45, radius: [0.8, 2.6], speed: [0.4, 1.3], wind: [-0.2, 0.9], opacity: 0.85 },
};

export default function Snowfall({ layer = 'photo' }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  if (!on) return null;
  const { opacity, ...props } = LAYERS[layer];
  return <Snow {...props} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity, borderRadius: 'inherit', zIndex: layer === 'page' ? 0 : 1 }} />;
}
