const API = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const username = localStorage.getItem('username');

// Guard: redirect to login if not authenticated
if (!token) window.location.href = '/';

let allTasks = [];
let currentFilter = 'all';

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebarUsername').textContent = username || 'User';
  document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  // Show mobile header on small screens
  if (window.innerWidth <= 768) {
    document.querySelector('.mobile-header').style.display = 'flex';
  }
  loadTasks();
});

// ===== API HELPER =====
async function apiFetch(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  if (res.status === 401) { logout(); return null; }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ===== LOAD TASKS =====
async function loadTasks() {
  try {
    allTasks = await apiFetch('/tasks');
    if (!allTasks) return;
    updateStats();
    renderTasks();
  } catch (err) {
    showDashAlert(err.message, 'error');
  }
}

// ===== STATS =====
function updateStats() {
  document.getElementById('statTotal').textContent = allTasks.length;
  document.getElementById('statPending').textContent = allTasks.filter(t => t.status === 'pending').length;
  document.getElementById('statProgress').textContent = allTasks.filter(t => t.status === 'in_progress').length;
  document.getElementById('statDone').textContent = allTasks.filter(t => t.status === 'completed').length;
}

// ===== RENDER TASKS =====
function renderTasks() {
  const list = document.getElementById('taskList');
  const filtered = currentFilter === 'all' ? allTasks : allTasks.filter(t => t.status === currentFilter);

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">✅</div><p>No tasks here. Create one!</p></div>`;
    return;
  }

  list.innerHTML = filtered.map(task => `
    <div class="task-item priority-${task.priority}" id="task-${task.id}">
      <div class="task-content">
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        <div class="task-meta">
          <span class="badge badge-${task.status}">${formatStatus(task.status)}</span>
          <span class="badge badge-${task.priority}">${capitalize(task.priority)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn btn-sm" style="background:#f0eeff;color:#6c63ff;" onclick="openEditModal(${task.id})">✏️</button>
        <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">🗑️</button>
      </div>
    </div>
  `).join('');
}

// ===== FILTER =====
function filterTasks(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

// ===== MODAL =====
function openModal() {
  document.getElementById('editTaskId').value = '';
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDesc').value = '';
  document.getElementById('taskPriority').value = 'medium';
  document.getElementById('taskStatus').value = 'pending';
  document.getElementById('taskStatus').style.display = 'none'; // hide status on create
  document.getElementById('modalTitle').textContent = 'New Task';
  document.getElementById('modalBtnText').textContent = 'Create Task';
  hideModalAlert();
  document.getElementById('taskModal').classList.add('show');
  document.getElementById('taskTitle').focus();
}

function openEditModal(taskId) {
  const task = allTasks.find(t => t.id === taskId);
  if (!task) return;
  document.getElementById('editTaskId').value = task.id;
  document.getElementById('taskTitle').value = task.title;
  document.getElementById('taskDesc').value = task.description || '';
  document.getElementById('taskPriority').value = task.priority;
  document.getElementById('taskStatus').value = task.status;
  document.getElementById('taskStatus').style.display = 'block';
  document.getElementById('modalTitle').textContent = 'Edit Task';
  document.getElementById('modalBtnText').textContent = 'Save Changes';
  hideModalAlert();
  document.getElementById('taskModal').classList.add('show');
}

function closeModal() {
  document.getElementById('taskModal').classList.remove('show');
}

// Close modal on overlay click
document.getElementById('taskModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('taskModal')) closeModal();
});

// ===== CREATE / UPDATE TASK =====
async function handleTaskSubmit(e) {
  e.preventDefault();
  const taskId = document.getElementById('editTaskId').value;
  const isEdit = !!taskId;

  const payload = {
    title: document.getElementById('taskTitle').value.trim(),
    description: document.getElementById('taskDesc').value.trim(),
    priority: document.getElementById('taskPriority').value,
    ...(isEdit && { status: document.getElementById('taskStatus').value })
  };

  setModalLoading(true, isEdit ? 'Saving...' : 'Creating...');
  hideModalAlert();

  try {
    let task;
    if (isEdit) {
      task = await apiFetch(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(payload) });
      allTasks = allTasks.map(t => t.id === parseInt(taskId) ? task : t);
    } else {
      task = await apiFetch('/tasks', { method: 'POST', body: JSON.stringify(payload) });
      allTasks.unshift(task);
    }
    updateStats();
    renderTasks();
    closeModal();
  } catch (err) {
    showModalAlert(err.message);
  } finally {
    setModalLoading(false, isEdit ? 'Save Changes' : 'Create Task');
  }
}

// ===== DELETE TASK =====
async function deleteTask(taskId) {
  if (!confirm('Delete this task?')) return;
  try {
    await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
    allTasks = allTasks.filter(t => t.id !== taskId);
    updateStats();
    renderTasks();
  } catch (err) {
    showDashAlert(err.message, 'error');
  }
}

// ===== LOGOUT =====
async function logout() {
  await fetch(`${API}/logout`, { method: 'POST' }).catch(() => {});
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  window.location.href = '/';
}

// ===== HELPERS =====
function showDashAlert(msg, type = 'error') {
  const el = document.getElementById('dashAlert');
  el.textContent = msg;
  el.className = `alert alert-${type} show`;
  setTimeout(() => el.className = 'alert', 4000);
}

function showModalAlert(msg) {
  const el = document.getElementById('modalAlert');
  el.textContent = msg;
  el.className = 'alert alert-error show';
}

function hideModalAlert() {
  document.getElementById('modalAlert').className = 'alert';
}

function setModalLoading(loading, text) {
  document.getElementById('modalSubmitBtn').disabled = loading;
  document.getElementById('modalSpinner').className = `spinner ${loading ? 'show' : ''}`;
  document.getElementById('modalBtnText').textContent = text;
}

function formatStatus(s) {
  return { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' }[s] || s;
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
