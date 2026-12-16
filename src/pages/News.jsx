import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';

export default function News() {
  const { campus, campusId, isHighSchool, brandName, divisionLabel } = useSchool();

  const collegeCampusImg = campusId === 'mthatha'
    ? 'https://plainviewcollege.lovable.app/assets/campus-car-Czx72nJM.jpg'
    : '/images/hero/college-workshop.jpg';
  const collegeCampusFallback = '/images/hero/college-workshop.jpg';

  const openDayItem = campusId === 'mthatha' ? {
    tag: 'Event',
    date: '12 April 2027',
    title: 'Open Day at the Mthatha Campus',
    excerpt: 'Tour the Mthatha campus, meet our lecturers, see the learning environment and get help with applications. 09:00–14:00.',
    image: 'https://plainviewcollege.lovable.app/assets/open-day-1-CFE0JpHo.jpg',
    fallback: '/images/hero/hero-students.jpg',
    link: '/contact',
    linkLabel: 'Enquire / reserve',
  } : null;

  const items = isHighSchool ? [
    {
      tag: 'Admissions',
      date: '2027',
      title: `Plainview High School ${campus.label} 2027 applications are open`,
      excerpt: `Applications for Grades 8–12 are now open at the ${campus.label} campus. Give your child a strong CAPS-aligned foundation in a safe, supportive environment.`,
      image: HIGH_SCHOOL_PHOTO,
      fallback: null,
      link: '/apply/high-school',
      linkLabel: 'Apply for High School',
    },
    ...(openDayItem ? [openDayItem] : []),
    {
      tag: 'Shop',
      date: 'New',
      title: `Official ${campus.label} High School uniforms available online`,
      excerpt: `Shop official ${brandName} uniforms, sportswear, matric wear and stationery for the ${campus.label} campus. Pay securely with Yoco or choose cash or card on delivery / pay at school.`,
      image: '/images/hero/shop-uniform.jpg',
      fallback: '/images/hero/shop-uniform.jpg',
      link: '/shop',
      linkLabel: 'Shop now',
    },
    {
      tag: 'Finance',
      date: '2027',
      title: 'Capitec education finance support',
      excerpt: 'Plainview has a Capitec banking/education finance partnership. Eligible families can explore education finance options (subject to approval and terms).',
      image: 'https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg',
      fallback: '/images/hero/about-community.jpg',
      link: '/finance',
      linkLabel: 'View finance options',
    },
    {
      tag: 'Campus',
      date: '2027',
      title: `${campus.label} campus — supporting every learner`,
      excerpt: `Plainview High School at ${campus.label} offers CAPS-aligned learning, caring educators and a safe environment for Grades 8–12.`,
      image: '/images/hero/about-community.jpg',
      fallback: '/images/hero/about-community.jpg',
      link: '/high-school',
      linkLabel: 'Explore High School',
    },
  ] : [
    {
      tag: 'Admissions',
      date: '2027',
      title: `2027 registrations open at ${campus.label} campus`,
      excerpt: `Secure your seat for Business, Engineering, IT, learnerships and skills programmes at the ${campus.label} campus. Limited space available.`,
      image: collegeCampusImg,
      fallback: collegeCampusFallback,
      link: '/apply',
      linkLabel: 'Apply now',
    },
    ...(openDayItem ? [openDayItem] : []),
    {
      tag: 'College',
      date: '2027',
      title: 'Business & Engineering (N4–N6) programmes',
      excerpt: `Apply for Business (18 months) or Engineering (9 months) at the ${campus.label} campus. Accredited, practical and career-focused.`,
      image: '/images/hero/college-workshop.jpg',
      fallback: '/images/hero/college-workshop.jpg',
      link: '/college',
      linkLabel: 'View college programmes',
    },
    {
      tag: 'Finance',
      date: '2027',
      title: 'Capitec education finance partnership',
      excerpt: 'Get up to R500,000 education finance with up to 84 months to repay through our Capitec banking partner (subject to approval and terms).',
      image: 'https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg',
      fallback: '/images/hero/about-community.jpg',
      link: '/finance',
      linkLabel: 'View finance options',
    },
    {
      tag: 'Online Learning',
      date: '2027',
      title: 'Cisco-aligned IT classes available online',
      excerpt: 'Study IT from anywhere in South Africa with practical labs and industry-recognised Cisco Networking Academy learning.',
      image: '/images/hero/online-learning.jpg',
      fallback: '/images/hero/online-learning.jpg',
      link: '/study-online',
      linkLabel: 'Explore online learning',
    },
    {
      tag: 'Shop',
      date: 'New',
      title: `Official ${campus.label} College essentials available online`,
      excerpt: `Shop official ${brandName} apparel, stationery and study essentials for the ${campus.label} campus. Pay with Yoco, cash or card on delivery, or at school.`,
      image: '/images/hero/shop-uniform.jpg',
      fallback: '/images/hero/shop-uniform.jpg',
      link: '/shop',
      linkLabel: 'Shop now',
    },
    {
      tag: 'Learnerships',
      date: '2027',
      title: 'Learnerships & skills development',
      excerpt: `Practical learnership and skills programmes to build workplace readiness. Contact admissions at the ${campus.label} campus for current opportunities.`,
      image: '/images/hero/about-community.jpg',
      fallback: '/images/hero/about-community.jpg',
      link: '/programmes',
      linkLabel: 'View programmes',
    },
  ];

  return (
    <div className="news-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">News &amp; Events</span></div>
          <p className="section-label">News &amp; Events · {campus.label} {divisionLabel}</p>
          <h1>What's happening at {brandName}.</h1>
          <p>Updates, admissions and announcements for {brandName} at the {campus.label} campus.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="cards-3">
            {items.map((item, idx) => (
              <article className="news-card" key={idx}>
                <div className="news-card-media">
                  <img src={item.image} alt={item.title} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; if (item.image === HIGH_SCHOOL_PHOTO) hideUnavailablePhoto(e); else e.currentTarget.src = item.fallback || '/images/hero/hero-students.jpg'; }} />
                </div>
                <div className="news-card-body">
                  <p className="news-meta"><span>{item.tag}</span><span className="dot"></span><span>{item.date}</span></p>
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <div style={{ marginTop: 'auto', paddingTop: '14px' }}>
                    <Link to={item.link} className="link-arrow">{item.linkLabel} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Don't miss out</p>
            <h2 className="section-heading">Ready to join {brandName}?</h2>
            <p className="section-lead">Apply today or contact our team for more information about programmes, fees and admissions at the {campus.label} campus.</p>
          </div>
          <div className="cta-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
