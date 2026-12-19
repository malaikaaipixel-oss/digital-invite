import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { decryptToken } from '@/lib/tokens';

export async function GET(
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

  const { data: guest, error } = await supabase
    .schema('digital_invite')
    .from('guests')
    .select('token_encrypted')
    .eq('id', guestId)
    .eq('event_id', eventId)
    .single();

  if (error || !guest) {
    return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
  }

  try {
    const rawToken = decryptToken(guest.token_encrypted);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return NextResponse.json({ inviteUrl: `${appUrl}/invite/${rawToken}` });
  } catch {
    return NextResponse.json({ error: 'Failed to retrieve invite link' }, { status: 500 });
  }
}
