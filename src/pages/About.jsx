import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';

function CheckIcon() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

export default function About() {
  const { campusId, campus, isHighSchool, divisionLabel, brandName, testimonials, contact } = useSchool();

  const heroImg = isHighSchool
    ? HIGH_SCHOOL_PHOTO
    : (campusId === 'mthatha'
      ? 'https://plainviewcollege.lovable.app/assets/campus-car-Czx72nJM.jpg'
      : '/images/hero/college-workshop.jpg');
  const heroFallback = isHighSchool ? '/images/hero/highschool-learners.jpg' : '/images/hero/college-workshop.jpg';
  const storyImg = isHighSchool
    ? HIGH_SCHOOL_PHOTO
    : (campusId === 'mthatha'
      ? 'https://plainviewcollege.lovable.app/assets/hero-students-DKpPWNKM.jpg'
      : '/images/hero/hero-students.jpg');
  const storyFallback = isHighSchool ? '/images/hero/about-community.jpg' : '/images/hero/hero-students.jpg';

  return (
    <div className="about-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">About Us</span></div>
          <p className="section-label">About {brandName} · {campus.label}</p>
          <h1>Rooted in community. Built for your future.</h1>
          <p>
            {isHighSchool
              ? `Plainview High School at the ${campus.label} campus offers CAPS-aligned education for Grades 8–12 in a safe, supportive environment.`
              : `Plainview College is a private technical and vocational college offering affordable, accredited education that opens real doors — serving the ${campus.label} campus and online learners.`}
          </p>
        </div>
      </section>

      <section className="split">
        <div className="split-media">
          <img src={heroImg} alt={isHighSchool ? `Plainview High School ${campus.label}` : `Plainview College ${campus.label} campus`} onError={(e) => { e.currentTarget.onerror = null; if (isHighSchool) hideUnavailablePhoto(e); else e.currentTarget.src = heroFallback; }} />
        </div>
        <div className="split-content">
          <p className="section-label">Our story</p>
          <h2 className="section-heading">More than a {isHighSchool ? 'school' : 'college'}. <span className="green">A place to belong.</span></h2>
          <p className="section-lead">
            {isHighSchool
              ? `Plainview High School was built to give learners in ${campus.label} a strong, caring start. We focus on quality teaching, discipline, support and real confidence for every grade.`
              : `Plainview College was founded to give young South Africans access to quality, practical education. Trusted by Eastern Cape families since 2020, we serve learners at our ${campus.label} campus, with online learning also available.`}
          </p>
          <p className="section-lead" style={{ marginTop: '-8px' }}>
            {isHighSchool
              ? 'Our CAPS-aligned curriculum, dedicated educators and supportive environment help learners grow academically and personally — from Grade 8 through to matric.'
              : 'We offer nationally examined Business, Engineering and IT programmes, plus learnerships and skills development opportunities. Every programme is built around one goal: helping students gain the skills, confidence and qualifications to build meaningful futures.'}
          </p>
          <div className="split-actions">
            <Link to="/programmes" className="btn btn-primary">Explore Programmes</Link>
            <Link to="/contact" className="btn btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px' }}>
            <p className="section-label centered">Our values</p>
            <h2 className="section-heading">What we stand for.</h2>
            <p className="section-lead" style={{ marginInline: 'auto' }}>The principles that guide how we teach, support and grow our {isHighSchool ? 'learners' : 'students'} every day.</p>
          </div>
          <div className="cards-3">
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2l7 3v5c0 5.25-3.5 8.74-7 10-3.5-1.26-7-4.75-7-10V5l7-3z"/></svg></div>
              <h3>Quality &amp; Integrity</h3>
              <p>{isHighSchool ? 'We deliver CAPS-aligned education and hold ourselves to high standards in everything we do.' : 'We deliver accredited, nationally examined programmes and hold ourselves to high standards in everything we do.'}</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon gold"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg></div>
              <h3>Care &amp; Support</h3>
              <p>Every {isHighSchool ? 'learner' : 'student'} matters. We create a supportive environment where people feel seen, guided and encouraged to succeed.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
              <h3>Opportunity &amp; Growth</h3>
              <p>{isHighSchool ? 'We prepare learners for matric, further study and future careers with a strong academic foundation.' : 'We believe education should lead somewhere. Our programmes create real pathways into work, learnerships and further study.'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="split reverse">
        <div className="split-media">
          <img src={storyImg} alt={isHighSchool ? 'Supportive school environment' : `Plainview College students at ${campus.label}`} onError={(e) => { e.currentTarget.onerror = null; if (isHighSchool) hideUnavailablePhoto(e); else e.currentTarget.src = storyFallback; }} />
        </div>
        <div className="split-content">
          <p className="section-label">Why {brandName}</p>
          <h2 className="section-heading">Education that makes a <span className="green">real difference.</span></h2>
          <ul className="check-list">
            {isHighSchool ? (
              <>
                <li><CheckIcon /> Registered with the Department of Basic Education (DBE)</li>
                <li><CheckIcon /> Umalusi quality-assured standards</li>
                <li><CheckIcon /> CAPS-aligned curriculum for Grades 8–12</li>
                <li><CheckIcon /> Safe, supportive learning environment at the {campus.label} campus</li>
                <li><CheckIcon /> Caring educators and structured learner support</li>
                <li><CheckIcon /> Affordable education with clear payment options</li>
              </>
            ) : (
              <>
                <li><CheckIcon /> Registered with the Department of Higher Education &amp; Training (DHET)</li>
                <li><CheckIcon /> QCTO-aligned occupational quality assurance</li>
                <li><CheckIcon /> Cisco Networking Academy / Cisco-aligned IT training</li>
                <li><CheckIcon /> {campus.label} campus, plus online learning options</li>
                <li><CheckIcon /> Consistent college offering across our campuses</li>
                <li><CheckIcon /> Practical, career-focused training for the South African market</li>
                <li><CheckIcon /> Learnerships and skills development opportunities</li>
                <li><CheckIcon /> Capitec education finance banking partner (subject to approval)</li>
              </>
            )}
          </ul>
          <div className="split-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/finance" className="btn btn-outline">Fees &amp; Finance</Link>
          </div>
        </div>
      </section>

      {/* Registrations / partners */}
      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Registrations &amp; partners</p>
              <h2 className="section-heading">Recognised, registered, and supported.</h2>
            </div>
          </div>
          <div className="cards-4">
            {isHighSchool ? (
              <>
                <div className="feature-card">
                  <img src="/images/accreditation/dbe.png" alt="Department of Basic Education" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>DBE</h3>
                  <p>Registered with the Department of Basic Education (Basic Education).</p>
                </div>
                <div className="feature-card">
                  <img src="/images/accreditation/umalusi.png" alt="Umalusi" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>Umalusi</h3>
                  <p>Quality assurance aligned to South African education standards.</p>
                </div>
                <div className="feature-card">
                  <img src="/images/accreditation/cisco.png" alt="Cisco" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>Cisco</h3>
                  <p>Digital skills exposure and Cisco-aligned learning opportunities.</p>
                </div>
                <div className="feature-card">
                  <img src="https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg" alt="Capitec" style={{ width: 72, height: 44, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--line)', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>Capitec</h3>
                  <p>Banking/education finance partner (subject to Capitec approval and terms).</p>
                </div>
              </>
            ) : (
              <>
                <div className="feature-card">
                  <img src="/images/accreditation/dhet.webp" alt="DHET" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>DHET</h3>
                  <p>Registered with the Department of Higher Education &amp; Training (Higher Education).</p>
                </div>
                <div className="feature-card">
                  <img src="/images/accreditation/qcto.png" alt="QCTO" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>QCTO</h3>
                  <p>Occupational quality assurance aligned to QCTO requirements.</p>
                </div>
                <div className="feature-card">
                  <img src="/images/accreditation/cisco.png" alt="Cisco Networking Academy" style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>Cisco</h3>
                  <p>Cisco Networking Academy partner for IT and networking skills.</p>
                </div>
                <div className="feature-card">
                  <img src="/images/accreditation/chieta.png" alt="CHIETA" style={{ width: 72, height: 40, objectFit: 'contain', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>CHIETA</h3>
                  <p>Sector education and training alignment (as listed by Plainview).</p>
                </div>
                <div className="feature-card">
                  <img src="https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg" alt="Capitec" style={{ width: 72, height: 44, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--line)', marginBottom: '12px' }} onError={(e)=>{e.currentTarget.style.display='none';}} />
                  <h3>Capitec</h3>
                  <p>Banking/education finance partner (up to R500,000, up to 84 months, subject to approval).</p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Success stories */}
      <section className="shop-section-alt">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Success stories</p>
              <h2 className="section-heading">{isHighSchool ? 'A school community families trust.' : 'Real stories from our graduates.'}</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>
                {isHighSchool
                  ? `Trusted by Eastern Cape families since 2020. Plainview High School in ${campus.label} focuses on safe learning, support and strong results.`
                  : 'Our students and graduates are proof that practical, supported education can open real doors.'}
              </p>
            </div>
          </div>
          {isHighSchool ? (
            <div className="cards-3">
              <div className="feature-card">
                <h3>Safe, supportive learning</h3>
                <p>We create a structured environment where learners feel known, supported and ready to do their best.</p>
              </div>
              <div className="feature-card">
                <h3>CAPS-aligned teaching</h3>
                <p>Lessons are built around the CAPS curriculum so learners are prepared for every grade and for matric.</p>
              </div>
              <div className="feature-card">
                <h3>Family trust</h3>
                <p>Trusted by Eastern Cape families since 2020 for quality education and a caring school community.</p>
              </div>
            </div>
          ) : (
            <div className="cards-3">
              {testimonials.map((item) => (
                <div className="feature-card testimonial-card" key={item.name}>
                  <div className="testimonial-quote-mark" aria-hidden="true">“</div>
                  <p className="testimonial-quote">{item.quote}</p>
                  <div className="testimonial-person">
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="stats-band">
        <div className="container stats-band-inner">
          <div className="stat-item"><span className="num">1,500+</span><span className="label">Students trained</span></div>
          <div className="stat-item"><span className="num">2</span><span className="label">Campuses</span></div>
          <div className="stat-item"><span className="num">{isHighSchool ? 'Grades 8–12' : 'N4–N6'}</span><span className="label">{isHighSchool ? 'CAPS-aligned' : 'Accredited programmes'}</span></div>
          <div className="stat-item"><span className="num">2020</span><span className="label">Trusted since</span></div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Join {brandName}</p>
            <h2 className="section-heading">Start your journey today.</h2>
            <p className="section-lead">Applications are open. Take the first step at the {campus.label} campus.</p>
          </div>
          <div className="cta-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline">Talk to Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
