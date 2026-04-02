/* ════════════════════════════════════════════════════════
   DERMACARE CLINIC — MAIN JAVASCRIPT
   Particles, Parallax, Animations, Interactions
   ════════════════════════════════════════════════════════ */

// ── INIT LUCIDE ICONS ──
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
  initParticles();
  initNavbar();
  initScrollAnimations();
  initStatsCounter();
  initParallax();
  initFormHandler();
  injectRemainingHTML();
  // Re-init icons after dynamic HTML injection
  setTimeout(() => { if (window.lucide) lucide.createIcons(); }, 100);
});

// ════════════════════════════════════════════════════════
// PARTICLE DRIFT BACKGROUND
// ════════════════════════════════════════════════════════
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;
  const PARTICLE_COUNT = 60;
  const COLORS = [
    'rgba(27, 94, 58, 0.15)',
    'rgba(46, 125, 82, 0.1)',
    'rgba(212, 168, 83, 0.08)',
    'rgba(160, 200, 180, 0.12)',
    'rgba(192, 57, 43, 0.05)',
  ];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.2 - 0.1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: Math.random() * 0.5 + 0.2,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.01 + 0.005,
      shape: Math.random() > 0.7 ? 'cross' : 'circle',
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function drawParticle(p) {
    ctx.globalAlpha = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
    ctx.fillStyle = p.color;

    if (p.shape === 'cross') {
      const s = p.size;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.pulse * 0.5);
      ctx.fillRect(-s * 0.3, -s, s * 0.6, s * 2);
      ctx.fillRect(-s, -s * 0.3, s * 2, s * 0.6);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(27, 94, 58, ${0.03 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.pulse += p.pulseSpeed;
      // Wrap around
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.y > canvas.height + 10) p.y = -10;
      drawParticle(p);
    });
    connectParticles();
    ctx.globalAlpha = 1;
    animId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => {
    resize();
    particles.forEach(p => {
      p.x = Math.min(p.x, canvas.width);
      p.y = Math.min(p.y, canvas.height);
    });
  });

  init();
  animate();
}

// ════════════════════════════════════════════════════════
// NAVBAR — Scroll effects & mobile toggle
// ════════════════════════════════════════════════════════
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  const allNavLinks = document.querySelectorAll('.nav-link');

  // Scroll class
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // Mobile toggle
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      links.classList.toggle('open');
    });
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('active');
        links.classList.remove('open');
      });
    });
  }

  // Active section tracking
  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        allNavLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));
}

// ════════════════════════════════════════════════════════
// SCROLL ANIMATIONS (Intersection Observer)
// ════════════════════════════════════════════════════════
function initScrollAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  elements.forEach(el => observer.observe(el));
}

// ════════════════════════════════════════════════════════
// STATS COUNTER ANIMATION
// ════════════════════════════════════════════════════════
function initStatsCounter() {
  const counters = document.querySelectorAll('[data-count]');
  let triggered = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        counters.forEach(counter => {
          const target = parseInt(counter.dataset.count);
          const duration = 2000;
          const start = performance.now();

          function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(ease * target);
            counter.textContent = current >= 1000
              ? (current / 1000).toFixed(current >= target ? 0 : 1) + 'k'
              : current;
            if (current >= 1000 && target >= 1000) {
              counter.textContent = Math.floor(ease * target / 1000) + 'k';
            }
            if (progress < 1) requestAnimationFrame(update);
            else counter.textContent = target >= 1000 ? (target / 1000) + 'k' : target;
          }
          requestAnimationFrame(update);
        });
      }
    });
  }, { threshold: 0.5 });

  const statsSection = document.getElementById('stats');
  if (statsSection) observer.observe(statsSection);
}

// ════════════════════════════════════════════════════════
// PARALLAX EFFECT
// ════════════════════════════════════════════════════════
function initParallax() {
  const heroVisual = document.querySelector('.hero__visual');
  const floats = document.querySelectorAll('.hero__float');
  const aboutImg = document.querySelector('.about__image-main');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const speed = 0.15;

    // Hero parallax
    if (heroVisual && scrollY < window.innerHeight) {
      heroVisual.style.transform = `translateY(${scrollY * speed}px)`;
    }

    // Float elements parallax
    floats.forEach((f, i) => {
      const s = (i + 1) * 0.08;
      f.style.transform = `translateY(${scrollY * s}px)`;
    });

    // About image slow parallax
    if (aboutImg) {
      const rect = aboutImg.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (window.innerHeight - rect.top) * 0.04;
        aboutImg.style.transform = `translateY(${-offset}px)`;
      }
    }
  }, { passive: true });

  // Mouse parallax on hero
  const heroContent = document.querySelector('.hero__content');
  document.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 768) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 10;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    floats.forEach((f, i) => {
      const factor = (i + 1) * 3;
      f.style.transform += ` translate(${x * factor / 10}px, ${y * factor / 10}px)`;
    });
  });
}

