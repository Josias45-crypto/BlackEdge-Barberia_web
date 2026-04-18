/**
 * main.js — Black Edge Barbershop
 * NexvoraSystems · Huánuco, Perú
 *
 * MÓDULOS:
 * 01. Cursor personalizado
 * 02. Navbar (scroll + hamburger)
 * 03. Contador animado de stats (hero)
 * 04. Marquee (pausa al hover)
 * 05. Scroll animations (IntersectionObserver)
 * 06. Slider de testimonios
 * 07. Lightbox de galería
 * 08. Formulario de reserva
 * 09. Fecha mínima en input date
 */

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initNavbar();
  initCounters();
  initMarquee();
  initScrollAnimations();
  initSlider();
  initLightbox();
  initServiceModal();
  initReservaForm();
  initMinDate();
});


/* ══════════════════════════════════════════
   01. CURSOR PERSONALIZADO
   Solo en dispositivos con ratón (pointer: fine)
   El cursor-outer sigue al ratón con un pequeño
   delay para dar sensación de fluidez.
══════════════════════════════════════════ */
function initCursor() {
  // Si es táctil, no activamos el cursor custom
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const inner = document.getElementById('cursorInner');
  const outer = document.getElementById('cursorOuter');
  if (!inner || !outer) return;

  // Posición real del ratón
  let mouseX = 0, mouseY = 0;
  // Posición del cursor outer (con delay)
  let outerX = 0, outerY = 0;

  // Seguimiento exacto del cursor inner
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    inner.style.left = mouseX + 'px';
    inner.style.top  = mouseY + 'px';
  });

  // El outer sigue con interpolación (lerp) para suavidad
  function animateOuter() {
    outerX += (mouseX - outerX) * 0.12;  // 0.12 = velocidad de seguimiento
    outerY += (mouseY - outerY) * 0.12;
    outer.style.left = outerX + 'px';
    outer.style.top  = outerY + 'px';
    requestAnimationFrame(animateOuter);
  }
  animateOuter();

  // Agrandar outer al pasar sobre elementos interactivos
  const interactivos = document.querySelectorAll(
    'a, button, .service-card, .galeria__item, .barber-card'
  );
  interactivos.forEach(el => {
    el.addEventListener('mouseenter', () => outer.classList.add('cursor--hover'));
    el.addEventListener('mouseleave', () => outer.classList.remove('cursor--hover'));
  });
}


/* ══════════════════════════════════════════
   02. NAVBAR
   - Añade clase .navbar--scrolled al hacer scroll
   - Hamburger: abre/cierra menú en móvil
   - Cierra el menú al hacer clic en un enlace
══════════════════════════════════════════ */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!navbar) return;

  // Scroll: agregar clase cuando el usuario baja
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  }, { passive: true });

  // Hamburger: toggle del menú y animación X
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('nav-links--open');
      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Cierra el menú al clic en cualquier enlace
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('nav-links--open');
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}


/* ══════════════════════════════════════════
   03. CONTADOR ANIMADO DE STATS
   Anima los números del hero de 0 hasta el
   valor indicado en data-target cuando el
   elemento entra en pantalla.
══════════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.hero__stat-num[data-target]');
  if (!counters.length) return;

  // Función de easing (ease-out cúbico)
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800; // ms
    const start    = performance.now();

    const update = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.floor(easeOut(progress) * target);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target; // Asegurar valor final exacto
      }
    };
    requestAnimationFrame(update);
  };

  // Observador: dispara la animación cuando el hero es visible
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        counters.forEach(animateCounter);
        observer.disconnect(); // Solo una vez
      }
    });
  }, { threshold: 0.3 });

  const hero = document.getElementById('inicio');
  if (hero) observer.observe(hero);
}


/* ══════════════════════════════════════════
   04. MARQUEE
   Pausa la animación al hacer hover para
   que el usuario pueda leerlo.
══════════════════════════════════════════ */
function initMarquee() {
  const track = document.querySelector('.marquee__track');
  if (!track) return;

  track.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  track.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
}


/* ══════════════════════════════════════════
   05. SCROLL ANIMATIONS
   Usa IntersectionObserver para añadir la
   clase .reveal--visible cuando el elemento
   entra en el viewport.
   Los elementos deben tener la clase .reveal
   en el HTML para activarse.
══════════════════════════════════════════ */
function initScrollAnimations() {
  // Elementos a animar al hacer scroll
  const selectores = [
    '.service-card',
    '.barber-card',
    '.galeria__item',
    '.about__img-wrap',
    '.about__text',
    '.testi-card',
    '.info-item',
    '.precio-panel',
  ];

  const elements = document.querySelectorAll(selectores.join(', '));

  elements.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger: los primeros 3 de cada grupo tienen delay
    const mod = i % 3;
    if (mod === 1) el.classList.add('reveal--d1');
    if (mod === 2) el.classList.add('reveal--d2');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal--visible');
        observer.unobserve(entry.target); // Animar solo una vez
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  elements.forEach(el => observer.observe(el));
}


