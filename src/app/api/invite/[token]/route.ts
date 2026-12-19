import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { hashToken } from '@/lib/tokens';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length !== 64) {
    return NextResponse.json({ error: 'Invalid invitation link' }, { status: 400 });
  }

  const tokenHash = hashToken(token);
  const supabase = await createServiceClient();

  const { data: guest, error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .select('id, name, event_id, rsvp_status, first_opened_at')
    .eq('token_hash', tokenHash)
    .single();

  if (error || !guest) {
    return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
  }

  // Record open
  const userAgent = request.headers.get('user-agent') || null;
  await supabase
    .schema('digital_invite')
    .from('invitation_opens')
    .insert({ guest_id: guest.id, user_agent: userAgent });

  // Count total opens
  const { count } = await supabase
    .schema('digital_invite')
    .from('invitation_opens')
    .select('id', { count: 'exact' })
    .eq('guest_id', guest.id);

  // Update open tracking
  await supabase
    .schema('digital_invite')
    .from('guests')
    .update({ open_count: count ?? 1 })
    .eq('id', guest.id);

  // Set first_opened_at only if null
  if (!guest.first_opened_at) {
    await supabase
      .schema('digital_invite')
      .from('guests')
      .update({ first_opened_at: new Date().toISOString() })
      .eq('id', guest.id)
      .is('first_opened_at', null);
  }

  // Fetch event details (only necessary info for public)
  const { data: event } = await supabase
    .schema('digital_invite')
    .from('events')
    .select('id, event_type, title, message, date, time, venue, template_id, card_palette, host_id')
    .eq('id', guest.event_id)
    .single();

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  // Fetch sub-events for weddings
  let subEvents: { id: string; title: string; date: string; time: string; venue: string }[] = [];
  if (event.event_type === 'wedding') {
    const { data } = await supabase
      .schema('digital_invite')
      .from('sub_events')
      .select('id, title, date, time, venue')
      .eq('event_id', event.id)
      .order('sort_order');
    subEvents = data || [];
  }

  // Fetch sub-event RSVPs for this guest
  let subEventRsvps: { sub_event_id: string; status: string }[] = [];
  if (subEvents.length > 0) {
    const { data } = await supabase
      .schema('digital_invite')
      .from('sub_event_rsvps')
      .select('sub_event_id, status')
      .eq('guest_id', guest.id);
    subEventRsvps = data || [];
  }

  // Get host name
  let hostName = 'Your Host';
  const { data: profile } = await supabase
    .schema('digital_invite')
    .from('host_profiles')
    .select('full_name')
    .eq('id', event.host_id)
    .single();
  if (profile) hostName = profile.full_name;

  return NextResponse.json({
    guest: { id: guest.id, name: guest.name, rsvp_status: guest.rsvp_status },
    event: {
      id: event.id,
      event_type: event.event_type,
      title: event.title,
      message: event.message,
      date: event.date,
      time: event.time,
      venue: event.venue,
      template_id: event.template_id,
      card_palette: event.card_palette,
      hostName,
    },
    subEvents,
    subEventRsvps,
  });
}
