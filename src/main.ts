import './style.css';
import type {
  StatusFilter,
  Task,
  TaskInput,
  TaskPriority,
  TaskStats,
  TaskStatus,
} from './types/task';
import { getFromStorage, saveToStorage } from './utils/storage';
import {
  calculateStats,
  createTask,
  filterTasks,
  validateTaskInput,
} from './utils/taskService';
import { renderStats, renderTaskList } from './ui/render';

// ============================================================================
// KONFIGURASI ENVIRONMENT VARIABLES (import.meta.env)
// ============================================================================
const APP_NAME: string =
  import.meta.env.VITE_APP_NAME || 'TaskManager Kuliah';
const APP_VERSION: string = import.meta.env.VITE_APP_VERSION || '1.0.0';
const STORAGE_KEY: string = 'taskmanager_kuliah_tasks_v1';

// ============================================================================
// STATE APLIKASI (Primitive types, Union type, & Array Task[])
// ============================================================================
let tasks: Task[] = getFromStorage<Task[]>(STORAGE_KEY, []); // Array: Task[]
let editingTaskId: string | null = null; // Primitive type: string | null
let pendingDeleteId: string | null = null; // Primitive type: string | null
let searchQuery: string = ''; // Primitive type: string
let statusFilter: StatusFilter = 'Semua'; // Type alias + Union type

