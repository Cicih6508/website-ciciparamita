/* ============================================================
   CICIH PARAMITA — PORTFOLIO SCRIPT
   Network canvas · Loader · Navbar · Scroll reveal
   ============================================================ */

/* ============================================================
   1. LOADER
   ============================================================ */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');

  // Hide loader after 2 seconds (matches the CSS bar animation)
  setTimeout(() => {
    loader.classList.add('hidden');
    // Trigger hero reveal after loader disappears
    document.querySelectorAll('#hero .reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 120);
    });
  }, 2000);
});

/* ============================================================
   2. NETWORK CANVAS ANIMATION
   Draws animated nodes and connecting lines
   ============================================================ */
(function initCanvas() {
  const canvas = document.getElementById('network-canvas');
  const ctx = canvas.getContext('2d');

  // Accent color from CSS (deep red)
  const COLOR_NODE = 'rgba(192, 57, 43, 0.7)';
  const COLOR_LINE = 'rgba(192, 57, 43, 0.12)';
  const MAX_DIST = 160;     // max distance to draw a line between nodes
  const NODE_COUNT = 60;      // number of nodes (reduce on mobile)

  let W, H, nodes;

  /* ---- Resize handler ---- */
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  /* ---- Create nodes ---- */
  function createNodes() {
    const count = window.innerWidth < 600 ? 30 : NODE_COUNT;
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
    }));
  }

  /* ---- Draw frame ---- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Move nodes
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      // Bounce off edges
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    // Draw lines between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.35;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(192,57,43,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = COLOR_NODE;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  /* ---- Init ---- */
  resize();
  createNodes();
  draw();

  // Re-init on resize
  window.addEventListener('resize', () => {
    resize();
    createNodes();
  });
})();

/* ============================================================
   3. NAVBAR — scroll behavior + mobile toggle
   ============================================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-links');

  /* Scrolled class for glass effect */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });

  /* Mobile hamburger toggle */
  toggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });

  /* Close menu when a link is clicked */
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
    });
  });

  /* Close menu on outside click */
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
      navMenu.classList.remove('open');
    }
  });
})();

/* ============================================================
   4. SCROLL REVEAL
   Uses IntersectionObserver to fade-in elements
   ============================================================ */
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger children if the element itself has .reveal
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  // Observe all .reveal elements EXCEPT those inside #hero
  // (hero is handled by loader callback above)
  document.querySelectorAll('.reveal').forEach(el => {
    if (!el.closest('#hero')) {
      observer.observe(el);
    }
  });
})();

/* ============================================================
   5. SMOOTH SCROLL (fallback for older browsers)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ============================================================
   6. ACTIVE NAV LINK HIGHLIGHT
   Highlights the current section's nav link while scrolling
   ============================================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#nav-links a[href^="#"]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.style.color = 'var(--accent)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ============================================================
   7. GALLERY LIGHTBOX (simple)
   Click a gallery image to view it full-screen
   ============================================================ */
(function initLightbox() {
  // Create lightbox elements
  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.style.cssText = `
    position:fixed; inset:0; z-index:9000;
    background:rgba(0,0,0,0.92); backdrop-filter:blur(8px);
    display:flex; align-items:center; justify-content:center;
    cursor:pointer; opacity:0; pointer-events:none;
    transition:opacity 0.35s ease;
  `;

  const img = document.createElement('img');
  img.style.cssText = `
    max-width:90vw; max-height:90vh; object-fit:contain;
    border-radius:8px; box-shadow:0 0 60px rgba(192,57,43,0.3);
    transform:scale(0.95); transition:transform 0.35s ease;
  `;

  overlay.appendChild(img);
  document.body.appendChild(overlay);

  // Open lightbox
  document.querySelectorAll('.gallery-item img').forEach(galleryImg => {
    galleryImg.style.cursor = 'zoom-in';
    galleryImg.addEventListener('click', (e) => {
      e.stopPropagation();
      img.src = galleryImg.src;
      img.alt = galleryImg.alt;
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'all';
      setTimeout(() => { img.style.transform = 'scale(1)'; }, 10);
    });
  });

  // Close lightbox
  overlay.addEventListener('click', () => {
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
    img.style.transform = 'scale(0.95)';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay.click();
  });
})();