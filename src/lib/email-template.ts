import { describeBooking, type BookingRequest } from '@/lib/booking';
import { schedule } from '@/data/schedule';

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

// The brand palette by value. Mail clients drop stylesheets and know nothing of
// CSS variables, so every rule is inline and every layout is a table.
const INK = '#25122f';
const DUSK = '#6d5a76';
const EOSIN_DEEP = '#b02a58';
const ROSE = '#efb3c0';
const MOUNT = '#fcf9fb';
const MOUNT_DEEP = '#f3ecf1';
const RULE = '#ddd3dc';

const DISPLAY = "Ysabeau, 'Gill Sans', 'Gill Sans MT', Calibri, Arial, sans-serif";
const BODY = "'Hanken Grotesk', 'Helvetica Neue', Helvetica, Arial, sans-serif";

const received = new Intl.DateTimeFormat('en-GB', {
  timeZone: schedule.timeZone,
  dateStyle: 'full',
  timeStyle: 'short',
});

export function bookingSubject(request: BookingRequest) {
  const [about, day] = describeBooking(request).booking;
  return `Booking request from ${request.name}: ${about.value} (${day.value})`;
}

/** `value` is HTML. Escape it first. */
const row = (label: string, value: string) => `
              <tr>
                <td valign="top" width="136" style="padding:12px 16px 12px 0; border-top:1px solid ${RULE}; font-family:${BODY}; font-size:15px; line-height:22px; color:${DUSK};">${label}</td>
                <td valign="top" dir="auto" style="padding:12px 0; border-top:1px solid ${RULE}; font-family:${BODY}; font-size:16px; line-height:22px; color:${INK};">${value}</td>
              </tr>`;

const link = (href: string, text: string) =>
  `<a href="${href}" style="color:${EOSIN_DEEP}; text-decoration:underline;">${text}</a>`;

/** What the clinic receives. The booking comes first, then who is asking. */
export function renderBookingEmail(request: BookingRequest, at = new Date()) {
  const { booking, person, message } = describeBooking(request);
  const [about, day, time] = booking.map(({ value }) => escapeHtml(value));
  const [name, phone, email] = person.map(({ value }) => escapeHtml(value));

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Booking request</title>
  </head>
  <body style="margin:0; padding:0; background:${MOUNT_DEEP};">
    <div style="display:none; max-height:0; overflow:hidden;">${name}: ${about}. ${day}, ${time.toLowerCase()}.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${MOUNT_DEEP};">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; background:${MOUNT};">
            <tr>
              <td style="padding:28px 28px 30px; background:${INK};">
                <p style="margin:0; font-family:${BODY}; font-size:15px; line-height:22px; color:${ROSE};">Booking request from the website</p>
                <h1 style="margin:14px 0 0; font-family:${DISPLAY}; font-size:32px; line-height:36px; font-weight:400; color:${MOUNT};">${about}</h1>
                <p style="margin:10px 0 0; font-family:${BODY}; font-size:18px; line-height:26px; color:${MOUNT};">${day}, ${time.toLowerCase()}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px; background:${ROSE}; font-family:${BODY}; font-size:16px; line-height:24px; color:${INK};">Nothing is booked yet. The patient has been told the clinic will contact them to confirm a time.</td>
            </tr>
            <tr>
              <td style="padding:28px 28px 8px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${row('About', about)}${row('Preferred day', day)}${row('Preferred time', time)}${row('Name', `<strong style="font-weight:600;">${name}</strong>`)}${row('Phone', link(`tel:${phone.replace(/[^\d+]/g, '')}`, phone))}${row('Email', link(`mailto:${email}`, email))}${message ? row('Message', escapeHtml(message).replace(/\r?\n/g, '<br>')) : ''}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px 28px; font-family:${BODY}; font-size:14px; line-height:21px; color:${DUSK};">Reply to this email to write to ${name}. Received ${received.format(at)}, Abu Dhabi time.</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** The same thing for a client that shows plain text. */
export function renderBookingText(request: BookingRequest, at = new Date()) {
  const { booking, person, message } = describeBooking(request);
  const lines = (rows: typeof booking) =>
    rows.map(({ label, value }) => `${`${label}:`.padEnd(16)}${value}`).join('\n');

  return `BOOKING REQUEST FROM THE WEBSITE

${lines(booking)}

${lines(person)}
${message ? `\nMessage:\n${message}\n` : ''}
Nothing is booked yet. The patient has been told the clinic will contact them
to confirm a time. Reply to this email to write to them.

Received ${received.format(at)}, Abu Dhabi time.
`;
}
