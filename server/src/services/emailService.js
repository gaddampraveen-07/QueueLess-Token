import nodemailer from 'nodemailer';

let cachedEtherealAccount = null;

const getSmtpConfig = () => {
  const user = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  let pass = (process.env.SMTP_PASS || process.env.EMAIL_PASS || '').trim();
  let host = (process.env.SMTP_HOST || process.env.EMAIL_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
  const from = (process.env.SMTP_FROM || process.env.EMAIL_FROM || (user ? `QueueLess Notifications <${user}>` : '')).trim();

  if (!host && user.toLowerCase().endsWith('@gmail.com')) {
    host = 'smtp.gmail.com';
  }

  // Google displays App Passwords grouped in 4s with spaces (e.g. "abcd efgh ijkl mnop")
  if (host === 'smtp.gmail.com' && /^[a-z]{4}(\s+[a-z]{4}){3}$/i.test(pass)) {
    pass = pass.replace(/\s+/g, '');
  }

  const isPlaceholderUser = !user || /^your[-_]/i.test(user);
  const isPlaceholderPass = !pass || /^your[-_]/i.test(pass);
  const configured = Boolean(host && !isPlaceholderUser && !isPlaceholderPass);
  return { configured, host, port, user, pass, from };
};

const getOrCreateEtherealConfig = async () => {
  if (!cachedEtherealAccount) {
    cachedEtherealAccount = await nodemailer.createTestAccount();
    console.log(
      `[EmailService] Generated random Ethereal SMTP test account: ${cachedEtherealAccount.user}`
    );
  }
  return {
    configured: true,
    isEthereal: true,
    host: cachedEtherealAccount.smtp.host,
    port: cachedEtherealAccount.smtp.port,
    secure: cachedEtherealAccount.smtp.secure,
    user: cachedEtherealAccount.user,
    pass: cachedEtherealAccount.pass,
    from: `QueueLess Alerts <${cachedEtherealAccount.user}>`
  };
};

export const getEmailServiceStatus = () => {
  const { configured, host, port, user } = getSmtpConfig();
  return {
    configured,
    mode: configured ? 'SMTP' : 'ETHEREAL_SANDBOX',
    host: configured ? host : cachedEtherealAccount?.smtp?.host || 'smtp.ethereal.email',
    port: configured ? port : cachedEtherealAccount?.smtp?.port || 587,
    senderConfigured: Boolean(configured ? user : cachedEtherealAccount?.user),
    senderAddress: configured ? user : cachedEtherealAccount?.user || null
  };
};

const createTransporter = (cfg) => {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: typeof cfg.secure === 'boolean' ? cfg.secure : cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    }
  });
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeDisplayName = (name = '') =>
  String(name).replace(/[\r\n"]/g, '').trim();

const extractEmailAddress = (fromStr = '') => {
  const match = String(fromStr).match(/<([^>]+@[^>]+)>/);
  if (match) return match[1].trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fromStr).trim())) {
    return String(fromStr).trim();
  }
  return '';
};

const buildFromHeader = (fromName, cfg) => {
  const cleanName = sanitizeDisplayName(fromName);
  const fromEmail = extractEmailAddress(cfg.from);
  const effectiveEmail =
    fromEmail && !/^your[-_]/i.test(fromEmail) ? fromEmail : cfg.user;

  if (cleanName && effectiveEmail && effectiveEmail.includes('@')) {
    return `"${cleanName}" <${effectiveEmail}>`;
  }
  return cfg.from || cleanName || 'QueueLess Notifications';
};

