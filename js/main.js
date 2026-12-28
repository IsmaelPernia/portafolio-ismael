/**
 * ============================================================================
 * DEVPORTFOLIO — Lógica Interactiva Principal (SPA)
 * - Menú móvil accesible
 * - Scroll-Spy para activar enlaces del Navbar automáticamente
 * - Efecto máquina de escribir sutil en el rol del Hero
 * - Animación Scroll-Reveal, contadores numéricos y barras de habilidades
 * - Selector interactivo de tarjetas de Testimonios
 * - Formulario de Contacto funcional (soporte Formspree + respaldo mailto)
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initDynamicYear();
  initMobileMenu();
  initNavbarScrollSpy();
  initScrollRevealAndSkills();
  initTypewriterEffect();
  initTestimonialsHighlight();
  initContactForm();
});

/**
 * 1. Actualiza el año del copyright automáticamente
 */
function initDynamicYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/**
 * 2. Control del menú hamburguesa en dispositivos móviles y tablets
 */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  if (!btn || !menu) return;

  const toggleMenu = (forceClose = false) => {
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    const nextState = forceClose ? false : !isExpanded;

    btn.setAttribute('aria-expanded', String(nextState));
    menu.classList.toggle('hidden', !nextState);
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', nextState);
      iconClose.classList.toggle('hidden', !nextState);
    }
  };

  btn.addEventListener('click', () => toggleMenu());

  // Cerrar menú al pulsar cualquier enlace móvil
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(true));
  });
}

/**
 * 3. Elevación visual del Navbar y resaltado automático de la sección activa
 */
function initNavbarScrollSpy() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const updateNavbarElevation = () => {
    if (!navbar) return;
    if (window.scrollY > 24) {
      navbar.classList.add('shadow-xl', 'shadow-black/50', 'bg-obsidian-950/90');
    } else {
      navbar.classList.remove('shadow-xl', 'shadow-black/50', 'bg-obsidian-950/90');
    }
  };

  window.addEventListener('scroll', updateNavbarElevation, { passive: true });
  updateNavbarElevation();

  if (!sections.length) return;

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = `#${entry.target.id}`;

        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === activeId;
          link.classList.toggle('active', isMatch);
        });

        mobileLinks.forEach((link) => {
          if (link.classList.contains('btn-primary-orange')) return;
          const isMatch = link.getAttribute('href') === activeId;
          link.classList.toggle('text-brand-orange', isMatch);
          link.classList.toggle('bg-brand-orange/10', isMatch);
          link.classList.toggle('text-slate-300', !isMatch);
        });
      });
    },
    {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => spyObserver.observe(section));
}

/**
 * 4. Animaciones de aparición al hacer scroll + llenado de barras + contadores
 */
function initScrollRevealAndSkills() {
  const revealElements = document.querySelectorAll('.reveal-up');
  const skillsContainer = document.getElementById('skills-bars');

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');

        // Animar contadores dentro de la sección revelada
        entry.target.querySelectorAll('.counter-value').forEach(animateCounter);

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // Animación de barras de progreso de habilidades
  if (skillsContainer) {
    const skillsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          skillsContainer.querySelectorAll('.skill-bar-fill').forEach((bar) => {
            const targetWidth = bar.getAttribute('data-width') || '0%';
            bar.style.width = targetWidth;
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    skillsObserver.observe(skillsContainer);
  }
}

/**
 * Animación suave de números de estadísticas
 */
function animateCounter(el) {
  if (el.dataset.animated === 'true') return;
  el.dataset.animated = 'true';

  const target = parseInt(el.getAttribute('data-target') || '0', 10);
  if (isNaN(target) || target <= 0) return;

  const duration = 1100;
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(eased * target));

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = String(target);
    }
  };

  requestAnimationFrame(step);
}

/**
 * 5. Efecto máquina de escribir suave para subtítulos del Hero
 *    (Mantiene "Desarrollador Full-Stack" como rol principal)
 */
function initTypewriterEffect() {
  const roleEl = document.getElementById('typewriter-role');
  if (!roleEl) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let roles = ['Desarrollador Full-Stack'];
  try {
    const parsed = JSON.parse(roleEl.getAttribute('data-roles') || '[]');
    if (Array.isArray(parsed) && parsed.length > 1) {
      roles = parsed;
    } else {
      return;
    }
  } catch {
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = false;

  const tick = () => {
    const currentRole = roles[roleIndex];

    if (!isDeleting) {
      charIndex++;
      roleEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex >= currentRole.length) {
        isDeleting = true;
        setTimeout(tick, 2800);
        return;
      }
      setTimeout(tick, 65);
    } else {
      charIndex--;
      roleEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex <= 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 35);
    }
  };

  // Inicia el ciclo después de mostrar "Desarrollador Full-Stack" durante 3.5s
  setTimeout(() => {
    isDeleting = true;
    tick();
  }, 3500);
}

