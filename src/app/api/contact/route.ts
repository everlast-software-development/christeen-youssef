import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import {
  bookingSchema,
  type BookingRequest,
  type BookingResponse,
} from '@/lib/booking';
import { CLINIC_EMAIL } from '@/lib/clinic';
import {
  bookingSubject,
  renderBookingEmail,
  renderBookingText,
} from '@/lib/email-template';
import { clientAddress, secondsToWait } from '@/lib/rate-limit';

/** Several times the longest request the form can make. */
const MAX_BYTES = 16 * 1024;

const respond = (body: BookingResponse, status: number, headers?: HeadersInit) =>
  NextResponse.json(body, {
    status,
    headers: { 'cache-control': 'no-store', ...headers },
  });

/**
 * The body as text, or null once it passes the limit. Counted as it arrives:
 * `content-length` is only what the caller says it is.
 */
async function readBody(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return null;
  if (!request.body) return '';

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();

    bytes += value.byteLength;
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

let transporter: nodemailer.Transporter | null = null;

// Built on first use, so a missing mail configuration cannot break the build.
function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    requireTLS: true,
    // The certificate is checked: these messages name a patient and say what is
    // wrong. If the mail server answers with a certificate for another name, set
    // that name rather than turning the check off.
    tls: {
      minVersion: 'TLSv1.2',
      servername: process.env.EMAIL_TLS_NAME || undefined,
    },
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Someone is watching the button. Fail while they still are, so they can
    // send it by WhatsApp instead.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  return transporter;
}

/** A line break in a header value would start a new header. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

function send(data: BookingRequest) {
  return getTransporter().sendMail({
    from: { name: 'Dr. Christeen Youssef', address: process.env.EMAIL_USER! },
    to: process.env.EMAIL_TO || CLINIC_EMAIL,
    replyTo: { name: oneLine(data.name), address: oneLine(data.email) },
    subject: oneLine(bookingSubject(data)),
    text: renderBookingText(data),
    html: renderBookingEmail(data),
  });
}

export async function POST(request: Request) {
  const wait = secondsToWait(clientAddress(request.headers) ?? 'unknown');
  if (wait) {
    return respond({ success: false, code: 'rate_limited' }, 429, {
      'retry-after': String(wait),
    });
  }

  const text = await readBody(request);
  if (text === null) return respond({ success: false, code: 'too_large' }, 413);

  const payload = parseJson(text);

  // Said to have failed, never to have worked. If a real person's browser has
  // filled this in, they are then offered WhatsApp and the phone number instead of
  // waiting for a call that will not come.
  if ((payload as { leaveEmpty?: unknown } | null)?.leaveEmpty) {
    console.warn('Booking request turned away: the hidden field was filled in.');
    return respond({ success: false, code: 'send_failed' }, 502);
  }

  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const { path, message } of parsed.error.issues) {
      const field = String(path[0] ?? '');
      if (field) fields[field] ??= message;
    }
    return respond({ success: false, code: 'invalid', fields }, 400);
  }

  const missing = ['EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS'].filter(
    (name) => !process.env[name],
  );
  if (missing.length) {
    console.error(
      `Booking request NOT delivered: ${missing.join(', ')} not set. See .env.example.`,
    );
    return respond({ success: false, code: 'not_configured' }, 503);
  }

  try {
    await send(parsed.data);
    return respond({ success: true }, 200);
  } catch (error) {
    // The detail stays in the log. It can name the mail server and the account.
    console.error('Booking request NOT delivered: the mail server refused it.', error);
    return respond({ success: false, code: 'send_failed' }, 502);
  }
}