// ============================================================================
// REFERENSI ELEMEN DOM
// ============================================================================
function getRequiredElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Elemen DOM dengan id "${id}" tidak ditemukan.`);
  }
  return el as T;
}

const appNameEl = getRequiredElement<HTMLHeadingElement>('app-name');
const appVersionEl = getRequiredElement<HTMLSpanElement>('app-version');
const footerAppInfoEl = getRequiredElement<HTMLSpanElement>('footer-app-info');

const statTotalEl = getRequiredElement<HTMLElement>('stat-total');
const statCompletedEl = getRequiredElement<HTMLElement>('stat-completed');
const statPendingEl = getRequiredElement<HTMLElement>('stat-pending');

const taskForm = getRequiredElement<HTMLFormElement>('task-form');
const formHeadingEl = getRequiredElement<HTMLHeadingElement>('form-heading');
const formSubtitleEl = getRequiredElement<HTMLParagraphElement>('form-subtitle');
const titleInput = getRequiredElement<HTMLInputElement>('task-title');
const courseInput = getRequiredElement<HTMLInputElement>('task-course');
const deadlineInput = getRequiredElement<HTMLInputElement>('task-deadline');
const prioritySelect = getRequiredElement<HTMLSelectElement>('task-priority');
const submitBtn = getRequiredElement<HTMLButtonElement>('submit-btn');
const cancelEditBtn = getRequiredElement<HTMLButtonElement>('cancel-edit-btn');

const errorTitleEl = getRequiredElement<HTMLSpanElement>('error-title');
const errorCourseEl = getRequiredElement<HTMLSpanElement>('error-course');
const errorDeadlineEl = getRequiredElement<HTMLSpanElement>('error-deadline');

const searchInput = getRequiredElement<HTMLInputElement>('search-input');
const statusFilterSelect = getRequiredElement<HTMLSelectElement>('status-filter');
const listCounterEl = getRequiredElement<HTMLParagraphElement>('list-counter');
const taskListContainer = getRequiredElement<HTMLDivElement>('task-list');

const deleteModal = getRequiredElement<HTMLDivElement>('delete-modal');
const modalMessageEl = getRequiredElement<HTMLParagraphElement>('modal-message');
const modalCancelBtn = getRequiredElement<HTMLButtonElement>('modal-cancel-btn');
const modalConfirmBtn = getRequiredElement<HTMLButtonElement>('modal-confirm-btn');

// ============================================================================
// FUNGSI BANTU UI & STATE
// ============================================================================
function applyAppMetadata(): void {
  document.title = `${APP_NAME} v${APP_VERSION}`;
  appNameEl.textContent = APP_NAME;
  appVersionEl.textContent = `v${APP_VERSION}`;
  footerAppInfoEl.textContent = `${APP_NAME} v${APP_VERSION}`;
}

function clearValidationErrors(): void {
  errorTitleEl.textContent = '';
  errorCourseEl.textContent = '';
  errorDeadlineEl.textContent = '';

  titleInput.classList.remove('input-error');
  courseInput.classList.remove('input-error');
  deadlineInput.classList.remove('input-error');
}

function showValidationErrors(errors: {
  title?: string;
  course?: string;
  deadline?: string;
}): void {
  clearValidationErrors();

  if (errors.title) {
    errorTitleEl.textContent = errors.title;
    titleInput.classList.add('input-error');
  }
  if (errors.course) {
    errorCourseEl.textContent = errors.course;
    courseInput.classList.add('input-error');
  }
  if (errors.deadline) {
    errorDeadlineEl.textContent = errors.deadline;
    deadlineInput.classList.add('input-error');
  }
}

function resetFormMode(): void {
  editingTaskId = null;
  taskForm.reset();
  prioritySelect.value = 'Sedang';
  clearValidationErrors();

  formHeadingEl.textContent = 'Tambah Tugas Baru';
  formSubtitleEl.textContent =
    'Isi detail tugas kuliah agar deadline tetap terpantau.';
  submitBtn.textContent = 'Tambah Tugas';
  cancelEditBtn.classList.add('hidden');
}

function persistAndRender(): void {
  saveToStorage<Task[]>(STORAGE_KEY, tasks);
  renderApp();
}

function renderApp(): void {
  const stats: TaskStats = calculateStats(tasks);
  renderStats(stats, {
    totalEl: statTotalEl,
    completedEl: statCompletedEl,
    pendingEl: statPendingEl,
  });

  const filteredTasks: Task[] = filterTasks(tasks, searchQuery, statusFilter);
  renderTaskList(
    taskListContainer,
    listCounterEl,
    filteredTasks,
    tasks.length,
    editingTaskId,
    {
      onToggleStatus: handleToggleStatus,
      onEdit: handleStartEdit,
      onRequestDelete: handleOpenDeleteModal,
    }
  );
}

// ============================================================================
// HANDLER CRUD & INTERAKSI PENGGUNA
// ============================================================================
function handleFormSubmit(event: SubmitEvent): void {
  event.preventDefault();

  const input: TaskInput = {
    title: titleInput.value,
    course: courseInput.value,
    deadline: deadlineInput.value,
    priority: prioritySelect.value as TaskPriority,
  };

  const validation = validateTaskInput(input);
  if (!validation.isValid) {
    showValidationErrors(validation.errors);
    return;
  }

  clearValidationErrors();

  if (editingTaskId !== null) {
    // Mode Edit Tugas
    const targetId: string = editingTaskId;
    tasks = tasks.map((task: Task): Task => {
      if (task.id !== targetId) {
        return task;
      }
      return {
        ...task,
        title: input.title.trim(),
        course: input.course.trim(),
        deadline: input.deadline,
        priority: input.priority,
        updatedAt: Date.now(),
      };
    });
    resetFormMode();
  } else {
    // Mode Tambah Tugas Baru
    const newTask: Task = createTask(input);
    tasks = [newTask, ...tasks];
    taskForm.reset();
    prioritySelect.value = 'Sedang';
  }

  persistAndRender();
}

function handleStartEdit(taskId: string): void {
  const taskToEdit: Task | undefined = tasks.find(
    (task: Task): boolean => task.id === taskId
  );
  if (!taskToEdit) {
    return;
  }

  editingTaskId = taskToEdit.id;
  titleInput.value = taskToEdit.title;
  courseInput.value = taskToEdit.course;
  deadlineInput.value = taskToEdit.deadline;
  prioritySelect.value = taskToEdit.priority;
  clearValidationErrors();

  formHeadingEl.textContent = 'Edit Tugas Kuliah';
  formSubtitleEl.textContent =
    'Perbarui detail tugas, prioritas, atau deadline lalu simpan perubahan.';
  submitBtn.textContent = 'Simpan Perubahan';
  cancelEditBtn.classList.remove('hidden');

  renderApp();
  titleInput.focus();
  titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function handleToggleStatus(taskId: string): void {
  tasks = tasks.map((task: Task): Task => {
    if (task.id !== taskId) {
      return task;
    }
    const nextIsCompleted: boolean = task.status !== 'Selesai';
    const nextStatus: TaskStatus = nextIsCompleted ? 'Selesai' : 'Belum Selesai';
    return {
      ...task,
      status: nextStatus,
      isCompleted: nextIsCompleted,
      updatedAt: Date.now(),
    };
  });

  persistAndRender();
}

function handleOpenDeleteModal(taskId: string): void {
  const targetTask: Task | undefined = tasks.find(
    (task: Task): boolean => task.id === taskId
  );
  if (!targetTask) {
    return;
  }

  pendingDeleteId = taskId;
  modalMessageEl.textContent = `Apakah Anda yakin ingin menghapus tugas "${targetTask.title}" (${targetTask.course})? Tindakan ini tidak dapat dibatalkan.`;
  deleteModal.classList.remove('hidden');
  modalConfirmBtn.focus();
}

function handleCloseDeleteModal(): void {
  pendingDeleteId = null;
  deleteModal.classList.add('hidden');
}

function handleConfirmDelete(): void {
  if (pendingDeleteId === null) {
    return;
  }

  const idToDelete: string = pendingDeleteId;
  tasks = tasks.filter((task: Task): boolean => task.id !== idToDelete);

  // Jika tugas yang dihapus sedang dalam mode edit, reset form
  if (editingTaskId === idToDelete) {
    resetFormMode();
  }

  handleCloseDeleteModal();
  persistAndRender();
}

// ============================================================================
// REGISTRASI EVENT LISTENERS & INISIALISASI
// ============================================================================
function initEventListeners(): void {
  taskForm.addEventListener('submit', handleFormSubmit);
  cancelEditBtn.addEventListener('click', () => {
    resetFormMode();
    renderApp();
  });

  // Hapus pesan error saat pengguna mulai mengetik/memilih ulang
  titleInput.addEventListener('input', () => {
    if (titleInput.value.trim().length > 0) {
      errorTitleEl.textContent = '';
      titleInput.classList.remove('input-error');
    }
  });

  courseInput.addEventListener('input', () => {
    if (courseInput.value.trim().length > 0) {
      errorCourseEl.textContent = '';
      courseInput.classList.remove('input-error');
    }
  });

  deadlineInput.addEventListener('input', () => {
    if (deadlineInput.value.trim().length > 0) {
      errorDeadlineEl.textContent = '';
      deadlineInput.classList.remove('input-error');
    }
  });

  // Pencarian real-time
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderApp();
  });

  // Filter status
  statusFilterSelect.addEventListener('change', () => {
    statusFilter = statusFilterSelect.value as StatusFilter;
    renderApp();
  });

  // Modal konfirmasi hapus
  modalCancelBtn.addEventListener('click', handleCloseDeleteModal);
  modalConfirmBtn.addEventListener('click', handleConfirmDelete);

  deleteModal.addEventListener('click', (event: MouseEvent) => {
    if (event.target === deleteModal) {
      handleCloseDeleteModal();
    }
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !deleteModal.classList.contains('hidden')) {
      handleCloseDeleteModal();
    }
  });
}

function bootstrap(): void {
  applyAppMetadata();
  initEventListeners();
  renderApp();
}

bootstrap();
