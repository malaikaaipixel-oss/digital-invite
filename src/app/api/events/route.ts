import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { eventSchema } from '@/lib/validation/schemas';

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: events, error } = await supabase
    .schema('digital_invite')
    .from('events')
    .select('*, sub_events(*), guests(id, event_id, name, contact, contact_type, delivery_status, delivered_at, delivery_error, first_opened_at, open_count, rsvp_status, rsvp_updated_at, created_at, updated_at)')
    .eq('host_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ events });
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = eventSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
  }

  // Ensure host profile exists
  const { data: profile } = await supabase
    .schema('digital_invite')
    .from('host_profiles')
    .select('id')
    .eq('id', user.id)
    .single();

  if (!profile) {
    await supabase
      .schema('digital_invite')
      .from('host_profiles')
      .insert({ id: user.id, full_name: user.user_metadata?.full_name || 'Host', email: user.email! });
  }

  const { data: event, error } = await supabase
    .schema('digital_invite')
    .from('events')
    .insert({ ...result.data, host_id: user.id })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ event }, { status: 201 });
}