const sendMailInternal = async ({ toEmail, fromName, replyTo, subject, html, text }) => {
  let cfg = getSmtpConfig();
  const senderLabel = sanitizeDisplayName(fromName) || 'QueueLess';

  if (!toEmail) {
    return {
      sent: false,
      emailStatus: 'FAILED',
      emailSenderName: senderLabel,
      senderAddress: '',
      recipientEmail: '',
      emailSubject: subject,
      emailMessageId: '',
      emailPreviewUrl: '',
      emailError: 'Customer does not have an email address on file.'
    };
  }

  let isSandbox = false;
  if (!cfg.configured) {
    try {
      cfg = await getOrCreateEtherealConfig();
      isSandbox = true;
    } catch (ethErr) {
      console.warn(
        `[EmailService] SMTP not configured and Ethereal sandbox failed (${ethErr.message}). Email from "${senderLabel}" to ${toEmail} was not sent.`
      );
      return {
        sent: false,
        emailStatus: 'NOT_CONFIGURED',
        emailSenderName: senderLabel,
        senderAddress: '',
        recipientEmail: toEmail,
        emailSubject: subject,
        emailMessageId: '',
        emailPreviewUrl: '',
        emailError: 'SMTP credentials not configured in server/.env and sandbox fallback failed'
      };
    }
  }

  try {
    const transporter = createTransporter(cfg);
    const mailOptions = {
      from: buildFromHeader(senderLabel, cfg),
      to: toEmail,
      subject,
      text,
      html
    };
    if (replyTo) {
      mailOptions.replyTo = replyTo;
    }

    const info = await transporter.sendMail(mailOptions);
    const previewUrl = isSandbox ? nodemailer.getTestMessageUrl(info) || '' : '';

    if (isSandbox) {
      console.log(
        `[EmailService] Sandbox email sent via ${cfg.user} from "${senderLabel}" for ${toEmail}. Preview: ${previewUrl}`
      );
    } else {
      console.log(
        `[EmailService] Email sent from "${senderLabel}" to ${toEmail} (MessageId: ${info.messageId})`
      );
    }

    return {
      sent: true,
      isSandboxPreview: isSandbox,
      emailStatus: isSandbox ? 'ETHEREAL_PREVIEW' : 'SENT',
      emailSenderName: senderLabel,
      senderAddress: cfg.user,
      recipientEmail: toEmail,
      emailSubject: subject,
      emailMessageId: info.messageId || '',
      emailPreviewUrl: previewUrl,
      emailError: ''
    };
  } catch (err) {
    console.error(`[EmailService] Failed to send email from "${senderLabel}" to ${toEmail}:`, err.message);
    let friendlyError = err.message || 'SMTP send failure';
    if (friendlyError.includes('525 5.7.1') || friendlyError.includes('Unauthorized IP')) {
      friendlyError =
        'Brevo mail server rejected this Wi-Fi IP address (525 5.7.1 Unauthorized IP). Please approve your current IP or disable "Block unknown IP addresses" in Brevo -> Settings -> Security -> Authorized IPs.';
    }
    return {
      sent: false,
      emailStatus: 'FAILED',
      emailSenderName: senderLabel,
      senderAddress: cfg.user || '',
      recipientEmail: toEmail,
      emailSubject: subject,
      emailMessageId: '',
      emailPreviewUrl: '',
      emailError: friendlyError
    };
  }
};

