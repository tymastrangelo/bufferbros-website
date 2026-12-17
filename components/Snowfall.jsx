'use client';

/* Winter snowfall (react-snowfall, canvas), on while the live offer's Snow switch is on
   (dashboard, Marketing → Offers). One layer, `photo`: off-white flakes (--fg) over the hero car. The canvas needs a
   real colour, so the layer reads the token from the stylesheet once it mounts. Pointer events
   are off so the before/after slider still drags. Skipped entirely for reduced motion. The one
   deliberate loop on the site. */
import { useEffect, useState } from 'react';
import Snow from 'react-snowfall';

const LAYERS = {
  photo: { token: '--fg', snowflakeCount: 45, radius: [0.8, 2.6], speed: [0.4, 1.3], wind: [-0.2, 0.9], opacity: 0.85 },
};

export default function Snowfall({ layer = 'photo' }) {
  const [color, setColor] = useState(null);
  const { token, opacity, ...props } = LAYERS[layer];
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setColor(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
  }, [token]);
  if (!color) return null;
  return <Snow {...props} color={color} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity, borderRadius: 'inherit', zIndex: 1 }} />;
}
