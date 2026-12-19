import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { hashToken } from '@/lib/tokens';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length !== 64) {
    return NextResponse.json({ error: 'Invalid invitation link' }, { status: 400 });
  }

  const tokenHash = hashToken(token);
  const supabase = await createServiceClient();

  const { data: guest, error: guestError } = await supabase
    .schema('digital_invite')
    .from('guests')
    .select('id, event_id')
    .eq('token_hash', tokenHash)
    .single();

  if (guestError || !guest) {
    return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
  }

  let body: { status?: string; subEventRsvps?: { subEventId: string; status: string }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { status, subEventRsvps } = body;

  if (status && (status === 'yes' || status === 'no')) {
    const { error } = await supabase
      .schema('digital_invite')
      .from('guests')
      .update({ rsvp_status: status, rsvp_updated_at: new Date().toISOString() })
      .eq('id', guest.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (subEventRsvps && Array.isArray(subEventRsvps)) {
    for (const rsvp of subEventRsvps) {
      if (rsvp.status !== 'yes' && rsvp.status !== 'no') continue;

      // Verify this sub-event belongs to the guest's event
      const { data: subEvent } = await supabase
        .schema('digital_invite')
        .from('sub_events')
        .select('id')
        .eq('id', rsvp.subEventId)
        .eq('event_id', guest.event_id)
        .single();

      if (!subEvent) continue;

      await supabase
        .schema('digital_invite')
        .from('sub_event_rsvps')
        .upsert(
          { guest_id: guest.id, sub_event_id: rsvp.subEventId, status: rsvp.status },
          { onConflict: 'guest_id,sub_event_id' }
        );
    }
  }

  return NextResponse.json({ success: true });
}
