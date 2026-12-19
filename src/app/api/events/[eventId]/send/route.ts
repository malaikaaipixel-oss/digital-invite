import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { decryptToken } from '@/lib/tokens';
import { sendInvitationEmail } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: event } = await supabase
    .schema('digital_invite')
    .from('events')
    .select('*')
    .eq('id', eventId)
    .eq('host_id', user.id)
    .single();

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  const { data: hostProfile } = await supabase
    .schema('digital_invite')
    .from('host_profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  let body: { guestIds?: string[] } = {};
  try {
    body = await request.json();
  } catch {
    // Send to all pending guests if no body
  }

  let guestsQuery = supabase
    .schema('digital_invite')
    .from('guests')
    .select('*')
    .eq('event_id', eventId)
    .eq('contact_type', 'email');

  if (body.guestIds?.length) {
    guestsQuery = guestsQuery.in('id', body.guestIds);
  } else {
    guestsQuery = guestsQuery.in('delivery_status', ['pending', 'failed']);
  }

  const { data: guests, error: guestError } = await guestsQuery;
  if (guestError || !guests) {
    return NextResponse.json({ error: 'Failed to fetch guests' }, { status: 500 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const results: { guestId: string; success: boolean; error?: string }[] = [];

  for (const guest of guests) {
    await supabase
      .schema('digital_invite')
      .from('guests')
      .update({ delivery_status: 'sending' })
      .eq('id', guest.id);

    try {
      const rawToken = decryptToken(guest.token_encrypted);
      const inviteUrl = `${appUrl}/invite/${rawToken}`;

      const emailResult = await sendInvitationEmail({
        to: guest.contact,
        guestName: guest.name,
        eventTitle: event.title,
        eventType: event.event_type,
        date: event.date,
        time: event.time,
        venue: event.venue,
        inviteUrl,
        hostName: hostProfile?.full_name || 'Your Host',
      });

      await supabase
        .schema('digital_invite')
        .from('delivery_attempts')
        .insert({
          guest_id: guest.id,
          status: emailResult.success ? 'accepted' : 'failed',
          provider_message_id: emailResult.messageId,
          error_message: emailResult.error,
        });

      await supabase
        .schema('digital_invite')
        .from('guests')
        .update({
          delivery_status: emailResult.success ? 'sent' : 'failed',
          delivered_at: emailResult.success ? new Date().toISOString() : null,
          delivery_error: emailResult.error,
        })
        .eq('id', guest.id);

      results.push({ guestId: guest.id, success: emailResult.success, error: emailResult.error ?? undefined });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      await supabase
        .schema('digital_invite')
        .from('guests')
        .update({ delivery_status: 'failed', delivery_error: message })
        .eq('id', guest.id);

      await supabase
        .schema('digital_invite')
        .from('delivery_attempts')
        .insert({ guest_id: guest.id, status: 'failed', error_message: message });

      results.push({ guestId: guest.id, success: false, error: message });
    }
  }

  return NextResponse.json({ results });
}
