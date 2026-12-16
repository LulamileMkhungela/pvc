import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

const photos = {
  highschool: [
    { src: 'https://plainviewcollege.co.za/wp-content/uploads/2026/05/WhatsApp-Image-2025-12-12-at-21.15.15_729fc79c.jpg', alt: 'High school image published on the Plainview website' },
    { src: 'https://plainviewcollege.co.za/wp-content/uploads/2026/05/Open-Day-Image4.jpg', alt: 'High school open day image published on the Plainview website' },
  ],
  college: [
    { src: 'https://plainviewcollege.lovable.app/assets/campus-car-Czx72nJM.jpg', alt: 'Campus image published on the Plainview website' },
    { src: 'https://plainviewcollege.lovable.app/assets/hero-students-DKpPWNKM.jpg', alt: 'Students image published on the Plainview website' },
  ],
};
export default function Gallery() {
  const { campus, isHighSchool, brandName } = useSchool();
  // The source does not identify Johannesburg-specific photos; do not mislabel them.
  const items = campus.id === 'mthatha' ? photos[isHighSchool ? 'highschool' : 'college'] : [];
  return <div className="gallery-page">
    <section className="page-hero"><div className="container">
      <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Gallery</span></div>
      <p className="section-label">{campus.label} · {brandName}</p><h1>Gallery</h1>
      <p>Explore images published on the Plainview website.</p>
    </div></section>
    <section className="shop-section"><div className="container">
      {items.length ? <div className="gallery-grid">{items.map(item => <figure key={item.src}>
        <img src={item.src} alt={item.alt} loading="lazy" onError={e => { e.currentTarget.hidden = true; e.currentTarget.nextSibling.hidden = false; }} />
        <p hidden>Image not available.</p><figcaption>{item.alt}</figcaption>
      </figure>)}</div> : <p>Images for this campus are not available yet.</p>}
    </div></section>
  </div>;
}
