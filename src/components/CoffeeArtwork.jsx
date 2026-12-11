import React from 'react';
import { Coffee, CupSoda, Croissant, Sparkles } from 'lucide-react';

export function CoffeeArtwork({ item, compact = false }) {
  const accent = item.accent || '#7A4E2D';
  const Icon =
    item.category === 'Bakery'
      ? Croissant
      : item.category === 'Matcha & Non-Coffee'
        ? Sparkles
        : item.defaultTemp === 'iced'
          ? CupSoda
          : Coffee;

  return (
    <div
      className={`coffee-artwork ${compact ? 'coffee-artwork-compact' : ''}`}
      style={{
        background: `radial-gradient(circle at 25% 20%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(135deg, ${accent} 0%, #1F1713 100%)`,
      }}
    >
      <div className="coffee-artwork-ring" />
      <Icon size={compact ? 22 : 34} strokeWidth={1.75} className="coffee-artwork-icon" />
      {!compact && item.badge && <span className="coffee-artwork-badge">{item.badge}</span>}
    </div>
  );
}