/* ══════════════════════════════════════════
   06. SLIDER DE TESTIMONIOS
   Controles: botones prev/next y dots.
   Soporte para swipe táctil.
══════════════════════════════════════════ */
function initSlider() {
  const track   = document.getElementById('sliderTrack');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dots    = document.querySelectorAll('.slider__dot');
  if (!track || !prevBtn || !nextBtn) return;

  const cards    = track.querySelectorAll('.testi-card');
  const total    = cards.length;
  let current    = 0;

  // Ir a slide específico
  const goTo = (index) => {
    current = (index + total) % total; // Wrap around
    track.style.transform = `translateX(-${current * 100}%)`;

    // Actualizar dots
    dots.forEach((dot, i) => {
      dot.classList.toggle('slider__dot--active', i === current);
    });
  };

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index, 10)));
  });

  // Auto-play cada 5 segundos
  let autoplay = setInterval(() => goTo(current + 1), 5000);

  // Pausar al interactuar
  [prevBtn, nextBtn, ...dots].forEach(el => {
    el.addEventListener('click', () => {
      clearInterval(autoplay);
      autoplay = setInterval(() => goTo(current + 1), 5000);
    });
  });

  // Soporte swipe táctil
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 50) {
      goTo(delta > 0 ? current - 1 : current + 1);
    }
  }, { passive: true });
}


/* ══════════════════════════════════════════
   07. LIGHTBOX DE GALERÍA
   Al hacer clic en una imagen de galería,
   abre el lightbox con navegación prev/next
   y cierre por botón o clic en fondo.
══════════════════════════════════════════ */
function initLightbox() {
  const lightbox   = document.getElementById('lightbox');
  const backdrop   = document.getElementById('lightboxBackdrop');
  const closeBtn   = document.getElementById('lightboxClose');
  const prevBtn    = document.getElementById('lightboxPrev');
  const nextBtn    = document.getElementById('lightboxNext');
  const lbImg      = document.getElementById('lightboxImg');
  if (!lightbox || !backdrop || !lbImg) return;

  // Recopilar todos los items de galería
  const galeriaItems = document.querySelectorAll('.galeria__item');
  if (!galeriaItems.length) return;

  let currentIndex = 0;

  // Leer la imagen en tiempo real (por si hubo fallback onerror)
  const getImage = (index) => {
    const item = galeriaItems[index];
    const img = item ? item.querySelector('img') : null;
    return {
      src: img ? img.currentSrc || img.src : '',
      alt: img ? img.alt : ''
    };
  };

  // Mostrar imagen en el lightbox
  const showImage = () => {
    const data = getImage(currentIndex);
    lbImg.src = data.src;
    lbImg.alt = data.alt;
  };

  // Abrir lightbox
  const openLightbox = (index) => {
    currentIndex = index;
    showImage();
    lightbox.hidden  = false;
    backdrop.hidden  = false;
    document.body.style.overflow = 'hidden';
  };

  // Cerrar lightbox
  const closeLightbox = () => {
    lightbox.hidden  = true;
    backdrop.hidden  = true;
    lbImg.src = '';
    document.body.style.overflow = '';
  };

  // Navegación
  const showPrev = () => {
    currentIndex = (currentIndex - 1 + galeriaItems.length) % galeriaItems.length;
    showImage();
  };
  const showNext = () => {
    currentIndex = (currentIndex + 1) % galeriaItems.length;
    showImage();
  };

  // Listeners de apertura
  galeriaItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  // Listeners de cierre y navegación
  closeBtn.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', showPrev);
  nextBtn.addEventListener('click', showNext);

  // Teclado: Escape cierra, flechas navegan
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
}