export const sendRegistrationWelcomeEmail = async ({
  toEmail,
  userName,
  role,
  businessName,
  businessEmail
}) => {
  const isOwner = role === 'business_owner' && businessName;
  const senderName = businessName ? `${businessName} via QueueLess` : 'QueueLess';
  const safeName = escapeHtml(userName || 'there');
  const safeBusiness = escapeHtml(businessName || 'QueueLess');

  const subject = isOwner
    ? `Welcome to QueueLess, ${userName}! "${businessName}" is now live`
    : businessName
      ? `Welcome to ${businessName}! Thanks for registering with QueueLess`
      : `Welcome to QueueLess, ${userName || 'Valued Customer'}!`;

  const text = isOwner
    ? [
        `Hello ${userName || 'Business Owner'},`,
        '',
        `Welcome to QueueLess! Your business account "${businessName}" is registered and ready to accept digital tokens.`,
        'You can now add services, invite staff, and manage your live queue from your business dashboard.',
        '',
        `— ${senderName}`
      ].join('\n')
    : [
        `Hello ${userName || 'there'},`,
        '',
        `Welcome to ${businessName || 'QueueLess'}! Your account (${toEmail}) is now registered.`,
        'You can browse local businesses, join queues digitally, track your live position, and receive email alerts automatically when your token arrives at the counter.',
        '',
        `— ${senderName}`
      ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f766e; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">${escapeHtml(senderName)}</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Welcome, ${safeName}!</h1>
      </div>
      <div style="padding: 24px; color: #0f172a; line-height: 1.55;">
        ${
          isOwner
            ? `<p style="margin: 0 0 14px;">Your business account <strong>${safeBusiness}</strong> has been registered on QueueLess.</p>
               <p style="margin: 0;">You can now configure your services, operating hours, staff members, and live customer queue from your dashboard.</p>`
            : `<p style="margin: 0 0 14px;">Thank you for registering with <strong>${safeBusiness}</strong>!</p>
               <p style="margin: 0 0 14px;">Your customer account is active. Join any business queue online and we will email you here whenever your token is next in line or arrives at the counter.</p>`
        }
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 12px; color: #64748b;">
        Sent on behalf of ${escapeHtml(senderName)}.
      </div>
    </div>
  `;

  return sendMailInternal({
    toEmail,
    fromName: senderName,
    replyTo: businessEmail || undefined,
    subject,
    html,
    text
  });
};

export const sendBusinessWelcomeEmail = async ({
  toEmail,
  customerName,
  businessName,
  businessEmail,
  businessAddress,
  businessPhone,
  serviceName,
  tokenNumber
}) => {
  const safeName = escapeHtml(customerName || 'Valued Customer');
  const safeBusiness = escapeHtml(businessName || 'Our Business');
  const safeAddress = escapeHtml(businessAddress || '');
  const safePhone = escapeHtml(businessPhone || '');
  const safeService = escapeHtml(serviceName || 'Requested Service');
  const safeToken = escapeHtml(tokenNumber || '');

  const subject = `Welcome to ${businessName}!${tokenNumber ? ` Your Token ${tokenNumber} is Confirmed` : ''}`;

  const text = [
    `Hello ${customerName || 'Valued Customer'},`,
    '',
    `Welcome to ${businessName}! Thank you for registering and joining our digital queue for the first time.`,
    tokenNumber ? `Your Token Number: ${tokenNumber}` : '',
    serviceName ? `Selected Service: ${serviceName}` : '',
    businessAddress ? `Location: ${businessAddress}` : '',
    businessPhone ? `Contact: ${businessPhone}` : '',
    '',
    'We will send you another email as soon as your token arrives at the counter.',
    '',
    `Warm regards,`,
    businessName
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f766e; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">From ${safeBusiness}</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Welcome to ${safeBusiness}!</h1>
      </div>
      <div style="padding: 24px; color: #0f172a; line-height: 1.55;">
        <p style="margin: 0 0 14px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 18px;">We are delighted to welcome you to <strong>${safeBusiness}</strong>! Thank you for joining our digital queue.</p>
        ${
          tokenNumber
            ? `<div style="background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; padding: 14px; text-align: center; margin-bottom: 18px;">
                <div style="font-size: 11px; color: #0f766e; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">Your Digital Token</div>
                <div style="font-size: 28px; font-weight: 800; color: #0f172a; font-family: monospace; margin-top: 4px;">${safeToken}</div>
                <div style="font-size: 13px; color: #334155; font-weight: 600; margin-top: 4px;">${safeService}</div>
              </div>`
            : ''
        }
        <p style="margin: 0 0 14px;">You will receive an automatic email notification from <strong>${safeBusiness}</strong> as soon as your turn arrives.</p>
        ${
          safeAddress || safePhone
            ? `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px; font-size: 13px; color: #475569;">
                ${safeAddress ? `<div><strong>Address:</strong> ${safeAddress}</div>` : ''}
                ${safePhone ? `<div style="margin-top: 4px;"><strong>Phone:</strong> ${safePhone}</div>` : ''}
              </div>`
            : ''
        }
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 12px; color: #64748b;">
        Sent by ${safeBusiness} via QueueLess.
      </div>
    </div>
  `;

  return sendMailInternal({
    toEmail,
    fromName: businessName,
    replyTo: businessEmail || undefined,
    subject,
    html,
    text
  });
};

export const sendTokenArrivedEmail = async ({
  toEmail,
  customerName,
  businessName,
  businessEmail,
  businessAddress,
  businessPhone,
  serviceName,
  tokenNumber
}) => {
  const safeName = escapeHtml(customerName || 'Valued Customer');
  const safeBusiness = escapeHtml(businessName || 'Service Business');
  const safeAddress = escapeHtml(businessAddress || '');
  const safePhone = escapeHtml(businessPhone || '');
  const safeService = escapeHtml(serviceName || 'Requested Service');
  const safeToken = escapeHtml(tokenNumber);

  const subject = `Your Token ${tokenNumber} Has Arrived at ${businessName}`;

  const text = [
    `Hello ${customerName || 'Valued Customer'},`,
    '',
    `Your turn has arrived! Token ${tokenNumber} is now being called at ${businessName}.`,
    `Service: ${serviceName || 'Requested Service'}`,
    businessAddress ? `Location: ${businessAddress}` : '',
    businessPhone ? `Contact: ${businessPhone}` : '',
    '',
    'Please proceed to the service counter immediately.',
    '',
    `— ${businessName} (via QueueLess)`
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f766e; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">${safeBusiness}</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Your Token Has Arrived!</h1>
      </div>
      <div style="padding: 24px; color: #0f172a; line-height: 1.55;">
        <p style="margin: 0 0 16px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 18px;">Your turn at <strong>${safeBusiness}</strong> has arrived. Please proceed to the service counter now.</p>
        <div style="background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 18px;">
          <div style="font-size: 11px; color: #0f766e; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">Now Serving Token</div>
          <div style="font-size: 32px; font-weight: 800; color: #0f172a; font-family: monospace; margin-top: 4px;">${safeToken}</div>
          <div style="font-size: 14px; color: #334155; font-weight: 600; margin-top: 4px;">${safeService}</div>
        </div>
        ${
          safeAddress || safePhone
            ? `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px; font-size: 13px; color: #475569;">
                ${safeAddress ? `<div><strong>Address:</strong> ${safeAddress}</div>` : ''}
                ${safePhone ? `<div style="margin-top: 4px;"><strong>Phone:</strong> ${safePhone}</div>` : ''}
              </div>`
            : ''
        }
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 12px; color: #64748b;">
        Sent by ${safeBusiness} via QueueLess.
      </div>
    </div>
  `;

  return sendMailInternal({
    toEmail,
    fromName: businessName,
    replyTo: businessEmail || undefined,
    subject,
    html,
    text
  });
};

export const sendTokenApproachingEmail = async ({
  toEmail,
  customerName,
  businessName,
  businessEmail,
  businessAddress,
  serviceName,
  tokenNumber
}) => {
  const safeName = escapeHtml(customerName || 'Valued Customer');
  const safeBusiness = escapeHtml(businessName || 'Service Business');
  const safeAddress = escapeHtml(businessAddress || '');
  const safeService = escapeHtml(serviceName || 'Requested Service');
  const safeToken = escapeHtml(tokenNumber);

  const subject = `You Are Next in Line (Token ${tokenNumber}) at ${businessName}`;

  const text = [
    `Hello ${customerName || 'Valued Customer'},`,
    '',
    `Heads up! Your token ${tokenNumber} at ${businessName} is next in line.`,
    `Service: ${serviceName || 'Requested Service'}`,
    businessAddress ? `Location: ${businessAddress}` : '',
    '',
    'Please make your way toward the counter so you are ready when your token is called.',
    '',
    `— ${businessName} (via QueueLess)`
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #1e293b; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">${safeBusiness}</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Your Turn is Next</h1>
      </div>
      <div style="padding: 24px; color: #0f172a; line-height: 1.55;">
        <p style="margin: 0 0 16px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 18px;">Your token <strong>${safeToken}</strong> for <strong>${safeService}</strong> at <strong>${safeBusiness}</strong> is next in line. Please stay close to the counter.</p>
        ${safeAddress ? `<p style="margin: 0; font-size: 13px; color: #475569;"><strong>Location:</strong> ${safeAddress}</p>` : ''}
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 12px; color: #64748b;">
        Sent by ${safeBusiness} via QueueLess.
      </div>
    </div>
  `;

  return sendMailInternal({
    toEmail,
    fromName: businessName,
    replyTo: businessEmail || undefined,
    subject,
    html,
    text
  });
};

export const sendPasswordResetEmail = async ({
  toEmail,
  userName,
  resetUrl,
  resetCode,
  expiresInMinutes = 15,
  businessName
}) => {
  const senderLabel = businessName ? `${businessName} (QueueLess)` : 'QueueLess Security';
  const safeName = escapeHtml(userName || 'User');
  const safeUrl = escapeHtml(resetUrl);
  const safeCode = escapeHtml(resetCode);

  const subject = 'Reset Your QueueLess Password';

  const text = [
    `Hello ${userName || 'User'},`,
    '',
    'We received a request to reset the password for your QueueLess account.',
    '',
    `Your 6-digit verification code: ${resetCode}`,
    `Or click this link to reset your password directly: ${resetUrl}`,
    '',
    `This link and code will expire in ${expiresInMinutes} minutes.`,
    'If you did not request a password reset, you can safely ignore this email.',
    '',
    `— ${senderLabel}`
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f766e; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.85;">${escapeHtml(senderLabel)}</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Password Reset Request</h1>
      </div>
      <div style="padding: 24px; color: #0f172a; line-height: 1.55;">
        <p style="margin: 0 0 14px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 18px;">Use the verification code below or click the button to reset your QueueLess account password. Both expire in <strong>${expiresInMinutes} minutes</strong>.</p>
        <div style="background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; padding: 14px; text-align: center; margin-bottom: 18px;">
          <div style="font-size: 11px; color: #0f766e; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">6-Digit Verification Code</div>
          <div style="font-size: 30px; font-weight: 800; color: #0f172a; font-family: monospace; letter-spacing: 0.2em; margin-top: 6px;">${safeCode}</div>
        </div>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${safeUrl}" style="display: inline-block; background: #0f766e; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 8px;">
            Reset My Password
          </a>
        </div>
        <p style="margin: 14px 0 0; font-size: 12px; color: #64748b; word-break: break-all;">
          If the button does not work, copy and paste this link into your browser:<br />
          <a href="${safeUrl}" style="color: #0f766e;">${safeUrl}</a>
        </p>
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 12px; color: #64748b;">
        If you did not request this password reset, you can safely ignore this email.
      </div>
    </div>
  `;

  return sendMailInternal({
    toEmail,
    fromName: senderLabel,
    subject,
    html,
    text
  });
};
