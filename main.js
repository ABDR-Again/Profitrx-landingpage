(() => {
      const FORM_ENDPOINT = (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim();
      const THANK_YOU_URL = '/thank-you-growth-audit-7k3m92/';
      const CALENDLY_ORIGIN = 'https://calendly.com';
      const processedCalendlyBookings = new Set();

      function pushTrackingEvent(eventName, values = {}) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: eventName, ...values });
      }

      function createSubmissionId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID();
        }
        return `lead-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      }

      function getCalendlyBookingId(payload) {
        const uri = payload?.invitee?.uri || payload?.event?.uri || '';
        return uri.split('/').filter(Boolean).pop() || createSubmissionId();
      }

      window.addEventListener('message', (messageEvent) => {
        if (messageEvent.origin !== CALENDLY_ORIGIN) return;
        if (messageEvent.data?.event !== 'calendly.event_scheduled') return;

        const bookingId = getCalendlyBookingId(messageEvent.data.payload);
        if (processedCalendlyBookings.has(bookingId)) return;

        const storageKey = `profitrx_calendly_${bookingId}`;
        try {
          if (sessionStorage.getItem(storageKey)) return;
          sessionStorage.setItem(storageKey, '1');
        } catch {
          // Tracking still works when browser storage is unavailable.
        }

        processedCalendlyBookings.add(bookingId);
        pushTrackingEvent('calendly_booking_completed', {
          calendly_booking_id: bookingId,
          booking_source: 'inline_calendly'
        });
      });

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
          if (alert) alert.classList.remove('is-visible', 'is-success');
        });

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          const alert = form.querySelector('.form-alert');
          const submitButton = form.querySelector('.form-submit');

          if (!validateForm(form)) {
            if (alert) {
              alert.textContent = 'Please check the highlighted fields before continuing.';
              alert.classList.add('is-visible');
            }
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          if (!FORM_ENDPOINT || !FORM_ENDPOINT.startsWith('https://script.google.com/macros/s/')) {
            if (alert) {
              alert.textContent = 'The enquiry service is being configured. Please email hello@profitrx.co.uk for now.';
              alert.classList.remove('is-success');
              alert.classList.add('is-visible');
            }
            return;
          }

          const submissionId = createSubmissionId();
          const payload = {
            form_name: 'ProfitRX Growth Audit',
            submission_id: submissionId,
            name: form.elements.name.value.trim(),
            business: form.elements.business.value.trim(),
            email: form.elements.email.value.trim(),
            phone: form.elements.phone.value.trim(),
            area: form.elements.area.value.trim(),
            goals: form.elements.goals.value.trim(),
            website: form.elements.website.value.trim()
          };

          form.setAttribute('aria-busy', 'true');
          if (submitButton) submitButton.disabled = true;
          if (alert) {
            alert.textContent = 'Sending your request securely...';
            alert.classList.remove('is-success');
            alert.classList.add('is-visible');
          }

          try {
            const response = await fetch(FORM_ENDPOINT, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify(payload),
              redirect: 'follow'
            });
            const result = await response.json();

            if (!response.ok || result.status !== 'success') {
              throw new Error('Form delivery was not confirmed.');
            }

            sessionStorage.setItem('profitrx_valid_lead_submission', '1');
            sessionStorage.setItem('profitrx_lead_submission_id', submissionId);
            window.location.assign(THANK_YOU_URL);
          } catch {
            if (alert) {
              alert.textContent = 'We could not send your request. Please try again or email hello@profitrx.co.uk.';
              alert.classList.remove('is-success');
              alert.classList.add('is-visible');
            }
            form.removeAttribute('aria-busy');
            if (submitButton) submitButton.disabled = false;
          }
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
