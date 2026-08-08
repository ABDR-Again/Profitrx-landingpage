const FORM_NAME = 'ProfitRX Growth Audit';
const EMAIL_PROPERTY = 'NOTIFICATION_EMAIL';
const MAX_FIELD_LENGTH = 2000;

function doGet() {
  return jsonResponse_({ status: 'ok', service: 'ProfitRX lead email service' });
}

function doPost(e) {
  try {
    const payload = parsePayload_(e);

    // Honeypot: silently accept bot submissions without sending an email.
    if (cleanField_(payload.website, 200)) {
      return jsonResponse_({ status: 'success' });
    }

    const lead = {
      formName: cleanField_(payload.form_name, 100),
      submissionId: cleanField_(payload.submission_id, 100),
      name: cleanField_(payload.name, 200),
      business: cleanField_(payload.business, 200),
      email: cleanField_(payload.email, 320).toLowerCase(),
      phone: cleanField_(payload.phone, 80),
      area: cleanField_(payload.area, 300),
      goals: cleanField_(payload.goals, MAX_FIELD_LENGTH)
    };

    validateLead_(lead);

    const cache = CacheService.getScriptCache();
    const cacheKey = `lead_${lead.submissionId}`;
    if (cache.get(cacheKey)) {
      return jsonResponse_({ status: 'success' });
    }

    const recipient = PropertiesService.getScriptProperties().getProperty(EMAIL_PROPERTY);
    if (!recipient || !isValidEmail_(recipient)) {
      throw new Error(`Set a valid ${EMAIL_PROPERTY} Script Property before deploying.`);
    }

    const subjectBusiness = lead.business.replace(/[\r\n]+/g, ' ').slice(0, 100);
    const subject = `New ProfitRX growth audit lead — ${subjectBusiness}`;
    const receivedAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd MMM yyyy, HH:mm z');

    const plainText = [
      'New ProfitRX growth audit request',
      '',
      `Name: ${lead.name}`,
      `Business: ${lead.business}`,
      `Email: ${lead.email}`,
      `Phone: ${lead.phone}`,
      `Service area: ${lead.area || 'Not provided'}`,
      `Growth problem: ${lead.goals || 'Not provided'}`,
      '',
      `Submission ID: ${lead.submissionId}`,
      `Received: ${receivedAt}`
    ].join('\n');

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#17191c;max-width:640px">
        <h2 style="margin:0 0 20px;color:#0b0c0d">New ProfitRX growth audit request</h2>
        <table style="width:100%;border-collapse:collapse">
          ${emailRow_('Name', lead.name)}
          ${emailRow_('Business', lead.business)}
          ${emailRow_('Email', lead.email)}
          ${emailRow_('Phone', lead.phone)}
          ${emailRow_('Service area', lead.area || 'Not provided')}
          ${emailRow_('Growth problem', lead.goals || 'Not provided')}
          ${emailRow_('Submission ID', lead.submissionId)}
          ${emailRow_('Received', receivedAt)}
        </table>
      </div>`;

    MailApp.sendEmail({
      to: recipient,
      replyTo: lead.email,
      name: 'ProfitRX Website',
      subject: subject,
      body: plainText,
      htmlBody: htmlBody
    });

    cache.put(cacheKey, 'sent', 21600);
    return jsonResponse_({ status: 'success' });
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonResponse_({
      status: 'error',
      message: 'The request could not be processed.'
    });
  }
}

function testEmailConfiguration() {
  const recipient = PropertiesService.getScriptProperties().getProperty(EMAIL_PROPERTY);
  if (!recipient || !isValidEmail_(recipient)) {
    throw new Error(`Add a valid ${EMAIL_PROPERTY} Script Property first.`);
  }

  MailApp.sendEmail({
    to: recipient,
    name: 'ProfitRX Website',
    subject: 'ProfitRX form email test',
    body: 'Your ProfitRX Apps Script email configuration is working.'
  });
}

function parsePayload_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error('Missing POST body.');
  }

  return JSON.parse(e.postData.contents);
}

function validateLead_(lead) {
  if (lead.formName !== FORM_NAME) throw new Error('Invalid form name.');
  if (!/^[a-zA-Z0-9-]{12,100}$/.test(lead.submissionId)) throw new Error('Invalid submission ID.');
  if (lead.name.length < 2) throw new Error('A name is required.');
  if (lead.business.length < 2) throw new Error('A business name is required.');
  if (!isValidEmail_(lead.email)) throw new Error('A valid email is required.');
  if (lead.phone.replace(/\D/g, '').length < 7) throw new Error('A valid phone number is required.');
}

function cleanField_(value, maximumLength) {
  return String(value || '').trim().slice(0, maximumLength);
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function escapeHtml_(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\r?\n/g, '<br>');
}

function emailRow_(label, value) {
  return `
    <tr>
      <th style="width:150px;padding:10px;border-bottom:1px solid #e9e2d5;text-align:left;vertical-align:top;color:#64686f">${escapeHtml_(label)}</th>
      <td style="padding:10px;border-bottom:1px solid #e9e2d5;vertical-align:top">${escapeHtml_(value)}</td>
    </tr>`;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
