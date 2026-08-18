// Requires the Supabase CDN script and supabase-config.js to be loaded first.
var _supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

var Auth = {
  signUp: function (email, password, displayName) {
    return _supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: { data: { display_name: displayName } }
    });
  },
  signIn: function (email, password) {
    return _supabaseClient.auth.signInWithPassword({ email: email, password: password });
  },
  signOut: function () {
    return _supabaseClient.auth.signOut();
  },
  requireAuth: function (redirectTo) {
    redirectTo = redirectTo || 'login.html';
    return _supabaseClient.auth.getSession().then(function (result) {
      var session = result.data && result.data.session;
      if (!session) {
        window.location.href = redirectTo;
        return null;
      }
      return session;
    });
  },
  getCurrentSession: function () {
    return _supabaseClient.auth.getSession().then(function (result) {
      return (result.data && result.data.session) || null;
    });
  },
  updatePassword: function (newPassword) {
    return _supabaseClient.auth.updateUser({ password: newPassword });
  },
  getProfile: function (userId) {
    return _supabaseClient
      .from('profiles')
      .select('display_name, preferred_niche')
      .eq('id', userId)
      .single();
  },
  updateNiche: function (userId, nicheKey) {
    return _supabaseClient
      .from('profiles')
      .update({ preferred_niche: nicheKey, updated_at: new Date().toISOString() })
      .eq('id', userId);
  }
};
