import { supabase } from '../supabase.js';

export function mountServices(root){
  root.innerHTML = `
    <section class="card">
      <h3>🧰 Servicios</h3>
      <form id="sForm" class="grid" style="grid-template-columns: repeat(auto-fit, minmax(200px,1fr));">
        <label>Nombre<input id="s_name" required></label>
        <label>Precio (Gs.)<input id="s_price" type="number" step="1" min="0"></label>
        <label>Duración (min)<input id="s_duration" type="number" step="5" min="0"></label>
        <label>Activo
          <select id="s_active">
            <option value="true" selected>Sí</option>
            <option value="false">No</option>
          </select>
        </label>
        <div class="row">
          <button class="btn" type="submit">Agregar</button>
          <span id="s_msg" class="msg"></span>
        </div>
      </form>
    </section>
    <section class="card" style="margin-top:12px">
      <h4>Lista</h4>
      <div style="overflow:auto; margin-top:8px">
        <table>
          <thead><tr><th>Servicio</th><th>Precio</th><th>Duración</th><th>Activo</th><th></th></tr></thead>
          <tbody id="s_tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const form = document.getElementById('sForm');
  const msg = document.getElementById('s_msg');
  const tbody = document.getElementById('s_tbody');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = 'Guardando…';
    const owner = (await supabase.auth.getUser()).data.user.id;
    const payload = {
      owner,
      name: document.getElementById('s_name').value.trim(),
      price: +(document.getElementById('s_price').value || 0),
      duration: +(document.getElementById('s_duration').value || 0),
      active: document.getElementById('s_active').value === 'true'
    };
    const { error } = await supabase.from('services').insert(payload);
    if (error){ msg.textContent = error.message; return; }
    msg.textContent = 'OK'; form.reset(); await load();
  });

  load();

  async function load(){
    const { data, error } = await supabase.from('services').select('*').order('created_at', { ascending:false });
    if (error){ tbody.innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`; return; }
    tbody.innerHTML = (data||[]).map(row => `
      <tr>
        <td>${escapeHtml(row.name)}</td>
        <td>${formatGs(row.price)}</td>
        <td>${row.duration ?? 0} min</td>
        <td>${row.active ? 'Sí' : 'No'}</td>
        <td style="text-align:right">
          <button class="btn ghost" data-del="${row.id}">Eliminar</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del');
        await supabase.from('services').delete().eq('id', id);
        await load();
      });
    });
  }
}

function formatGs(n){
  return new Intl.NumberFormat('es-PY', { style:'currency', currency:'PYG', maximumFractionDigits:0 }).format(n||0);
}
function escapeHtml(str){
  return (str || '').replace(/[&<>"']/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[s]));
}
