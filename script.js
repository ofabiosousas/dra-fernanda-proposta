// Interactive behaviors & spatial glass motions — Dra. Fernanda Costa

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Optional: configure the commercial WhatsApp number here (country + area code, digits only)
  const WHATSAPP_PHONE = '';

  const WHATSAPP_MESSAGES = {
    opcao1:
      'Olá! Analisei a proposta estratégica da Dra. Fernanda Costa (@dra.fernandacosta_) e gostaria de aprovar a Opção 1 — Conteúdo & Posicionamento (R$ 900/mês). Podemos dar o próximo passo?',
    opcao2:
      'Olá! Analisei a proposta estratégica da Dra. Fernanda Costa (@dra.fernandacosta_) e gostaria de aprovar a Opção 2 — Conteúdo + Site + Funil de Vendas (R$ 1.300 no 1º mês e R$ 900/mês a partir do 2º mês). Podemos iniciar o onboarding?'
  };

  function buildWhatsAppUrl(optionKey) {
    const message = encodeURIComponent(WHATSAPP_MESSAGES[optionKey] || WHATSAPP_MESSAGES.opcao2);
    const base = WHATSAPP_PHONE ? `https://wa.me/${WHATSAPP_PHONE}` : 'https://wa.me/';
    return `${base}?text=${message}`;
  }

  // Bind all WhatsApp approval buttons
  document.querySelectorAll('[data-wa-option]').forEach((link) => {
    const option = link.getAttribute('data-wa-option');
    link.setAttribute('href', buildWhatsAppUrl(option));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  // Sticky navbar glass elevation + scroll progress hairline + subtle ribbon parallax
  const navbar = document.getElementById('main-navbar');
  const progressBar = document.getElementById('scroll-progress');
  const parallaxCurves = document.querySelectorAll('[data-parallax]');
  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || 0;

    if (navbar) {
      navbar.classList.toggle('navbar-scrolled', scrollY > 24);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (!prefersReducedMotion && parallaxCurves.length) {
      parallaxCurves.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0.04;
        const rect = el.getBoundingClientRect();
        const offset = (rect.top - window.innerHeight * 0.5) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  // Mobile navigation drawer
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileToggle.setAttribute('aria-expanded', String(!isHidden));
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden', !isHidden);
        iconClose.classList.toggle('hidden', isHidden);
      }
    });

    mobileMenu.querySelectorAll('a').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileToggle.setAttribute('aria-expanded', 'false');
        if (iconOpen && iconClose) {
          iconOpen.classList.remove('hidden');
          iconClose.classList.add('hidden');
        }
      });
    });
  }

  // Scroll reveal animations + animated KPI counters
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count-to'), 10);
    const suffix = el.getAttribute('data-count-suffix') || '';
    if (isNaN(target) || prefersReducedMotion) return;

    const duration = 900;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.max(1, Math.round(target * eased));
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            entry.target.querySelectorAll('[data-count-to]').forEach((counter) => {
              if (!counter.dataset.counted) {
                counter.dataset.counted = 'true';
                animateCounter(counter);
              }
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Delicate 3D tilt + specular glass glare on pointer hover
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.glass-tilt').forEach((card) => {
      const maxTilt = parseFloat(card.getAttribute('data-tilt-strength')) || 2.8;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = (x / rect.width) * 100;
        const py = (y / rect.height) * 100;

        card.style.setProperty('--mx', `${px.toFixed(1)}%`);
        card.style.setProperty('--my', `${py.toFixed(1)}%`);

        const rotateY = ((x / rect.width) - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - (y / rect.height)) * (maxTilt * 2);
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Interactive Hero spatial hotspot pins (gentle pulse highlight on click)
  document.querySelectorAll('[data-pin-target]').forEach((pin) => {
    pin.addEventListener('click', () => {
      const targetId = pin.getAttribute('data-pin-target');
      const card = document.getElementById(targetId);
      if (!card) return;
      card.classList.add('scale-105', 'ring-2', 'ring-[#6B5132]/30');
      setTimeout(() => {
        card.classList.remove('scale-105', 'ring-2', 'ring-[#6B5132]/30');
      }, 850);
    });
  });

  // Interactive demo: Portal de Aprovações one-click toggle
  const approvalBtn = document.getElementById('demo-approve-btn');
  const approvalBadge = document.getElementById('demo-approve-badge');
  if (approvalBtn && approvalBadge) {
    let approved = false;
    approvalBtn.addEventListener('click', () => {
      approved = !approved;
      if (approved) {
        approvalBadge.textContent = 'Aprovado • Agendado';
        approvalBadge.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#6B5132]/12 text-[#6B5132] border border-[#6B5132]/30';
        approvalBtn.textContent = 'Desfazer';
        approvalBtn.className =
          'px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#DECDC1] text-[#6B5132] bg-white hover:bg-[#FAF6F3] transition cursor-pointer';
      } else {
        approvalBadge.textContent = 'Aguardando aprovação';
        approvalBadge.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EDDFD5] text-[#6B5132] border border-[#DECDC1]';
        approvalBtn.textContent = 'Aprovar vídeo';
        approvalBtn.className =
          'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#6B5132] text-white hover:bg-[#553F25] transition cursor-pointer shadow-sm';
      }
    });
  }

  // Interactive tabs inside the Smoked Bronze Ecosystem Dashboard Mockup
  const ecoTabs = document.querySelectorAll('.eco-tab');
  const ecoPanels = document.querySelectorAll('[data-eco-panel]');
  ecoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-eco-target');
      ecoTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      ecoPanels.forEach((panel) => {
        const match = panel.getAttribute('data-eco-panel') === target;
        panel.classList.toggle('hidden', !match);
      });
    });
  });
})();
