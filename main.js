(() => {
      const CALENDLY_URL = 'https://calendly.com/admin-profitrx/30min';

      const nav = document.getElementById('mainNav');
      const toggle = document.querySelector('.menu-toggle');
      const navLinks = document.querySelector('.nav-links');

      if (toggle && nav && navLinks) {
        toggle.addEventListener('click', () => {
          const open = nav.classList.toggle('is-open');
          toggle.setAttribute('aria-expanded', String(open));
          toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        });

        navLinks.addEventListener('click', (event) => {
          if (event.target.closest('a')) {
            nav.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open navigation');
          }
        });
      }

      const emailIsValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const phoneIsValid = (phone) => phone.replace(/\D/g, '').length >= 7;

      function setFieldError(field, message) {
        const wrapper = field.closest('.field');
        if (!wrapper) return;
        wrapper.classList.toggle('is-invalid', Boolean(message));
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
        const error = wrapper.querySelector('.field-error');
        if (error) error.textContent = message || '';
      }

      function validateForm(form) {
        let valid = true;
        const fields = {
          name: form.elements.name,
          business: form.elements.business,
          email: form.elements.email,
          phone: form.elements.phone
        };

        Object.values(fields).forEach((field) => setFieldError(field, ''));

        if (!fields.name.value.trim()) {
          setFieldError(fields.name, 'Please enter your name.');
          valid = false;
        }
        if (!fields.business.value.trim()) {
          setFieldError(fields.business, 'Please enter your business name.');
          valid = false;
        }
        if (!emailIsValid(fields.email.value.trim())) {
          setFieldError(fields.email, 'Please enter a valid email address.');
          valid = false;
        }
        if (!phoneIsValid(fields.phone.value.trim())) {
          setFieldError(fields.phone, 'Please enter a valid phone number.');
          valid = false;
        }
        return valid;
      }

      document.querySelectorAll('.js-audit-form').forEach((form) => {
        form.addEventListener('input', (event) => {
          if (event.target.matches('input, textarea')) setFieldError(event.target, '');
          const alert = form.querySelector('.form-alert');
          if (alert) alert.classList.remove('is-visible');
        });

        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const alert = form.querySelector('.form-alert');

          if (!validateForm(form)) {
            if (alert) {
              alert.textContent = 'Please check the highlighted fields before continuing.';
              alert.classList.add('is-visible');
            }
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          if (alert) {
            alert.textContent = 'Looks good. Opening the booking calendar...';
            alert.classList.add('is-visible', 'is-success');
          }

          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'audit_form_completed', form_id: form.id });

          const name = encodeURIComponent(form.elements.name.value.trim());
          const email = encodeURIComponent(form.elements.email.value.trim());
          const separator = CALENDLY_URL.includes('?') ? '&' : '?';
          const bookingUrl = `${CALENDLY_URL}${separator}name=${name}&email=${email}`;

          window.setTimeout(() => {
            window.location.href = bookingUrl;
          }, 450);
        });
      });


      const hero = document.querySelector('.hero');
      if (hero && 'IntersectionObserver' in window) {
        const heroObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            document.body.classList.toggle('hero-passed', !entry.isIntersecting && entry.boundingClientRect.top < 0);
          });
        }, { threshold: 0 });
        heroObserver.observe(hero);
      }

      document.getElementById('year').textContent = new Date().getFullYear();
    })();
