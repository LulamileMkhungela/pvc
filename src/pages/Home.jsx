import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../utils/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { IconArrowRight, IconShield, IconTruck, IconStore, IconBook, IconUsers, IconAward } from '../components/Icons.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';
import '../styles/shop.css';

function CheckIcon() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

export default function Home() {
  const { campusId, campus, division, isHighSchool, divisionLabel, brandName, contact, testimonials } = useSchool();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    let alive = true;
    const params = new URLSearchParams({ featured: 'true', school: division, branch: campusId });
    get(`/api/products?${params.toString()}`)
      .then(r => { if (alive) setFeatured((r.products || []).slice(0, 4)); })
      .catch(() => { if (alive) setFeatured([]); });
    return () => { alive = false; };
  }, [campusId, division]);

  const heroImage = isHighSchool
    ? HIGH_SCHOOL_PHOTO
    : (campusId === 'mthatha'
      ? 'https://plainviewcollege.lovable.app/assets/hero-students-DKpPWNKM.jpg'
      : '/images/hero/hero-students.jpg');
  const heroFallback = '/images/hero/hero-students.jpg';
  const heroAlt = isHighSchool
    ? 'Image published for High School on the Plainview website'
    : `Plainview College students at ${campus.label} campus`;
  const aboutImage = isHighSchool
    ? HIGH_SCHOOL_PHOTO
    : (campusId === 'mthatha'
      ? 'https://plainviewcollege.lovable.app/assets/campus-car-Czx72nJM.jpg'
      : '/images/hero/college-workshop.jpg');
  const aboutFallback = isHighSchool ? '/images/hero/about-community.jpg' : '/images/hero/college-workshop.jpg';
  const aboutAlt = isHighSchool
    ? 'Image published for High School on the Plainview website'
    : `Plainview College ${campus.label} campus`;

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-media">
          <img src={heroImage} alt={heroAlt} onError={(e) => { if (isHighSchool) hideUnavailablePhoto(e); else { e.currentTarget.onerror = null; e.currentTarget.src = heroFallback; } }} />
          <div className="hero-overlay" />
        </div>
        <div className="container hero-content">
          <p className="hero-eyebrow">{campus.label} Campus · {divisionLabel}</p>
          <h1>
            {isHighSchool ? (
              <>A strong start for every learner. <span className="gold">A future built with confidence.</span></>
            ) : (
              <>Education that opens doors. <span className="gold">A future you can build.</span></>
            )}
          </h1>
          <p className="hero-lead">
            {isHighSchool
              ? `Plainview High School at the ${campus.label} campus offers CAPS-aligned education for Grades 8–12 in a safe, supportive environment.`
              : `Plainview College at the ${campus.label} campus offers accredited Business, Engineering and IT programmes — with practical skills and real support.`}
          </p>
          <div className="hero-actions">
            <Link to="/apply" className="btn btn-gold">Apply Now</Link>
            <Link to="/programmes" className="btn btn-outline-white">View Programmes</Link>
            <Link to="/shop" className="btn btn-outline-white">Shop</Link>
          </div>
          <div className="hero-stats">
            {isHighSchool ? (
              <>
                <div className="hero-stat"><span className="num">Grades 8–12</span><span className="label">CAPS curriculum</span></div>
                <div className="hero-stat"><span className="num">2027</span><span className="label">Applications open</span></div>
                <div className="hero-stat"><span className="num">R100</span><span className="label">Application fee</span></div>
                <div className="hero-stat"><span className="num">{campus.label}</span><span className="label">Selected campus</span></div>
              </>
            ) : (
              <>
                <div className="hero-stat"><span className="num">DHET</span><span className="label">Registered</span></div>
                <div className="hero-stat"><span className="num">N4–N6</span><span className="label">Business & Engineering</span></div>
                <div className="hero-stat"><span className="num">R100</span><span className="label">Application fee</span></div>
                <div className="hero-stat"><span className="num">{campus.label}</span><span className="label">Selected campus</span></div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* TRUST / ACCREDITATION BAR */}
      <div className="trust-bar">
        <div className="container trust-bar-inner">
          <span className="trust-bar-label">Registrations &amp; partners</span>
          <div className="trust-marquee" aria-label="Registrations and partners">
            <div className="trust-track">
              {isHighSchool ? (
                <>
                  <span className="trust-item"><img src="/images/accreditation/dbe.svg" alt="Department of Basic Education" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>Registered with DBE (Basic Education)</span></span>
                  <span className="trust-item"><img src="/images/accreditation/umalusi.svg" alt="Umalusi" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>Umalusi quality assurance</span></span>
                  <span className="trust-item"><img src="/images/accreditation/cisco.svg" alt="Cisco" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>Cisco digital skills</span></span>
                </>
              ) : (
                <>
                  <span className="trust-item"><img src="/images/accreditation/dhet.svg" alt="Department of Higher Education and Training" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>Registered with DHET (Higher Education)</span></span>
                  <span className="trust-item"><img src="/images/accreditation/qcto.svg" alt="QCTO" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>QCTO-aligned programmes</span></span>
                  <span className="trust-item"><img src="/images/accreditation/cisco.svg" alt="Cisco Networking Academy" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>Cisco Networking Academy</span></span>
                  <span className="trust-item"><img src="/images/accreditation/chieta.svg" alt="CHIETA" className="trust-logo" onError={(e)=>{e.currentTarget.style.display='none';}} /><span>CHIETA</span></span>
                </>
              )}
              <span className="trust-item">
                <img src="https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg" alt="Capitec" className="trust-logo trust-logo-photo" onError={(e)=>{e.currentTarget.style.display='none';}} />
                <span>Capitec banking/education finance partner</span>
              </span>
              {/* duplicate set for seamless slideshow loop */}
              {isHighSchool ? (
                <>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/dbe.svg" alt="" className="trust-logo" /><span>Registered with DBE (Basic Education)</span></span>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/umalusi.svg" alt="" className="trust-logo" /><span>Umalusi quality assurance</span></span>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/cisco.svg" alt="" className="trust-logo" /><span>Cisco digital skills</span></span>
                </>
              ) : (
                <>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/dhet.svg" alt="" className="trust-logo" /><span>Registered with DHET (Higher Education)</span></span>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/qcto.svg" alt="" className="trust-logo" /><span>QCTO-aligned programmes</span></span>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/cisco.svg" alt="" className="trust-logo" /><span>Cisco Networking Academy</span></span>
                  <span className="trust-item" aria-hidden="true"><img src="/images/accreditation/chieta.svg" alt="" className="trust-logo" /><span>CHIETA</span></span>
                </>
              )}
              <span className="trust-item" aria-hidden="true">
                <img src="https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg" alt="" className="trust-logo trust-logo-photo" />
                <span>Capitec banking/education finance partner</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SHOP PREVIEW - 1 row + view more */}
      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">The Plainview Shop</p>
              <h2 className="section-heading" style={{ marginBottom: '8px' }}>
                {isHighSchool ? 'Uniforms & school essentials.' : 'College essentials & stationery.'}
              </h2>
              <p className="section-lead" style={{ maxWidth: '560px' }}>
                {isHighSchool
                  ? `Official ${campus.label} High School items — pay securely with Yoco or at school on collection.`
                  : `Official ${campus.label} College items — pay securely with Yoco or at school on collection.`}
              </p>
            </div>
            <Link to="/shop" className="btn btn-outline">View all items <IconArrowRight size={15} /></Link>
          </div>

          {featured.length > 0 ? (
            <>
              <div className="product-grid">
                {featured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
              <div style={{ marginTop: '28px', textAlign: 'center' }}>
                <Link to="/shop" className="btn btn-primary">View more in shop</Link>
              </div>
            </>
          ) : (
            <div className="empty-note">
              <p>No shop items are available for this selection yet.</p>
              <Link to="/shop" className="btn btn-outline" style={{ marginTop: '12px' }}>Go to shop</Link>
            </div>
          )}
        </div>
      </section>

      {/* QUICK VALUE STRIP */}
      <section className="value-band">
        <div className="container value-band-inner">
          <div className="value-item">
            <span className="value-icon"><IconShield size={20} /></span>
            <div><strong>Secure payment</strong><p>Pay online with Yoco</p></div>
          </div>
          <div className="value-item">
            <span className="value-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 10h18M7 15h.01M11 15h2M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/></svg></span>
            <div><strong>Pay at school</strong><p>Card or cash on collection</p></div>
          </div>
          <div className="value-item">
            <span className="value-icon"><IconStore size={20} /></span>
            <div><strong>Campus collection</strong><p>{campus.label} campus</p></div>
          </div>
          <div className="value-item">
            <span className="value-icon"><IconTruck size={20} /></span>
            <div><strong>Delivery available</strong><p>To your address</p></div>
          </div>
        </div>
      </section>

      {/* ABOUT / WHY - context aware */}
      <section className="split">
        <div className="split-media">
          <img src={aboutImage} alt={aboutAlt} onError={(e) => { e.currentTarget.onerror = null; if (isHighSchool) hideUnavailablePhoto(e); else e.currentTarget.src = aboutFallback; }} />
          <div className="split-media-overlay" />
        </div>
        <div className="split-content">
          <p className="section-label">{brandName}</p>
          <h2 className="section-heading">
            {isHighSchool ? (
              <>A school that supports <span className="green">every learner.</span></>
            ) : (
              <>Practical education for <span className="green">real careers.</span></>
            )}
          </h2>
          <p className="section-lead">
            {isHighSchool
              ? `At ${campus.label} campus, we give learners a safe, disciplined and caring place to learn — with teachers who pay attention and a curriculum that prepares them for matric and beyond.`
              : `At ${campus.label} campus, we combine accredited qualifications with hands-on training and supportive lecturers — so you graduate ready for work or further study.`}
          </p>
          <ul className="check-list">
            {isHighSchool ? (
              <>
                <li><CheckIcon /> Registered with Department of Basic Education (DBE), CAPS-aligned</li>
                <li><CheckIcon /> Safe, caring and disciplined environment</li>
                <li><CheckIcon /> Dedicated educators &amp; learner support</li>
              </>
            ) : (
              <>
                <li><CheckIcon /> Registered with DHET (Higher Education) &amp; QCTO-aligned</li>
                <li><CheckIcon /> Practical, career-focused training &amp; supportive lecturers</li>
                <li><CheckIcon /> Capitec education finance partner (subject to approval)</li>
              </>
            )}
          </ul>
          <div className="split-actions">
            <Link to={isHighSchool ? '/high-school' : '/college'} className="btn btn-primary">Learn more</Link>
            <Link to="/apply" className="btn btn-outline">Apply Now</Link>
          </div>
        </div>
      </section>

      {/* PROGRAMMES / OFFERINGS - short, relevant */}
      <section className="shop-section-alt">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">What we offer</p>
              <h2 className="section-heading">{isHighSchool ? 'High School, skills & essentials.' : 'College, skills & essentials.'}</h2>
            </div>
            <Link to="/programmes" className="link-arrow">See all <IconArrowRight /></Link>
          </div>
          <div className="cards-4">
            {isHighSchool ? (
              <>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src={HIGH_SCHOOL_PHOTO} alt="Image published for High School on the Plainview website" loading="lazy" onError={hideUnavailablePhoto} />
                    <span className="pill">Grades 8–12</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Plainview High School</p>
                    <h3>High School (CAPS)</h3>
                    <p>Strong academics, caring teachers and a safe environment for every learner.</p>
                    <Link to="/high-school" className="link-arrow">Explore <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1000&q=75&fit=crop&auto=format" alt="Skills and learnership training" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/hero/college-workshop.jpg';}} />
                    <span className="pill">Skills</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Skills Development</p>
                    <h3>Learnerships &amp; Skills</h3>
                    <p>Practical skills and learnership pathways to help learners grow beyond the classroom.</p>
                    <Link to="/programmes" className="link-arrow">View programmes <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1000&q=75&fit=crop&auto=format" alt="Plainview school uniform and essentials" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/hero/shop-uniform.jpg';}} />
                    <span className="pill pill-gold">Shop</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Plainview Shop</p>
                    <h3>Uniforms &amp; Stationery</h3>
                    <p>Official uniform, PE kit, matric wear and stationery — order online.</p>
                    <Link to="/shop" className="link-arrow">Shop now <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src={HIGH_SCHOOL_PHOTO} alt="Image published for High School on the Plainview website" loading="lazy" onError={hideUnavailablePhoto} />
                    <span className="pill">2027</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Admissions</p>
                    <h3>Apply for 2027</h3>
                    <p>Applications are open. Submit your details and documents online.</p>
                    <Link to="/apply/high-school" className="link-arrow">Apply <IconArrowRight size={15} /></Link>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="/images/hero/college-workshop.jpg" alt="College students in a practical workshop" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/hero/hero-students.jpg';}} />
                    <span className="pill">N4–N6</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">College</p>
                    <h3>Business &amp; Engineering</h3>
                    <p>Accredited programmes with practical training and career focus.</p>
                    <Link to="/college" className="link-arrow">Explore <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&q=75&fit=crop&auto=format" alt="Student learning online" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/hero/online-learning.jpg';}} />
                    <span className="pill">Online</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">IT &amp; Cisco</p>
                    <h3>Study Online</h3>
                    <p>Cisco-aligned IT skills you can study from anywhere.</p>
                    <Link to="/study-online" className="link-arrow">Explore <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1000&q=75&fit=crop&auto=format" alt="Learnership and skills training" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/hero/about-community.jpg';}} />
                    <span className="pill">Skills</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Skills Development</p>
                    <h3>Learnerships &amp; Skills</h3>
                    <p>Learnership and skills programmes that build practical, workplace-ready experience.</p>
                    <Link to="/programmes" className="link-arrow">View programmes <IconArrowRight size={15} /></Link>
                  </div>
                </div>
                <div className="programme-card">
                  <div className="programme-card-media">
                    <img src="/images/hero/shop-uniform.jpg" alt="Plainview college stationery and study essentials" loading="lazy" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.style.background='#e8eef7';}} />
                    <span className="pill pill-gold">Shop</span>
                  </div>
                  <div className="programme-card-body">
                    <p className="eyebrow">Plainview Shop</p>
                    <h3>College Essentials</h3>
                    <p>Branded apparel, stationery and study essentials — order online.</p>
                    <Link to="/shop" className="link-arrow">Shop now <IconArrowRight size={15} /></Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SUCCESS STORIES / TRUST */}
      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Success stories</p>
              <h2 className="section-heading">{isHighSchool ? 'Learners supported to succeed.' : 'Real stories from our graduates.'}</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>
                {isHighSchool
                  ? `Plainview High School is trusted by Eastern Cape families for a safe, supportive learning environment at the ${campus.label} campus.`
                  : `Plainview College graduates are building careers and businesses across South Africa.`}
              </p>
            </div>
            <Link to="/about" className="link-arrow">About Plainview <IconArrowRight /></Link>
          </div>

          {isHighSchool ? (
            <div className="cards-3">
              <div className="feature-card">
                <div className="feature-icon gold"><IconBook /></div>
                <h3>Strong foundation</h3>
                <p>CAPS-aligned teaching that prepares learners for each grade and for matric success.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><IconUsers /></div>
                <h3>Supportive teachers</h3>
                <p>Caring educators and a structured environment where every learner is known and supported.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon"><IconAward /></div>
                <h3>Trusted by families</h3>
                <p>Trusted by Eastern Cape families since 2020, with a focus on safe learning and real outcomes.</p>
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

      {/* BANKING PARTNER / FINANCE */}
      <section className="shop-section-alt">
        <div className="container">
          <div className="split-feature">
            <div className="split-feature-content">
              <p className="section-label">Banking &amp; education finance partner</p>
              <h2 className="section-heading">Study with support from Capitec.</h2>
              <p className="section-lead" style={{ marginTop: '14px' }}>
                Plainview has a Capitec education finance partnership to help make studying more accessible. Eligible applicants can apply for up to <strong>R500,000</strong> in education finance with up to <strong>84 months</strong> to repay (subject to Capitec credit approval and terms).
              </p>
              <div className="split-feature-actions" style={{ marginTop: '20px' }}>
                <Link to="/finance" className="btn btn-primary">See finance options <IconArrowRight /></Link>
                <Link to="/contact" className="btn btn-outline">Ask admissions</Link>
              </div>
              <p className="form-hint" style={{ marginTop: '14px' }}>Finance is provided by Capitec subject to approval and terms. Plainview will guide you on the application process.</p>
            </div>
            <div className="split-feature-media capitec-media">
              <img
                src="https://plainviewcollege.lovable.app/assets/capitec-partners-DYAxcRsj.jpg"
                alt="Capitec and Plainview College education finance partnership"
                loading="lazy"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('no-image'); }}
              />
              <div className="capitec-fallback">
                <span className="capitec-fallback-mark">Capitec</span>
                <p>Education finance partner</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {campusId === 'mthatha' && (
        <section className="shop-section">
          <div className="container">
            <div className="split-feature reverse">
              <div className="split-feature-content">
                <p className="section-label">Save the date</p>
                <h2 className="section-heading">Open Day — 12 April 2027</h2>
                <p className="section-lead" style={{ marginTop: '14px' }}>
                  Tour the Mthatha Campus, meet our lecturers, see the learning environment and apply on the spot. <strong>09:00–14:00</strong> at the Mthatha Campus.
                </p>
                <div className="split-feature-actions" style={{ marginTop: '20px' }}>
                  <Link to="/contact" className="btn btn-primary">Reserve your spot <IconArrowRight /></Link>
                  <Link to="/apply" className="btn btn-outline">Apply online</Link>
                </div>
              </div>
              <div className="split-feature-media">
                <img
                  src="https://plainviewcollege.lovable.app/assets/open-day-1-CFE0JpHo.jpg"
                  alt="Plainview College Open Day at Mthatha Campus"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/hero/hero-students.jpg'; }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SIMPLE CTA */}
      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Ready to get started?</p>
            <h2 className="section-heading">{isHighSchool ? 'Apply to Plainview High School.' : 'Start your journey at Plainview College.'}</h2>
            <p className="section-lead">
              {isHighSchool
                ? `Apply for Grades 8–12 at the ${campus.label} campus. Our team is ready to help.`
                : `Apply for 2027 at the ${campus.label} campus. Our admissions team is ready to help.`}
            </p>
          </div>
          <div className="cta-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <a href={contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-outline">WhatsApp Us</a>
          </div>
        </div>
      </section>
    </div>
  );
}
