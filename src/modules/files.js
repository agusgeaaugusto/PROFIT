// Placeholder para subir archivos a Storage (requiere crear bucket 'documents')
import { supabase } from '../supabase.js';

export function mountFiles(root){
  root.innerHTML = `
    <section class="card">
      <h3>📁 Archivos</h3>
      <p class="muted">Sube archivos al bucket <code>documents</code> (crearlo en Supabase Storage).</p>
      <input id="f_input" type="file" multiple>
      <button class="btn" id="f_upload">Subir</button>
      <p id="f_msg" class="msg"></p>
    </section>
    <section class="card" style="margin-top:12px">
      <h4>Listado</h4>
      <ul id="f_list"></ul>
    </section>
  `;
  const msg = document.getElementById('f_msg');
  document.getElementById('f_upload').addEventListener('click', async () => {
    const files = document.getElementById('f_input').files;
    if (!files.length){ msg.textContent = 'Selecciona archivos.'; return; }
    const user = (await supabase.auth.getUser()).data.user;
    for (const file of files){
      const path = `${user.id}/${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage.from('documents').upload(path, file, { upsert:false });
      if (error){ msg.textContent = error.message; return; }
    }
    msg.textContent = 'Listo.';
    await listFiles();
  });

  listFiles();

  async function listFiles(){
    const user = (await supabase.auth.getUser()).data.user;
    const { data, error } = await supabase.storage.from('documents').list(user.id, { limit:100 });
    if (error){ document.getElementById('f_list').innerHTML = `<li>${error.message}</li>`; return; }
    document.getElementById('f_list').innerHTML = (data||[]).map(f => `<li>${f.name}</li>`).join('');
  }
}