/**
 * 6. Indicadores interactivos en la sección de Testimonios
 */
function initTestimonialsHighlight() {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.testimonial-dot');
  if (!cards.length || !dots.length) return;

  let activeIdx = 0;

  const setActive = (index, scrollOnMobile = false) => {
    activeIdx = index;
    cards.forEach((card, idx) => {
      card.classList.toggle('ring-1', idx === index);
      card.classList.toggle('ring-brand-orange/45', idx === index);
    });

    dots.forEach((dot, idx) => {
      const isCurrent = idx === index;
      dot.classList.toggle('w-7', isCurrent);
      dot.classList.toggle('bg-brand-orange', isCurrent);
      dot.classList.toggle('w-2.5', !isCurrent);
      dot.classList.toggle('bg-slate-700', !isCurrent);
    });

    if (scrollOnMobile && window.innerWidth < 768 && cards[index]) {
      cards[index].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-target') || '0', 10);
      setActive(idx, true);
    });
  });

  cards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => setActive(idx, false));
  });
}

/**
 * 7. Formulario de Contacto Funcional
 *    - Si configuras `data-formspree` en <form>, envía por AJAX sin recargar.
 *    - Si `data-formspree` está vacío, valida los campos y prepara el correo listo para enviar.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');
  const submitText = document.getElementById('submit-btn-text');

  if (!form || !statusEl) return;

  const showStatus = (message, type = 'success') => {
    statusEl.textContent = message;
    statusEl.className = 'rounded-xl px-4 py-3 text-xs font-medium block ';
    if (type === 'success') {
      statusEl.className += 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300';
    } else {
      statusEl.className += 'bg-red-500/15 border border-red-500/35 text-red-300';
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const projectType = form.projectType.value;
    const subjectInput = form.subject.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      showStatus('Por favor, completa tu nombre, correo electrónico y mensaje.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showStatus('Por favor, introduce una dirección de correo electrónico válida.', 'error');
      return;
    }

    const formspreeUrl = (form.getAttribute('data-formspree') || '').trim();
    const targetEmail = (form.getAttribute('data-email') || 'ismaeljosuep23@gmail.com').trim();

    if (submitBtn && submitText) {
      submitBtn.disabled = true;
      submitText.textContent = 'Enviando...';
    }

    // Modo 1: Envío directo mediante Formspree si el usuario configuró su URL
    if (formspreeUrl) {
      try {
        const response = await fetch(formspreeUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            nombre: name,
            correo: email,
            tipoProyecto: projectType,
            asunto: subjectInput || projectType,
            mensaje: message,
          }),
        });

        if (response.ok) {
          showStatus('¡Mensaje enviado con éxito! Gracias por escribirme, te responderé muy pronto.', 'success');
          form.reset();
        } else {
          showStatus('Hubo un inconveniente al enviar el formulario. Inténtalo de nuevo o escríbeme directamente por correo.', 'error');
        }
      } catch {
        showStatus('Error de conexión al enviar el mensaje. Por favor, contáctame directamente por correo.', 'error');
      } finally {
        if (submitBtn && submitText) {
          submitBtn.disabled = false;
          submitText.textContent = 'Enviar Mensaje';
        }
      }
      return;
    }

    // Modo 2: Funciona sin configuración previa en GitHub Pages abriendo el cliente de correo
    const finalSubject = encodeURIComponent(
      subjectInput ? `[Portafolio] ${subjectInput} — ${projectType}` : `[Portafolio] Consulta de ${projectType} — ${name}`
    );
    const finalBody = encodeURIComponent(
      `Hola,\n\nSoy ${name} (${email}).\nTipo de proyecto: ${projectType}\n\nMensaje:\n${message}\n`
    );

    window.location.href = `mailto:${targetEmail}?subject=${finalSubject}&body=${finalBody}`;

    showStatus('¡Listo! Se ha preparado tu mensaje en tu aplicación de correo para enviarlo directamente.', 'success');
    form.reset();

    if (submitBtn && submitText) {
      submitBtn.disabled = false;
      submitText.textContent = 'Enviar Mensaje';
    }
  });
}
