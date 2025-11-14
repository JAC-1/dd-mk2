import { createClient } from '@/lib/supabase/server';
import type { User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';

export async function requireUserSession(allowedRoles?: string[]) {
  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.getUser();

  if (error || !authData?.user) {
    redirect('/auth/login');
  }

  const user = authData.user;
  const role = user.user_metadata?.role as string | undefined;

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    (!role || !allowedRoles.includes(role))
  ) {
    redirect('/auth/login');
  }

  return user as User;
}