// ════════════════════════════════════════════════════════
// FORM HANDLER
// ════════════════════════════════════════════════════════
function initFormHandler() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    if (!btn || btn.classList.contains('loading') || btn.classList.contains('success')) return;

    btn.classList.add('loading');

    // Simulate API call
    setTimeout(() => {
      btn.classList.remove('loading');
      btn.classList.add('success');

      // Reset after 3s
      setTimeout(() => {
        btn.classList.remove('success');
        form.reset();
      }, 3000);
    }, 1500);
  });
}

// ════════════════════════════════════════════════════════
// INJECT REMAINING SECTIONS (Team, Testimonials, Blog, Contact, Footer)
// ════════════════════════════════════════════════════════
function injectRemainingHTML() {
  // TEAM
  const teamSection = document.getElementById('team');
  if (teamSection) {
    teamSection.innerHTML = `
      <div class="container">
        <div class="section-header" data-animate="fade-up">
          <span class="section-header__tag"><i data-lucide="users" class="icon-sm"></i> Meet the Experts</span>
          <h2 class="section-header__title">Experienced & Certified<br/>Medical Professionals</h2>
          <p class="section-header__subtitle">Board-certified dermatologists with decades of combined expertise.</p>
        </div>
        <div class="team__grid">
          ${[
            { name: 'Dr. Sarah Mitchell', role: 'MD, FAAD — Lead Dermatologist', bio: '15+ years in clinical and cosmetic dermatology. Harvard Medical School.', badge: 'Medical Director', img: new URL('./assets/images/hero-doctor.png', import.meta.url).href },
            { name: 'Dr. James Rivera', role: 'MD — Cosmetic Dermatology', bio: 'Expert in laser therapy, injectables, and regenerative treatments. Published researcher.', badge: 'Senior Physician', img: new URL('./assets/images/team-doctor.png', import.meta.url).href },
            { name: 'Dr. Amara Obi', role: 'MD, PhD — Diagnostic Dermatology', bio: 'Specialist in dermoscopy and early skin cancer detection. Johns Hopkins trained.', badge: 'Head of Diagnostics', img: new URL('./assets/images/hero-doctor.png', import.meta.url).href },
          ].map((doc, i) => `
            <article class="team-card" data-animate="fade-up" data-delay="${i * 150}">
              <div class="team-card__image-wrap">
                <img src="${doc.img}" alt="${doc.name}" class="team-card__image" />
                <div class="team-card__overlay"><div class="team-card__socials">
                  <a href="#" class="team-card__social"><i data-lucide="globe"></i></a>
                  <a href="#" class="team-card__social"><i data-lucide="mail"></i></a>
                </div></div>
                <div class="team-card__badge">${doc.badge}</div>
              </div>
              <div class="team-card__info">
                <h3 class="team-card__name">${doc.name}</h3>
                <span class="team-card__role">${doc.role}</span>
                <p class="team-card__bio">${doc.bio}</p>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  // TESTIMONIALS
  const testSection = document.getElementById('testimonials');
  if (testSection) {
    const reviews = [
      { text: 'After years of struggling with persistent acne, Dr. Mitchell created a personalized plan that finally worked. My skin has never looked better.', name: 'Emily Rodriguez', init: 'ER' },
      { text: 'The mole mapping technology caught something early that could have been serious. Professional, thorough, and genuinely caring.', name: 'Michael Thompson', init: 'MT' },
      { text: 'Dr. Rivera explained everything in detail. The laser treatment results exceeded every expectation. Truly transformative!', name: 'Sophia Patel', init: 'SP' },
      { text: 'The telehealth option is a game-changer for follow-ups. Virtual consultation was seamless, got my prescription the same day.', name: 'David Williams', init: 'DW' },
      { text: 'As a colleague, I confidently refer patients to DermaCare. Their diagnostic protocols are rigorous. Gold standard clinic.', name: 'Dr. Linda Kim', init: 'LK' },
      { text: 'My daughter was embarrassed about her eczema. The team treated her with kindness. She is now confident and flare-free!', name: 'Jennifer Chang', init: 'JC' },
    ];
    testSection.innerHTML = `
      <div class="container">
        <div class="section-header" data-animate="fade-up">
          <span class="section-header__tag"><i data-lucide="message-circle-heart" class="icon-sm"></i> Patient Stories</span>
          <h2 class="section-header__title">What Our Patients Say</h2>
          <p class="section-header__subtitle">Real experiences from people who trusted DermaCare with their skin health.</p>
        </div>
        <div class="testimonials__grid">
          ${reviews.map((r, i) => `
            <article class="testimonial-card" data-animate="fade-up" data-delay="${i * 80}">
              <div class="testimonial-card__quote">"</div>
              <p class="testimonial-card__text">${r.text}</p>
              <div class="testimonial-card__author">
                <div class="testimonial-card__avatar">${r.init}</div>
                <div>
                  <strong class="testimonial-card__name">${r.name}</strong>
                  <div class="testimonial-card__stars">
                    ${'<i data-lucide="star" class="star-filled"></i>'.repeat(5)}
                  </div>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  // BLOG
  const blogSection = document.getElementById('blog');
  if (blogSection) {
    blogSection.innerHTML = `
      <div class="container">
        <div class="section-header" data-animate="fade-up">
          <span class="section-header__tag"><i data-lucide="notebook-pen" class="icon-sm"></i> Latest Insights</span>
          <h2 class="section-header__title">From Our Blog</h2>
          <p class="section-header__subtitle">Expert articles and skincare tips to keep you informed.</p>
        </div>
        <div class="blog__grid">
          ${[
            { title: 'The Ultimate Guide to SPF: Why Sunscreen Is Your Skin\'s Best Friend', cat: 'Skincare Tips', date: 'March 25, 2026', excerpt: 'Why dermatologists insist on daily SPF — even on cloudy days.', img: new URL('./assets/images/hero-collage.png', import.meta.url).href },
            { title: 'AI in Dermatology: How ML Is Revolutionizing Skin Cancer Detection', cat: 'Innovation', date: 'March 18, 2026', excerpt: 'How AI tools help dermatologists catch melanoma earlier than ever.', img: new URL('./assets/images/about-clinic.png', import.meta.url).href },
            { title: 'Microneedling vs Chemical Peels: Which Is Right for You?', cat: 'Cosmetic', date: 'March 10, 2026', excerpt: 'A side-by-side comparison of two popular skin rejuvenation treatments.', img: new URL('./assets/images/services-grid.png', import.meta.url).href },
          ].map((post, i) => `
            <article class="blog-card" data-animate="fade-up" data-delay="${i * 150}">
              <div class="blog-card__image-wrap">
                <img src="${post.img}" alt="${post.title}" class="blog-card__image" />
                <span class="blog-card__category">${post.cat}</span>
              </div>
              <div class="blog-card__content">
                <time class="blog-card__date">${post.date}</time>
                <h3 class="blog-card__title">${post.title}</h3>
                <p class="blog-card__excerpt">${post.excerpt}</p>
                <a href="#" class="blog-card__link">Read Article <i data-lucide="arrow-right" class="icon-xs"></i></a>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  // CONTACT
  const contactSection = document.getElementById('contact');
  if (contactSection) {
    contactSection.innerHTML = `
      <div class="container contact__inner">
        <div class="contact__form-side" data-animate="fade-up">
          <span class="section-header__tag"><i data-lucide="calendar-plus" class="icon-sm"></i> Book Your Visit</span>
          <h2 class="contact__title">Schedule an Appointment</h2>
          <p class="contact__subtitle">Fill out the form and our team will confirm within 24 hours.</p>
          <form class="contact-form" id="booking-form" novalidate>
            <div class="form-row">
              <div class="form-group"><label for="patient-name" class="form-label">Full Name</label><div class="form-input-wrap"><i data-lucide="user" class="form-input-icon"></i><input type="text" id="patient-name" name="name" class="form-input" placeholder="Your full name" required /></div></div>
              <div class="form-group"><label for="patient-email" class="form-label">Email</label><div class="form-input-wrap"><i data-lucide="mail" class="form-input-icon"></i><input type="email" id="patient-email" name="email" class="form-input" placeholder="you@example.com" required /></div></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label for="patient-phone" class="form-label">Phone</label><div class="form-input-wrap"><i data-lucide="phone" class="form-input-icon"></i><input type="tel" id="patient-phone" name="phone" class="form-input" placeholder="+1 (310) 555-0000" /></div></div>
              <div class="form-group"><label for="patient-service" class="form-label">Service</label><div class="form-input-wrap"><i data-lucide="stethoscope" class="form-input-icon"></i><select id="patient-service" name="service" class="form-input form-select" required><option value="" disabled selected>Select a service</option><option>General Dermatology</option><option>Cosmetic Treatments</option><option>Diagnostic Services</option><option>Telehealth</option><option>Skin Cancer Screening</option></select></div></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label for="patient-date" class="form-label">Preferred Date</label><div class="form-input-wrap"><i data-lucide="calendar" class="form-input-icon"></i><input type="date" id="patient-date" name="date" class="form-input" required /></div></div>
              <div class="form-group"><label for="patient-time" class="form-label">Preferred Time</label><div class="form-input-wrap"><i data-lucide="clock" class="form-input-icon"></i><select id="patient-time" name="time" class="form-input form-select"><option value="" disabled selected>Select time</option><option>Morning (8AM–12PM)</option><option>Afternoon (12–4PM)</option><option>Evening (4–6PM)</option></select></div></div>
            </div>
            <div class="form-group form-group--full"><label for="patient-message" class="form-label">Notes</label><div class="form-input-wrap"><i data-lucide="message-square" class="form-input-icon form-input-icon--textarea"></i><textarea id="patient-message" name="message" class="form-input form-textarea" rows="4" placeholder="Tell us about your concern..."></textarea></div></div>
            <button type="submit" class="btn btn--accent btn--glow btn--lg btn--full" id="submit-btn"><span class="btn__text"><i data-lucide="send" class="icon-sm"></i> Request Appointment</span><span class="btn__loading"><span class="spinner"></span> Sending...</span><span class="btn__success"><i data-lucide="check-circle" class="icon-sm"></i> Appointment Requested!</span></button>
            <p class="form-disclaimer"><i data-lucide="shield-check" class="icon-xs"></i> Your information is secure and encrypted.</p>
          </form>
        </div>
        <div class="contact__info-side" data-animate="fade-left">
          <div class="contact-info-card">
            <h3 class="contact-info-card__title">Get in Touch</h3>
            <ul class="contact-info-card__list">
              <li class="contact-info-card__item"><div class="contact-info-card__icon"><i data-lucide="map-pin"></i></div><div><strong>Visit Us</strong><span>742 Wellness Blvd, Suite 200<br/>Beverly Hills, CA 90210</span></div></li>
              <li class="contact-info-card__item"><div class="contact-info-card__icon"><i data-lucide="phone"></i></div><div><strong>Call Us</strong><span>+1-310-555-DERM</span></div></li>
              <li class="contact-info-card__item"><div class="contact-info-card__icon"><i data-lucide="mail"></i></div><div><strong>Email</strong><span>hello@dermacare.com</span></div></li>
              <li class="contact-info-card__item"><div class="contact-info-card__icon"><i data-lucide="clock"></i></div><div><strong>Hours</strong><span>Mon–Fri: 8AM–6PM<br/>Sat: 9AM–2PM<br/>Sun: Closed</span></div></li>
            </ul>
          </div>
          <div class="contact-map"><div class="contact-map__placeholder"><i data-lucide="map" class="contact-map__icon"></i><span>Interactive Map</span><small>742 Wellness Blvd, Beverly Hills</small></div></div>
        </div>
      </div>
    `;
    // Re-init form handler for dynamically added form
    initFormHandler();
  }

  // FOOTER
  const footer = document.getElementById('footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container footer__inner">
        <div class="footer__col footer__brand">
          <a href="#hero" class="footer__logo"><i data-lucide="heart-pulse"></i><span>Derma<span class="text-accent">Care</span></span></a>
          <p class="footer__tagline">Where Science Meets Skin. Board-certified dermatologists committed to your skin health and confidence.</p>
          <div class="footer__socials">
            <a href="#" class="footer__social"><i data-lucide="globe"></i></a>
            <a href="#" class="footer__social"><i data-lucide="camera"></i></a>
            <a href="#" class="footer__social"><i data-lucide="message-circle"></i></a>
            <a href="#" class="footer__social"><i data-lucide="play"></i></a>
          </div>
        </div>
        <div class="footer__col"><h4 class="footer__heading">Quick Links</h4><ul class="footer__links"><li><a href="#hero">Home</a></li><li><a href="#services">Services</a></li><li><a href="#about">About Us</a></li><li><a href="#team">Our Team</a></li><li><a href="#testimonials">Testimonials</a></li><li><a href="#contact">Contact</a></li></ul></div>
        <div class="footer__col"><h4 class="footer__heading">Services</h4><ul class="footer__links"><li><a href="#services">General Dermatology</a></li><li><a href="#services">Cosmetic Treatments</a></li><li><a href="#services">Diagnostic Services</a></li><li><a href="#services">Telehealth Visits</a></li><li><a href="#services">Skin Cancer Screening</a></li></ul></div>
        <div class="footer__col"><h4 class="footer__heading">Contact</h4><ul class="footer__links footer__contact-links"><li><i data-lucide="map-pin" class="icon-xs"></i> 742 Wellness Blvd, Beverly Hills</li><li><i data-lucide="phone" class="icon-xs"></i> +1-310-555-DERM</li><li><i data-lucide="mail" class="icon-xs"></i> hello@dermacare.com</li></ul></div>
      </div>
      <div class="footer__bottom"><div class="container footer__bottom-inner"><span>&copy; 2026 DermaCare Clinic. All rights reserved.</span><div class="footer__legal"><a href="#">Privacy Policy</a><a href="#">Terms of Use</a><a href="#">HIPAA Notice</a></div></div></div>
    `;
  }

  // Re-init scroll animations for newly injected elements
  initScrollAnimations();
}
