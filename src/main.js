import { supabase } from './supabase.js';
import { ensureAuth } from './auth.js';
import { showAppShell } from './ui.js';
import { renderDashboard } from './modules/dashboard.js';
import { mountClients } from './modules/clients.js';
import { mountServices } from './modules/services.js';
import { mountAppointments } from './modules/appointments.js';
import { mountFiles } from './modules/files.js';

const routeTitle = document.getElementById('routeTitle');
const routeContainer = document.getElementById('routeContainer');

document.getElementById('toggleSidebar')?.addEventListener('click', () => {
  document.getElementById('sidebar')?.classList.toggle('hidden');
});

window.addEventListener('hashchange', route);
window.addEventListener('load', async () => {
  await ensureAuth();
  route();
});

async function route(){
  const { data } = await supabase.auth.getSession();
  if (!data.session) return; // auth.js maneja la vista

  showAppShell();
  const hash = location.hash || '#/dashboard';
  const [_, path] = hash.split('#/');
  routeTitle.textContent = titleFor(path);

  switch (path){
    case 'clients':   mountClients(routeContainer); break;
    case 'services':  mountServices(routeContainer); break;
    case 'appointments': mountAppointments(routeContainer); break;
    case 'files':     mountFiles(routeContainer); break;
    default:          renderDashboard(routeContainer); break;
  }
}

function titleFor(path){
  const map = { dashboard:'Panel', clients:'Clientes', services:'Servicios', appointments:'Citas', files:'Archivos' };
  return map[path] || 'Panel';
}
