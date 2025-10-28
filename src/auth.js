import { supabase } from './supabase.js';
import { showView, showAppShell } from './ui.js';

const authView = document.getElementById('view-auth');
const authForm = document.getElementById('authForm');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const msg = document.getElementById('authMsg');

export async function ensureAuth() {
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    showAppShell();
  } else {
    showView('view-auth');
  }
}

authForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  msg.textContent = 'Ingresando…';
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) { msg.textContent = error.message; return; }
  msg.textContent = 'OK'; showAppShell();
});

signupBtn?.addEventListener('click', async () => {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  msg.textContent = 'Creando cuenta…';
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) { msg.textContent = error.message; return; }
  msg.textContent = 'Cuenta creada. Revisa tu correo si se requiere confirmación.';
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', async () => {
  await supabase.auth.signOut();
  location.hash = '#/login';
  showView('view-auth');
});

// Cambios de auth
supabase.auth.onAuthStateChange((_event, session) => {
  if (session) showAppShell();
});
