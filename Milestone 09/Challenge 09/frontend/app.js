const API = window.BACKEND_URL || 'http://localhost:3000';
const form = document.querySelector('#log-form');
const logsEl = document.querySelector('#logs');
const loading = document.querySelector('#loading');
const errorEl = document.querySelector('#error');
const message = document.querySelector('#form-message');
const totalTime = document.querySelector('#total-time');
let logs = [];
const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c]));
function render() {
  loading.hidden = true;
  totalTime.textContent = `${logs.reduce((sum, log) => sum + log.minutes, 0)} min`;
  if (!logs.length) { logsEl.innerHTML = '<div class="empty">No sessions yet. Your next focused block belongs here.</div>'; return; }
  logsEl.innerHTML = logs.map(log => `<article class="log"><div><h3>${escapeHTML(log.task)}</h3><p>${new Date(`${log.logged_at.replace(' ', 'T')}Z`).toLocaleString([], { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' })} · ${log.minutes} min</p></div><div class="actions"><span class="tag ${log.energy.toLowerCase()}">${log.energy}</span><button class="icon" data-edit="${log.id}" aria-label="Edit ${escapeHTML(log.task)}">✎</button><button class="icon danger" data-delete="${log.id}" aria-label="Delete ${escapeHTML(log.task)}">×</button></div></article>`).join('');
}
async function load() { try { const res = await fetch(`${API}/api/logs`); if (!res.ok) throw new Error('Could not reach the focus log.'); logs = await res.json(); render(); } catch (e) { loading.hidden = true; errorEl.hidden = false; errorEl.textContent = e.message; } }
form.addEventListener('submit', async (event) => { event.preventDefault(); message.textContent = 'Saving…'; const payload = Object.fromEntries(new FormData(form)); payload.minutes = Number(payload.minutes); try { const res = await fetch(`${API}/api/logs`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) }); const data = await res.json(); if (!res.ok) throw new Error(data.error); logs.unshift(data); form.reset(); render(); message.textContent = 'Session saved.'; setTimeout(() => message.textContent = '', 2200); } catch (e) { message.textContent = e.message; } });
logsEl.addEventListener('click', async (event) => { const id = event.target.dataset.delete || event.target.dataset.edit; if (!id) return; const log = logs.find(item => item.id == id); if (event.target.dataset.edit) { const task = prompt('Task', log.task); const minutes = prompt('Minutes', log.minutes); const energy = prompt('Energy: Low, Steady, or High', log.energy); if (!task || !minutes || !energy) return; const res = await fetch(`${API}/api/logs/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({task, minutes:Number(minutes), energy}) }); if (res.ok) { const updated = await res.json(); logs = logs.map(item => item.id == id ? updated : item); render(); } } else if (confirm(`Delete “${log.task}”?`)) { const res = await fetch(`${API}/api/logs/${id}`, { method:'DELETE' }); if (res.ok) { logs = logs.filter(item => item.id != id); render(); } } });
load();
