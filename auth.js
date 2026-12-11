// auth.js
// Logging in and out. We use a "magic link": you type your email,
// Supabase emails you a link, and clicking it logs you in. No passwords!

import { supabase } from './supabase.js';

// Ask Supabase to email a login link.
export async function sendLoginLink(email) {
  const result = await supabase.auth.signInWithOtp({
    email: email,
    options: {
      // Where the link in the email sends you back to: this same page.
      // This address must also be listed in Supabase under
      // Authentication → URL Configuration → Redirect URLs.
      emailRedirectTo: location.origin + location.pathname,
    },
  });
  if (result.error) throw result.error;
}

export function logOut() {
  supabase.auth.signOut();
}

// Runs `callback` every time someone logs in or out (and once when the page loads).
// The callback gets the logged-in user, or null if nobody is logged in.
export function whenLoginChanges(callback) {
  supabase.auth.onAuthStateChange(function (event, session) {
    if (session) {
      callback(session.user);
    } else {
      callback(null);
    }
  });
}
