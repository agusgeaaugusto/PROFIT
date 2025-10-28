import { supabase } from '../supabase.js';

export function mountAppointments(root){
  root.innerHTML = `
    <section class="card">
      <h3>🗓️ Citas (esqueleto)</h3>
      <p class="muted">Ejemplo mínimo. Relaciona cliente + servicio + fecha.</p>
      <form id="aForm" class="grid" style="grid-template-columns: repeat(auto-fit, minmax(220px,1fr));">
        <label>Cliente
          <select id="a_client" required></select>
        </label>
        <label>Servicio
          <select id="a_service" required></select>
        </label>
        <label>Fecha/Hora
          <input id="a_date" type="datetime-local" required>
        </label>
        <div class="row">
          <button class="btn" type="submit">Agendar</button>
          <span id="a_msg" class="msg"></span>
        </div>
      </form>
    </section>
    <section class="card" style="margin-top:12px">
      <h4>Agenda</h4>
      <div style="overflow:auto; margin-top:8px">
        <table>
          <thead><tr><th>Fecha</th><th>Cliente</th><th>Servicio</th><th>Estado</th><th></th></tr></thead>
          <tbody id="a_tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const form = document.getElementById('aForm');
  const msg = document.getElementById('a_msg');
  const selClient = document.getElementById('a_client');
  const selService = document.getElementById('a_service');
  const tbody = document.getElementById('a_tbody');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = 'Guardando…';
    const owner = (await supabase.auth.getUser()).data.user.id;
    const payload = {
      owner,
      client_id: selClient.value,
      service_id: selService.value,
      date: new Date(document.getElementById('a_date').value).toISOString(),
      status: 'scheduled'
    };
    const { error } = await supabase.from('appointments').insert(payload);
    if (error){ msg.textContent = error.message; return; }
    msg.textContent = 'OK'; form.reset(); await load();
  });

  await Promise.all([loadOptions(), load()]);

  async function loadOptions(){
    const [clients, services] = await Promise.all([
      supabase.from('clients').select('id,name').order('name'),
      supabase.from('services').select('id,name').order('name')
    ]);
    selClient.innerHTML = (clients.data||[]).map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
    selService.innerHTML = (services.data||[]).map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
  }

  async function load(){
    const { data, error } = await supabase
      .from('appointments_view')
      .select('*')
      .order('date', { ascending:true });
    if (error){
      tbody.innerHTML = `<tr><td colspan="5">${error.message} (¿Ejecutaste schema.sql?)</td></tr>`;
      return;
    }
    tbody.innerHTML = (data||[]).map(r => `
      <tr>
        <td>${fmt(r.date)}</td>
        <td>${escapeHtml(r.client_name)}</td>
        <td>${escapeHtml(r.service_name)}</td>
        <td>${r.status}</td>
        <td style="text-align:right">
          <button class="btn ghost" data-del="${r.id}">Eliminar</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del');
        await supabase.from('appointments').delete().eq('id', id);
        await load();
      });
    });
  }
}

function fmt(iso){
  try{
    return new Date(iso).toLocaleString('es-PY', { dateStyle:'medium', timeStyle:'short' });
  }catch{ return iso; }
}
function escapeHtml(str){
  return (str || '').replace(/[&<>"']/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[s]));
}
