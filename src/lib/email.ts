import { Resend } from 'resend';

function getResendClient() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(key);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface SendInvitationEmailParams {
  to: string;
  guestName: string;
  eventTitle: string;
  eventType: 'birthday' | 'wedding';
  date: string;
  time: string;
  venue: string;
  inviteUrl: string;
  hostName: string;
}

export async function sendInvitationEmail(params: SendInvitationEmailParams) {
  const { to, eventType, inviteUrl } = params;
  const guestName = escapeHtml(params.guestName);
  const eventTitle = escapeHtml(params.eventTitle);
  const hostName = escapeHtml(params.hostName);
  const date = escapeHtml(params.date);
  const time = escapeHtml(params.time);
  const venue = escapeHtml(params.venue);

  const subject = eventType === 'birthday'
    ? `You're invited to ${params.eventTitle}!`
    : `${params.eventTitle} — You're Invited`;

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #0E0F12;">
      <div style="text-align: center; margin-bottom: 32px;">
        <span style="font-size: 24px; font-weight: 700; letter-spacing: -0.02em;">
          <span style="color: #5B7CFA;">Digital</span><span>Invite</span>
        </span>
      </div>
      <h1 style="font-size: 24px; font-weight: 700; margin-bottom: 8px; text-align: center;">
        ${eventType === 'birthday' ? '&#127874;' : '&#128141;'} ${eventTitle}
      </h1>
      <p style="font-size: 16px; color: #6B7280; text-align: center; margin-bottom: 24px;">
        Dear ${guestName}, you've been invited by ${hostName}.
      </p>
      <div style="background: #F6F7F9; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="margin: 4px 0; font-size: 14px;"><strong>Date:</strong> ${date}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Time:</strong> ${time}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Venue:</strong> ${venue}</p>
      </div>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${inviteUrl}" style="display: inline-block; background: #5B7CFA; color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;">
          View Invitation &amp; RSVP
        </a>
      </div>
      <p style="font-size: 12px; color: #6B7280; text-align: center; margin-top: 32px;">
        This invitation was sent via Digital Invite.
      </p>
    </div>
  `;

  const resend = getResendClient();
  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || 'Digital Invite <invites@example.com>',
    to,
    subject,
    html,
  });

  if (error) {
    return { success: false, error: error.message, messageId: null };
  }

  return { success: true, error: null, messageId: data?.id ?? null };
}
