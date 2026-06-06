import Imap from 'node-imap';
import { simpleParser } from 'mailparser';
import { json, getUser } from './_auth.js';

function extractOtp(text = '') {
  const patterns = [
    /(?:otp|code|password|verification|pin)[^0-9]{0,20}(\d{4,8})/i,
    /\b(\d{6})\b/,
    /\b(\d{4})\b/
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1];
  }
  return '';
}

function domainFromAddress(from = '') {
  const m = from.match(/@([^>\s]+)/);
  return m ? m[1].replace(/[>)]/g, '').toLowerCase() : '';
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

function fetchEmails() {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: process.env.EMAIL_USER,
      password: process.env.EMAIL_APP_PASSWORD,
      host: process.env.IMAP_HOST || 'imap.gmail.com',
      port: Number(process.env.IMAP_PORT || 993),
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
      connTimeout: 12000,
      authTimeout: 12000
    });

    const results = [];
    const finish = () => {
      try { imap.end(); } catch {}
      resolve(results.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30));
    };

    imap.once('ready', () => {
      imap.openBox('INBOX', true, (err, box) => {
        if (err) return reject(err);
        if (!box || box.messages.total === 0) return finish();

        const end = box.messages.total;
        const start = Math.max(1, end - 49);
        const fetch = imap.seq.fetch(`${start}:${end}`, { bodies: '', struct: true });

        fetch.on('message', (msg, seqno) => {
          const chunks = [];
          let uid = seqno;
          msg.on('attributes', attrs => { uid = attrs.uid; });
          msg.on('body', stream => {
            stream.on('data', chunk => chunks.push(chunk));
          });
          msg.once('end', async () => {
            try {
              const parsed = await simpleParser(Buffer.concat(chunks));
              const text = (parsed.text || parsed.html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
              const from = parsed.from?.text || '';
              results.push({
                uid,
                from,
                fromDomain: domainFromAddress(from),
                subject: parsed.subject || '',
                date: parsed.date || new Date(),
                receivedAt: formatDate(parsed.date || new Date()),
                otp: extractOtp(`${parsed.subject || ''} ${text}`),
                text: text.slice(0, 1200)
              });
            } catch {}
          });
        });

        fetch.once('error', reject);
        fetch.once('end', finish);
      });
    });

    imap.once('error', reject);
    imap.once('end', () => {});
    imap.connect();
  });
}

export async function handler(event) {
  const user = getUser(event);
  if (!user) return json(401, { error: 'Unauthorized' });

  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    return json(500, { error: 'EMAIL_USER and EMAIL_APP_PASSWORD are not configured in Netlify environment variables.' });
  }

  try {
    const emails = await fetchEmails();
    return json(200, { emails });
  } catch (err) {
    return json(500, { error: `Email fetch failed: ${err.message}` });
  }
}
