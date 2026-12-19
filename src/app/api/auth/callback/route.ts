import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server';
import { validateRedirectPath } from '@/lib/auth/safe-redirect';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const rawRedirect = searchParams.get('redirect');
  const redirectTo = validateRedirectPath(rawRedirect, origin) || '/dashboard';

  const supabase = await createServerSupabaseClient();

  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
  } else if (tokenHash && type) {
    await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as 'signup' | 'email' });
  }

  // After session is established, ensure host profile exists
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    const service = await createServiceClient();
    await service
      .schema('digital_invite')
      .from('host_profiles')
      .upsert(
        { id: user.id, full_name: fullName, email: user.email! },
        { onConflict: 'id' }
      );
  }

  return NextResponse.redirect(new URL(redirectTo, request.url));
}
