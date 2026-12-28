// Transactional email templates. Table layout and inline styles only, so they
// render the same in Gmail, Outlook and Apple Mail. Each function returns
// { subject, preview, html }. `logo` must be an absolute URL when sending.
import { company } from './company.js';

const RED = '#e62025', INK = '#231f20', MUTED = '#6b6b6b', LINE = '#ececec';
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const font = "font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

const button = (label, href) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px"><tr><td style="border-radius:10px;background:${RED}"><a href="${esc(href)}" style="${font}display:inline-block;padding:14px 26px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px">${esc(label)}</a></td></tr></table>`;

const rows = (pairs) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;border:1px solid ${LINE};border-radius:12px">${pairs.map(([k, v, strong], i) => `<tr><td style="${font}padding:13px 18px;font-size:14px;color:${MUTED};${i ? `border-top:1px solid ${LINE};` : ''}">${esc(k)}</td><td align="right" style="${font}padding:13px 18px;font-size:${strong ? 17 : 14}px;font-weight:${strong ? 700 : 600};color:${INK};${i ? `border-top:1px solid ${LINE};` : ''}">${esc(v)}</td></tr>`).join('')}</table>`;

function shell({ preview, heading, body, logo }) {
  const foot = [company.name, company.address, company.registrationNo && `Registration ${company.registrationNo}`].filter(Boolean).join(' · ');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${LINE}">
<tr><td style="background:${RED};padding:26px 36px">${logo ? `<img src="${esc(logo)}" width="132" alt="Shinjiru" style="display:block;border:0;height:auto">` : `<span style="${font}font-size:22px;font-weight:700;color:#ffffff">shinjiru</span>`}</td></tr>
<tr><td style="padding:36px 36px 32px">
<h1 style="${font}margin:0 0 14px;font-size:24px;line-height:1.25;font-weight:700;color:${INK}">${esc(heading)}</h1>
${body}
</td></tr>
<tr><td style="padding:22px 36px;border-top:1px solid ${LINE};background:#fafafa">
<p style="${font}margin:0;font-size:12px;line-height:1.6;color:${MUTED}">${esc(foot)}<br><a href="https://${esc(company.website)}" style="color:${MUTED}">${esc(company.website)}</a> · ${esc(company.tagline)}</p>
<p style="${font}margin:10px 0 0;font-size:12px;line-height:1.6;color:#9a9a9a">You are receiving this because you have an account with Shinjiru. Manage email preferences in your client area.</p>
</td></tr></table></td></tr></table></body></html>`;
}
const p = (t) => `<p style="${font}margin:0 0 12px;font-size:15px;line-height:1.6;color:#3a3a3a">${t}</p>`;

export const emailTemplates = [
  {
    id: 'invoice', name: 'Invoice issued',
    sample: { name: 'Demo Customer', id: 20451, total: 'MYR 127.00', due: '15 Dec 2025', item: 'Business Hosting, 1 month' },
    build: (d, logo) => ({ subject: `Invoice #${d.id} for ${d.total}, due ${d.due}`, preview: `${d.total} is due on ${d.due}.`,
      html: shell({ logo, preview: `${d.total} is due on ${d.due}.`, heading: `Your invoice #${d.id} is ready`, body: p(`Hi ${esc(d.name)},`) + p(`Here is your latest invoice. Paying by the due date keeps your services running without interruption.`) + rows([['Invoice', `#${d.id}`], ['For', d.item], ['Due date', d.due], ['Amount due', d.total, true]]) + button('View and pay invoice', `https://${company.portal}`) }) }),
  },
  {
    id: 'receipt', name: 'Payment received',
    sample: { name: 'Demo Customer', id: 20390, total: 'MYR 95.00', paid: '3 Nov 2025', method: 'FPX online banking' },
    build: (d, logo) => ({ subject: `Payment received for invoice #${d.id}`, preview: `Thank you. We received ${d.total}.`,
      html: shell({ logo, preview: `Thank you. We received ${d.total}.`, heading: 'Payment received, thank you', body: p(`Hi ${esc(d.name)},`) + p(`We have received your payment and invoice #${d.id} is now marked as paid. This email is your receipt.`) + rows([['Invoice', `#${d.id}`], ['Paid on', d.paid], ['Method', d.method], ['Amount paid', d.total, true]]) + button('Download receipt', `https://${company.portal}`) }) }),
  },
  {
    id: 'ticket', name: 'Support ticket reply',
    sample: { name: 'Demo Customer', id: 'TKT-48213', subject: 'Email not syncing on mobile', agent: 'Aisyah', reply: 'We have reset the mail service for your domain and confirmed that sync is working again from our side. Please remove and re-add the account on your phone, then let us know if anything still looks wrong.' },
    build: (d, logo) => ({ subject: `Re: [${d.id}] ${d.subject}`, preview: `${d.agent} replied to your ticket.`,
      html: shell({ logo, preview: `${d.agent} replied to your ticket.`, heading: `${d.agent} replied to your ticket`, body: p(`Hi ${esc(d.name)},`) + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 0"><tr><td style="${font}padding:18px 20px;background:#fafafa;border-left:3px solid ${RED};border-radius:0 12px 12px 0;font-size:15px;line-height:1.65;color:#3a3a3a">${esc(d.reply)}</td></tr></table>` + rows([['Ticket', d.id], ['Subject', d.subject]]) + button('Reply to ticket', `https://${company.portal}`) + p(`<span style="font-size:13px;color:${MUTED}">You can also reply to this email and it will be added to the ticket.</span>`) }) }),
  },
  {
    id: 'leave', name: 'Leave request decision',
    sample: { name: 'Demo Employee', type: 'Annual leave', dates: '31 Dec 2026', days: '1 day', status: 'Approved', by: 'your manager', balance: '2 days' },
    build: (d, logo) => ({ subject: `Your ${d.type.toLowerCase()} request was ${d.status.toLowerCase()}`, preview: `${d.dates}, ${d.days}.`,
      html: shell({ logo, preview: `${d.dates}, ${d.days}.`, heading: `Leave ${d.status.toLowerCase()}`, body: p(`Hi ${esc(d.name)},`) + p(`Your request was ${esc(d.status.toLowerCase())} by ${esc(d.by)}.`) + rows([['Leave type', d.type], ['Dates', d.dates], ['Duration', d.days], ['Status', d.status], ['Balance after', d.balance, true]]) + button('Open leave tracker', `https://${company.portal}`) }) }),
  },
  {
    id: 'welcome', name: 'Welcome to Shinjiru',
    sample: { name: 'Demo Customer' },
    build: (d, logo) => ({ subject: 'Welcome to Shinjiru', preview: 'Your account is ready. Here is where to start.',
      html: shell({ logo, preview: 'Your account is ready. Here is where to start.', heading: `Welcome, ${d.name}`, body: p(`Your Shinjiru account is ready. Everything for your domains, hosting, invoices and support now lives in one place.`) + rows([['1', 'Register or transfer a domain'], ['2', 'Choose a hosting plan'], ['3', 'Add a payment method for renewals']]) + button('Open my account', `https://${company.portal}`) + p(`<span style="font-size:13px;color:${MUTED}">Need a hand? Our support team is available around the clock from inside the app.</span>`) }) }),
  },
];
