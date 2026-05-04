const API = document.getElementById('task-list').dataset.apiUrl;

const taskList   = document.getElementById('task-list');
const countBadge = document.getElementById('task-count');

const SVG_TRASH = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
const SVG_PENCIL = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
const SVG_CHECK  = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
const SVG_CLIPBOARD = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4;color:var(--text-muted)"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>`;

function updateCount() {
  const n = taskList.querySelectorAll('.task-item').length;
  countBadge.textContent = n > 0 ? String(n) : '';
}

function clearEmptyState() {
  const empty = taskList.querySelector('.empty-state');
  if (empty) empty.remove();
}

function buildTaskEl(task) {
  const el = document.createElement('div');
  el.className = `task-item${task.completed ? ' completed' : ''}`;
  el.id = `task-${task.id}`;
  el.dataset.id = task.id;
  el.innerHTML = `
    <input type="checkbox" class="task-checkbox"
      ${task.completed ? 'checked' : ''}
      aria-label="Marcar como completada: ${task.title}" />
    <div class="task-content">
      <p class="task-title">${task.title}</p>
      ${task.description ? `<p class="task-desc">${task.description}</p>` : ''}
      <div class="edit-form" hidden>
        <input type="text" class="edit-title-input" value="${task.title}" maxlength="200" />
        <textarea class="edit-desc-input">${task.description ?? ''}</textarea>
        <div class="edit-actions">
          <button class="btn-save">${SVG_CHECK} Guardar</button>
          <button class="btn-cancel-edit">Cancelar</button>
        </div>
      </div>
    </div>
    <div class="item-actions">
      <button class="btn-icon btn-edit" title="Editar tarea">${SVG_PENCIL}</button>
      <button class="btn-icon btn-delete" title="Eliminar tarea">${SVG_TRASH}</button>
    </div>
  `;
  return el;
}

function openEdit(item) {
  const titleEl   = item.querySelector('.task-title');
  const descEl    = item.querySelector('.task-desc');
  const editForm  = item.querySelector('.edit-form');
  const editTitle = item.querySelector('.edit-title-input');
  const editDesc  = item.querySelector('.edit-desc-input');

  editTitle.value = titleEl.textContent;
  editDesc.value  = descEl ? descEl.textContent : '';

  titleEl.style.display = 'none';
  if (descEl) descEl.style.display = 'none';
  editForm.hidden = false;
  item.classList.add('editing');
  editTitle.focus();
}

function closeEdit(item) {
  const titleEl  = item.querySelector('.task-title');
  const descEl   = item.querySelector('.task-desc');
  const editForm = item.querySelector('.edit-form');

  titleEl.style.display = '';
  if (descEl) descEl.style.display = '';
  editForm.hidden = true;
  item.classList.remove('editing');
}

async function saveEdit(item) {
  const id        = item.dataset.id;
  const editTitle = item.querySelector('.edit-title-input');
  const editDesc  = item.querySelector('.edit-desc-input');
  const saveBtn   = item.querySelector('.btn-save');
  const title     = editTitle.value.trim();

  if (!title) { editTitle.focus(); return; }

  saveBtn.disabled = true;

  try {
    const res = await fetch(`${API}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description: editDesc.value.trim() }),
    });

    if (!res.ok) throw new Error();

    const updated = await res.json();
    item.querySelector('.task-title').textContent = updated.title;

    let descEl = item.querySelector('.task-desc');
    if (updated.description) {
      if (!descEl) {
        descEl = document.createElement('p');
        descEl.className = 'task-desc';
        item.querySelector('.task-content').insertBefore(descEl, item.querySelector('.edit-form'));
      }
      descEl.textContent   = updated.description;
      descEl.style.display = '';
    } else if (descEl) {
      descEl.remove();
    }

    saveBtn.disabled = false;
    closeEdit(item);
  } catch {
    saveBtn.disabled = false;
  }
}

document.addEventListener('task:created', (e) => {
  clearEmptyState();
  taskList.insertAdjacentElement('afterbegin', buildTaskEl(e.detail));
  updateCount();
});

taskList.addEventListener('change', async (e) => {
  if (!e.target.classList.contains('task-checkbox')) return;
  const item      = e.target.closest('.task-item');
  const id        = item.dataset.id;
  const completed = e.target.checked;
  item.classList.toggle('completed', completed);
  try {
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed }),
    });
  } catch {
    e.target.checked = !completed;
    item.classList.toggle('completed', !completed);
  }
});

taskList.addEventListener('click', async (e) => {
  const editBtn   = e.target.closest('.btn-edit');
  const deleteBtn = e.target.closest('.btn-delete');
  const saveBtn   = e.target.closest('.btn-save');
  const cancelBtn = e.target.closest('.btn-cancel-edit');

  if (editBtn) {
    const item = editBtn.closest('.task-item');
    item.classList.contains('editing') ? closeEdit(item) : openEdit(item);
    return;
  }

  if (saveBtn)   { await saveEdit(saveBtn.closest('.task-item')); return; }
  if (cancelBtn) { closeEdit(cancelBtn.closest('.task-item'));     return; }

  if (deleteBtn) {
    const item = deleteBtn.closest('.task-item');
    const id   = item.dataset.id;
    item.style.opacity       = '0.35';
    item.style.pointerEvents = 'none';
    try {
      const res = await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      item.remove();
      updateCount();
      if (!taskList.querySelector('.task-item')) {
        taskList.innerHTML = `
          <div class="empty-state">
            ${SVG_CLIPBOARD}
            <span>Sin tareas. Crea la primera arriba.</span>
          </div>`;
      }
    } catch {
      item.style.opacity       = '1';
      item.style.pointerEvents = '';
    }
  }
});

updateCount();
