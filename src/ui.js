// UI helpers
export function showView(id){
  for (const el of document.querySelectorAll('.view')) el.classList.add('hidden');
  document.getElementById(id)?.classList.remove('hidden');
  document.getElementById('view-app')?.classList.add('hidden');
  document.getElementById('sidebar')?.classList.add('hidden');
}

export function showAppShell(){
  for (const el of document.querySelectorAll('.view')) el.classList.add('hidden');
  document.getElementById('view-app')?.classList.remove('hidden');
  document.getElementById('sidebar')?.classList.remove('hidden');
}
