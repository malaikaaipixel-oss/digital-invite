import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { guestSchema } from '@/lib/validation/schemas';
import { generateToken, hashToken, encryptToken } from '@/lib/tokens';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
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

  const { data: guests, error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .select('id, event_id, name, contact, contact_type, delivery_status, delivered_at, delivery_error, first_opened_at, open_count, rsvp_status, rsvp_updated_at, created_at, updated_at')
    .eq('event_id', eventId)
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ guests });
}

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

  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const tokenEncrypted = encryptToken(rawToken);

  const { data: guest, error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .insert({
      event_id: eventId,
      name: result.data.name,
      contact: result.data.contact,
      contact_type: result.data.contact_type,
      token_hash: tokenHash,
      token_encrypted: tokenEncrypted,
    })
    .select('id, event_id, name, contact, contact_type, delivery_status, delivered_at, delivery_error, first_opened_at, open_count, rsvp_status, rsvp_updated_at, created_at, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const inviteUrl = `${appUrl}/invite/${rawToken}`;

  return NextResponse.json({ guest, inviteUrl }, { status: 201 });
}
