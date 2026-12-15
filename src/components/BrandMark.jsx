import React from 'react';

export default function BrandMark({ size = 52, variant = 'color' }) {
  const green = variant === 'white' ? '#F6F1E8' : '#0F4D3F';
  const gold = '#D4A843';
  const cream = variant === 'white' ? '#0F4D3F' : '#F6F1E8';
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M32 4 L56 13 L56 34 C56 48 45 58 32 62 C19 58 8 48 8 34 L8 13 Z" fill={green} />
      <path d="M32 9 L51 16.5 L51 34 C51 45.5 42 53.5 32 57 C22 53.5 13 45.5 13 34 L13 16.5 Z" stroke={gold} strokeWidth="1.5" fill="none" />
      <path d="M26 22 L26 44 M26 22 L36 22 C41.5 22 44.5 25.5 44.5 30 C44.5 34.5 41.5 38 36 38 L26 38" stroke={cream} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M32 11 L33.2 14.2 L36.5 14.4 L33.8 16.5 L34.7 19.8 L32 17.8 L29.3 19.8 L30.2 16.5 L27.5 14.4 L30.8 14.2 Z" fill={gold}/>
      <path d="M20 48 L44 48" stroke={gold} strokeWidth="1.2" strokeLinecap="round" opacity="0.8"/>
    </svg>
  );
}
