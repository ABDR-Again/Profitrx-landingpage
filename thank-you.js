(() => {
  const HOME_URL = 'https://profitrx.co.uk/';
  const REDIRECT_SECONDS = 8;
  const validSubmission = sessionStorage.getItem('profitrx_valid_lead_submission') === '1';
  const submissionId = sessionStorage.getItem('profitrx_lead_submission_id');

  window.dataLayer = window.dataLayer || [];

  if (validSubmission && submissionId) {
    window.dataLayer.push({
      event: 'profitrx_lead_submitted',
      lead_submission_id: submissionId,
      form_id: 'hero-audit-form'
    });

    sessionStorage.removeItem('profitrx_valid_lead_submission');
    sessionStorage.removeItem('profitrx_lead_submission_id');
  } else {
    const eyebrow = document.getElementById('thank-you-eyebrow');
    const title = document.getElementById('thank-you-title');
    const copy = document.getElementById('thank-you-copy');
    if (eyebrow) eyebrow.textContent = 'ProfitRX';
    if (title) title.textContent = 'Thanks for visiting.';
    if (copy) copy.textContent = 'This confirmation link is shown after a successful growth audit request.';
  }

  const redirectNote = document.getElementById('redirect-note');
  let secondsRemaining = REDIRECT_SECONDS;

  const updateCountdown = () => {
    if (redirectNote) {
      redirectNote.textContent = `Returning to profitrx.co.uk in ${secondsRemaining} second${secondsRemaining === 1 ? '' : 's'}.`;
    }
  };

  updateCountdown();
  const countdown = window.setInterval(() => {
    secondsRemaining -= 1;
    updateCountdown();
    if (secondsRemaining <= 0) {
      window.clearInterval(countdown);
      window.location.replace(HOME_URL);
    }
  }, 1000);
})();
