import { supabase } from '@/integrations/supabase/client';
import { profileSchema } from './profile-schema';

// Runs in the browser. Row Level Security on public.profiles is what restricts each user to
// their own row; the id below comes from the signed-in session, never from form input.
async function sessionUserId() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Unauthorized: No authorization header provided');
  return data.session.user.id;
}
export async function getProfile() {
  const { data, error } = await supabase.from('profiles').select('display_name, preferences').eq('id', await sessionUserId()).single();
  if (error) throw new Error('Your profile could not be loaded. Please try again.');
  return profileSchema.parse(data);
}
export async function updateProfile(input: unknown) {
  const data = profileSchema.parse(input);
  const { error } = await supabase.from('profiles').update(data).eq('id', await sessionUserId());
  if (error) throw new Error('Your profile could not be saved. Please try again.');
  return data;
}
