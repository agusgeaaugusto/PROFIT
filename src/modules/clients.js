import { supabase } from '../supabase.js';

export function mountClients(root){
  root.innerHTML = `
    <section class="card">
      <h3>👥 Clientes</h3>
      <form id="clientForm" class="grid" style="grid-template-columns: repeat(auto-fit, minmax(220px,1fr));">
        <label>Nombre<input id="c_name" required></label>
        <label>Email<input id="c_email" type="email"></label>
        <label>Teléfono<input id="c_phone"></label>
        <label>Notas<textarea id="c_notes" rows="2"></textarea></label>
        <div class="row">
          <button class="btn" type="submit">Agregar</button>
          <span id="c_msg" class="msg"></span>
        </div>
      </form>
    </section>
    <section class="card" style="margin-top:12px">
      <div class="row" style="justify-content:space-between; align-items:center">
        <h4>Lista</h4>
        <input id="c_search" placeholder="Buscar por nombre/email…">
      </div>
      <div style="overflow:auto; margin-top:8px">
        <table>
          <thead><tr><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Notas</th><th></th></tr></thead>
          <tbody id="c_tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const form = document.getElementById('clientForm');
  const msg = document.getElementById('c_msg');
  const tbody = document.getElementById('c_tbody');
  const search = document.getElementById('c_search');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = 'Guardando…';
    const owner = (await supabase.auth.getUser()).data.user.id;
    const payload = {
      owner,
      name: document.getElementById('c_name').value.trim(),
      email: document.getElementById('c_email').value.trim() || null,
      phone: document.getElementById('c_phone').value.trim() || null,
      notes: document.getElementById('c_notes').value.trim() || null
    };
    const { error } = await supabase.from('clients').insert(payload);
    if (error){ msg.textContent = error.message; return; }
    msg.textContent = 'OK';
    form.reset();
    await load();
  });

  search.addEventListener('input', load);
  load();

  async function load(){
    const q = search.value.trim();
    let query = supabase.from('clients').select('*').order('created_at', { ascending:false });
    if (q) {
      query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%`);
    }
    const { data, error } = await query;
    if (error){ tbody.innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`; return; }
    tbody.innerHTML = (data||[]).map(row => `
      <tr>
        <td>${escapeHtml(row.name)}</td>
        <td>${row.email ?? ''}</td>
        <td>${row.phone ?? ''}</td>
        <td>${escapeHtml(row.notes ?? '')}</td>
        <td style="text-align:right">
          <button class="btn ghost" data-del="${row.id}">Eliminar</button>
        </td>
      </tr>
    `).join('');

    // Bind delete
    tbody.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del');
        await supabase.from('clients').delete().eq('id', id);
        await load();
      });
    });
  }
}

function escapeHtml(str){
  return (str || '').replace(/[&<>"']/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[s]));
}
