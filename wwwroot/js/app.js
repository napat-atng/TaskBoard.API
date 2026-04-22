const API = '/api/tasks';

// ── State ──────────────────────────────────────────────────────────────────
let tasks = [];
let editingId = null;

// ── DOM refs ───────────────────────────────────────────────────────────────
const loading     = document.getElementById('loading');
const todoCol     = document.getElementById('col-todo');
const inProgCol   = document.getElementById('col-inprogress');
const doneCol     = document.getElementById('col-done');
const modalBackdrop = document.getElementById('modal-backdrop');
const taskForm    = document.getElementById('task-form');
const modalTitle  = document.getElementById('modal-title');
const toast       = document.getElementById('toast');

// ── API helpers ────────────────────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

async function loadTasks() {
  tasks = await apiFetch(API);
  renderBoard();
  hideLoading();
}

async function createTask(payload) {
  const task = await apiFetch(API, { method: 'POST', body: JSON.stringify(payload) });
  tasks.push(task);
  renderBoard();
  showToast('✅ Task created!', 'success');
}

async function updateTask(id, payload) {
  const updated = await apiFetch(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  tasks = tasks.map(t => t.id === id ? updated : t);
  renderBoard();
  showToast('✏️ Task updated!', 'success');
}

async function deleteTask(id) {
  await apiFetch(`${API}/${id}`, { method: 'DELETE' });
  tasks = tasks.filter(t => t.id !== id);
  renderBoard();
  showToast('🗑️ Task deleted.', 'success');
}

async function moveTask(id, status) {
  const updated = await apiFetch(`${API}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  });
  tasks = tasks.map(t => t.id === id ? updated : t);
  renderBoard();
}

// ── Render ─────────────────────────────────────────────────────────────────
const STATUS = { 0: 'Todo', 1: 'InProgress', 2: 'Done' };

function renderBoard() {
  const todo     = tasks.filter(t => t.status === 0);
  const inProg   = tasks.filter(t => t.status === 1);
  const done     = tasks.filter(t => t.status === 2);

  document.getElementById('count-todo').textContent = todo.length;
  document.getElementById('count-inprog').textContent = inProg.length;
  document.getElementById('count-done').textContent = done.length;
  document.getElementById('stat-total').textContent = tasks.length;
  document.getElementById('stat-done').textContent = done.length;

  renderColumn(todoCol, todo, 0);
  renderColumn(inProgCol, inProg, 1);
  renderColumn(doneCol, done, 2);
}

function renderColumn(container, items, status) {
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">No tasks here yet.</div>`;
    return;
  }
  container.innerHTML = items.map(t => taskCardHTML(t, status)).join('');
}

function taskCardHTML(task, status) {
  const initials = task.assignedTo
    ? task.assignedTo.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const assigneeHTML = task.assignedTo
    ? `<div class="avatar">${initials}</div><span>${task.assignedTo}</span>`
    : `<span style="color:var(--muted);font-size:0.78rem">Unassigned</span>`;

  // Next status button
  let moveBtn = '';
  if (status === 0) moveBtn = `<button class="status-btn" style="color:var(--inprog);border-color:var(--inprog)" onclick="moveTask(${task.id},1)">▶ Start</button>`;
  if (status === 1) moveBtn = `<button class="status-btn" style="color:var(--done);border-color:var(--done)" onclick="moveTask(${task.id},2)">✓ Done</button>`;

  return `
    <div class="task-card">
      <div class="task-title">${escHtml(task.title)}</div>
      ${task.description ? `<div class="task-desc">${escHtml(task.description)}</div>` : ''}
      <div class="task-footer">
        <div class="assignee">${assigneeHTML}</div>
        <div class="task-actions">
          ${moveBtn}
          <button class="icon-btn" title="Edit" onclick="openEditModal(${task.id})">✏️</button>
          <button class="icon-btn delete" title="Delete" onclick="confirmDelete(${task.id})">🗑️</button>
        </div>
      </div>
    </div>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Modal ──────────────────────────────────────────────────────────────────
function openCreateModal() {
  editingId = null;
  taskForm.reset();
  modalTitle.textContent = 'Create New Task';
  document.getElementById('field-status').style.display = 'none';
  modalBackdrop.classList.add('open');
}

function openEditModal(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  editingId = id;
  modalTitle.textContent = 'Edit Task';
  document.getElementById('input-title').value = task.title;
  document.getElementById('input-desc').value = task.description;
  document.getElementById('input-assignee').value = task.assignedTo;
  document.getElementById('input-status').value = task.status;
  document.getElementById('field-status').style.display = 'block';
  modalBackdrop.classList.add('open');
}

function closeModal() {
  modalBackdrop.classList.remove('open');
}

async function handleSubmit(e) {
  e.preventDefault();
  const payload = {
    title:      document.getElementById('input-title').value.trim(),
    description: document.getElementById('input-desc').value.trim(),
    assignedTo: document.getElementById('input-assignee').value.trim(),
  };
  if (!payload.title) { showToast('Title is required.', 'error'); return; }

  try {
    if (editingId) {
      payload.status = parseInt(document.getElementById('input-status').value);
      await updateTask(editingId, payload);
    } else {
      await createTask(payload);
    }
    closeModal();
  } catch (err) {
    showToast('❌ ' + err.message, 'error');
  }
}

function confirmDelete(id) {
  if (confirm('Delete this task?')) deleteTask(id).catch(err => showToast('❌ ' + err.message, 'error'));
}

// ── Toast ──────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'success') {
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── Loading ────────────────────────────────────────────────────────────────
function hideLoading() {
  loading.classList.add('hidden');
  setTimeout(() => loading.style.display = 'none', 300);
}

// ── Event bindings ─────────────────────────────────────────────────────────
document.getElementById('btn-new').addEventListener('click', openCreateModal);
document.getElementById('btn-cancel').addEventListener('click', closeModal);
taskForm.addEventListener('submit', handleSubmit);
modalBackdrop.addEventListener('click', e => { if (e.target === modalBackdrop) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── Init ───────────────────────────────────────────────────────────────────
loadTasks().catch(err => {
  console.error(err);
  hideLoading();
  showToast('Failed to load tasks. Is the API running?', 'error');
});