/* ══════════════════════════════════════════
   07.5 MODAL DE SERVICIO
   Al hacer clic en una tarjeta de servicio,
   abre un modal con info detallada.
   El botón "Reservar" de la tarjeta sigue
   llevando a #reservas sin abrir el modal.
══════════════════════════════════════════ */
function initServiceModal() {
  const modal         = document.getElementById('serviceModal');
  const backdrop      = document.getElementById('serviceModalBackdrop');
  const closeBtn      = document.getElementById('serviceModalClose');
  const modalImg      = document.getElementById('serviceModalImg');
  const modalTitle    = document.getElementById('serviceModalTitle');
  const modalDesc     = document.getElementById('serviceModalDesc');
  const modalPrice    = document.getElementById('serviceModalPrice');
  const modalPriceMt  = document.getElementById('serviceModalPrecioMeta');
  const modalDur      = document.getElementById('serviceModalDuracion');
  const modalIncluye  = document.getElementById('serviceModalIncluye');

  if (!modal || !backdrop) return;

  const cards = document.querySelectorAll('.service-card');
  if (!cards.length) return;

  // Abrir modal con la info de la tarjeta
  const openModal = (card) => {
    const nombre      = card.dataset.nombre      || 'Servicio';
    const precio      = card.dataset.precio      || 'S/ --';
    const duracion    = card.dataset.duracion    || '-- min';
    const img         = card.dataset.img         || '';
    const descripcion = card.dataset.descripcion || '';
    const incluyeStr  = card.dataset.incluye     || '';

    modalImg.src        = img;
    modalImg.alt        = nombre;
    modalTitle.textContent   = nombre;
    modalDesc.textContent    = descripcion;
    modalPrice.textContent   = precio;
    modalPriceMt.textContent = precio;
    modalDur.textContent     = duracion;

    // Lista "Qué incluye" separada por |
    modalIncluye.innerHTML = '';
    incluyeStr.split('|').forEach(item => {
      const txt = item.trim();
      if (!txt) return;
      const li = document.createElement('li');
      li.textContent = txt;
      modalIncluye.appendChild(li);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  // Cerrar modal
  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  // Click en la tarjeta → abrir modal
  // (pero si hacen clic en un enlace/botón, dejamos que navegue normal)
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Si el clic fue en un <a> o <button>, no abrir modal (dejar navegar)
      if (e.target.closest('a, button')) return;
      openModal(card);
    });
  });

  // Cierre del modal
  closeBtn?.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  // Si clickean el botón "Reservar Cita" dentro del modal, cerrar y dejar que navegue
  const reservarBtn = document.getElementById('serviceModalReservar');
  reservarBtn?.addEventListener('click', () => {
    closeModal();
  });

  // Escape cierra el modal
  document.addEventListener('keydown', (e) => {
    if (!modal.hidden && e.key === 'Escape') closeModal();
  });
}


/* ══════════════════════════════════════════
   08. FORMULARIO DE RESERVA
   Validación básica + mensaje de feedback
══════════════════════════════════════════ */
function initReservaForm() {
  const form = document.getElementById('reservaForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre   = document.getElementById('nombre')?.value.trim();
    const telefono = document.getElementById('telefono')?.value.trim();
    const barbero  = document.getElementById('barbero')?.value;
    const servicio = document.getElementById('servicio')?.value;
    const fecha    = document.getElementById('fecha')?.value;
    const hora     = document.getElementById('hora')?.value;

    // Validación de campos obligatorios
    if (!nombre || !telefono || !barbero || !servicio || !fecha || !hora) {
      showFeedback('Por favor completa todos los campos obligatorios.', 'error');
      return;
    }

    // Simulación de envío exitoso
    // En producción aquí iría un fetch() a tu backend o un mailto
    showFeedback(
      `✓ ¡Cita reservada, ${nombre}! Te confirmamos en menos de 1 hora por WhatsApp al ${telefono}.`,
      'success'
    );
    form.reset();
  });
}

/* Muestra un mensaje de feedback debajo del botón de submit */
function showFeedback(text, type) {
  const existing = document.getElementById('form-feedback');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'form-feedback';
  el.textContent = text;
  el.style.cssText = `
    padding: 1rem 1.2rem;
    border-radius: 4px;
    margin-top: 1rem;
    font-size: 0.88rem;
    font-weight: 500;
    background: ${type === 'success' ? 'rgba(37,211,102,0.12)' : 'rgba(192,57,43,0.12)'};
    color:       ${type === 'success' ? '#25D366'               : '#e74c3c'};
    border: 1px solid ${type === 'success' ? 'rgba(37,211,102,0.25)' : 'rgba(192,57,43,0.25)'};
  `;

  const submitBtn = form.querySelector('.btn--block');
  if (submitBtn) submitBtn.insertAdjacentElement('afterend', el);

  // Auto-eliminar tras 6 segundos
  setTimeout(() => el.remove(), 6000);
}

// Acceso al form fuera del scope (para showFeedback)
let form;
document.addEventListener('DOMContentLoaded', () => {
  form = document.getElementById('reservaForm');
});


/* ══════════════════════════════════════════
   09. FECHA MÍNIMA EN INPUT DATE
   Evita que el usuario seleccione fechas pasadas
══════════════════════════════════════════ */
function initMinDate() {
  const fechaInput = document.getElementById('fecha');
  if (!fechaInput) return;

  // Fecha de hoy en formato YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];
  fechaInput.setAttribute('min', today);
}