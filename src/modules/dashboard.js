import { supabase } from '../supabase.js';

export async function renderDashboard(root){
  root.innerHTML = `
    <section class="grid" style="grid-template-columns: repeat(auto-fit, minmax(240px,1fr)); gap:12px;">
      <div class="card">
        <h3>👥 Clientes</h3>
        <p class="muted">Total de clientes creados</p>
        <strong id="kpiClients">—</strong>
      </div>
      <div class="card">
        <h3>🧰 Servicios</h3>
        <p class="muted">Servicios activos</p>
        <strong id="kpiServices">—</strong>
      </div>
      <div class="card">
        <h3>🗓️ Citas hoy</h3>
        <p class="muted">Agendadas para hoy</p>
        <strong id="kpiToday">—</strong>
      </div>
    </section>
  `;
  const owner = (await supabase.auth.getUser()).data.user.id;
  const { count: c1 } = await supabase.from('clients').select('*', { count:'exact', head:true }).eq('owner', owner);
  const { count: c2 } = await supabase.from('services').select('*', { count:'exact', head:true }).eq('owner', owner).eq('active', true);
  const today = new Date().toISOString().slice(0,10);
  const { count: c3 } = await supabase.from('appointments').select('*', { count:'exact', head:true })
    .eq('owner', owner).gte('date', `${today}T00:00:00Z`).lte('date', `${today}T23:59:59Z`);

  document.getElementById('kpiClients').textContent = c1 ?? 0;
  document.getElementById('kpiServices').textContent = c2 ?? 0;
  document.getElementById('kpiToday').textContent   = c3 ?? 0;
}
