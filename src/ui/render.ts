import type { Task, TaskStats } from '../types/task';
import {
  formatDeadline,
  getPriorityClass,
  isTaskOverdue,
} from '../utils/taskService';

export interface TaskActionHandlers {
  onToggleStatus: (taskId: string) => void;
  onEdit: (taskId: string) => void;
  onRequestDelete: (taskId: string) => void;
}

/**
 * Memperbarui tampilan angka ringkasan statistik di bagian atas halaman.
 */
export function renderStats(
  stats: TaskStats,
  elements: {
    totalEl: HTMLElement;
    completedEl: HTMLElement;
    pendingEl: HTMLElement;
  }
): void {
  elements.totalEl.textContent = String(stats.total);
  elements.completedEl.textContent = String(stats.completed);
  elements.pendingEl.textContent = String(stats.pending);
}

/**
 * Merender daftar tugas kuliah atau empty state informatif ke dalam container DOM.
 * Menggunakan DOM API standar (createElement & textContent) agar aman dari XSS.
 */
export function renderTaskList(
  container: HTMLElement,
  counterEl: HTMLElement,
  filteredTasks: Task[],
  totalTaskCount: number,
  editingTaskId: string | null,
  handlers: TaskActionHandlers
): void {
  container.innerHTML = '';

  if (totalTaskCount === 0) {
    counterEl.textContent = 'Belum ada tugas tersimpan';
    container.appendChild(
      createEmptyState(
        'Belum ada tugas kuliah',
        'Mulai tambahkan tugas pertamamu lewat form di samping agar jadwal kuliah lebih teratur.'
      )
    );
    return;
  }

  counterEl.textContent = `Menampilkan ${filteredTasks.length} dari ${totalTaskCount} tugas`;

  if (filteredTasks.length === 0) {
    container.appendChild(
      createEmptyState(
        'Tugas tidak ditemukan',
        'Tidak ada tugas yang cocok dengan kata kunci pencarian atau filter status saat ini.'
      )
    );
    return;
  }

  const fragment = document.createDocumentFragment();

  filteredTasks.forEach((task: Task) => {
    const card = createTaskCard(task, editingTaskId === task.id, handlers);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

/**
 * Membuat elemen empty state.
 */
function createEmptyState(title: string, description: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'empty-state';

  const icon = document.createElement('div');
  icon.className = 'empty-state-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '📋';

  const heading = document.createElement('h3');
  heading.className = 'empty-state-title';
  heading.textContent = title;

  const desc = document.createElement('p');
  desc.className = 'empty-state-desc';
  desc.textContent = description;

  wrapper.append(icon, heading, desc);
  return wrapper;
}

/**
 * Membuat satu kartu tugas kuliah lengkap dengan badge dan tombol aksi.
 */
function createTaskCard(
  task: Task,
  isEditing: boolean,
  handlers: TaskActionHandlers
): HTMLElement {
  const article = document.createElement('article');
  article.className = 'task-card';
  article.dataset.taskId = task.id;

  if (task.status === 'Selesai') {
    article.classList.add('task-card-completed');
  }
  if (isEditing) {
    article.classList.add('task-card-editing');
  }

  // Baris atas: Judul + Badges
  const topRow = document.createElement('div');
  topRow.className = 'task-card-top';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'task-title-group';

  const titleEl = document.createElement('h3');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;

  const courseEl = document.createElement('p');
  courseEl.className = 'task-course';
  courseEl.textContent = task.course;

  titleGroup.append(titleEl, courseEl);

  const badgeGroup = document.createElement('div');
  badgeGroup.className = 'badge-group';

  const priorityBadge = document.createElement('span');
  priorityBadge.className = `badge ${getPriorityClass(task.priority)}`;
  priorityBadge.textContent = `Prioritas: ${task.priority}`;

  const statusBadge = document.createElement('span');
  statusBadge.className =
    task.status === 'Selesai'
      ? 'badge badge-status-done'
      : 'badge badge-status-pending';
  statusBadge.textContent = task.status;

  badgeGroup.append(priorityBadge, statusBadge);
  topRow.append(titleGroup, badgeGroup);

  // Baris bawah: Metadata Deadline + Tombol Aksi
  const bottomRow = document.createElement('div');
  bottomRow.className = 'task-card-bottom';

  const deadlineEl = document.createElement('div');
  deadlineEl.className = 'task-deadline';
  const overdue: boolean = isTaskOverdue(task);
  if (overdue) {
    deadlineEl.classList.add('task-deadline-overdue');
  }
  deadlineEl.textContent = overdue
    ? `Deadline: ${formatDeadline(task.deadline)} (Terlewat)`
    : `Deadline: ${formatDeadline(task.deadline)}`;

  const actionGroup = document.createElement('div');
  actionGroup.className = 'task-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className =
    task.status === 'Selesai'
      ? 'btn btn-sm btn-outline-warning'
      : 'btn btn-sm btn-outline-success';
  toggleBtn.textContent =
    task.status === 'Selesai' ? 'Tandai Belum Selesai' : 'Tandai Selesai';
  toggleBtn.addEventListener('click', () => handlers.onToggleStatus(task.id));

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-sm btn-outline-primary';
  editBtn.textContent = isEditing ? 'Sedang Diedit' : 'Edit';
  editBtn.addEventListener('click', () => handlers.onEdit(task.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-sm btn-outline-danger';
  deleteBtn.textContent = 'Hapus';
  deleteBtn.addEventListener('click', () => handlers.onRequestDelete(task.id));

  actionGroup.append(toggleBtn, editBtn, deleteBtn);
  bottomRow.append(deadlineEl, actionGroup);

  article.append(topRow, bottomRow);
  return article;
}
