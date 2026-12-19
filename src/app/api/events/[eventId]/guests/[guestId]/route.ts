import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { guestSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string; guestId: string }> }
) {
  const { eventId, guestId } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify event ownership
  const { data: event } = await supabase
    .schema('digital_invite')
    .from('events')
    .select('id')
    .eq('id', eventId)
    .eq('host_id', user.id)
    .single();

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = guestSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
  }

  const { data: guest, error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .update({ name: result.data.name, contact: result.data.contact, contact_type: result.data.contact_type })
    .eq('id', guestId)
    .eq('event_id', eventId)
    .select('id, event_id, name, contact, contact_type, delivery_status, delivered_at, delivery_error, first_opened_at, open_count, rsvp_status, rsvp_updated_at, created_at, updated_at')
    .single();

  if (error || !guest) {
    return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
  }

  return NextResponse.json({ guest });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ eventId: string; guestId: string }> }
) {
  const { eventId, guestId } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify event ownership
  const { data: event } = await supabase
    .schema('digital_invite')
    .from('events')
    .select('id')
    .eq('id', eventId)
    .eq('host_id', user.id)
    .single();

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  const { error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .delete()
    .eq('id', guestId)
    .eq('event_id', eventId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
