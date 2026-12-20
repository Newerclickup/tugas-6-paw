import type {
  StatusFilter,
  Task,
  TaskInput,
  TaskPriority,
  TaskStats,
  ValidationResult,
} from '../types/task';

/**
 * Validasi input form agar judul tugas, mata kuliah, dan deadline tidak kosong.
 */
export function validateTaskInput(input: TaskInput): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  if (input.title.trim().length === 0) {
    errors.title = 'Judul tugas wajib diisi.';
  }

  if (input.course.trim().length === 0) {
    errors.course = 'Nama mata kuliah wajib diisi.';
  }

  if (input.deadline.trim().length === 0) {
    errors.deadline = 'Tanggal deadline wajib dipilih.';
  }

  const isValid: boolean = Object.keys(errors).length === 0;
  return { isValid, errors };
}

/**
 * Menghasilkan ID unik sederhana untuk setiap tugas baru.
 */
export function generateTaskId(): string {
  const timestamp: number = Date.now();
  const randomPart: string = Math.random().toString(36).slice(2, 8);
  return `task-${timestamp}-${randomPart}`;
}

/**
 * Membuat objek Task baru dari input form yang valid.
 */
export function createTask(input: TaskInput): Task {
  const now: number = Date.now();
  return {
    id: generateTaskId(),
    title: input.title.trim(),
    course: input.course.trim(),
    deadline: input.deadline,
    priority: input.priority,
    status: 'Belum Selesai',
    isCompleted: false,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * IMPLEMENTASI TYPESCRIPT: Array (Task[])
 * Menyaring daftar tugas berdasarkan kata kunci pencarian (judul / mata kuliah)
 * dan filter status ('Semua' | 'Belum Selesai' | 'Selesai').
 */
export function filterTasks(
  tasks: Task[],
  searchQuery: string,
  statusFilter: StatusFilter
): Task[] {
  const normalizedQuery: string = searchQuery.trim().toLowerCase();

  return tasks.filter((task: Task): boolean => {
    const matchesStatus: boolean =
      statusFilter === 'Semua' || task.status === statusFilter;

    const matchesQuery: boolean =
      normalizedQuery.length === 0 ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.course.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesQuery;
  });
}

/**
 * Menghitung statistik ringkasan (Total, Selesai, Belum Selesai) dari array Task[].
 */
export function calculateStats(tasks: Task[]): TaskStats {
  const total: number = tasks.length;
  const completed: number = tasks.filter(
    (task: Task): boolean => task.status === 'Selesai'
  ).length;
  const pending: number = total - completed;

  return { total, completed, pending };
}

/**
 * Memformat tanggal YYYY-MM-DD menjadi format lokal Indonesia yang mudah dibaca.
 */
export function formatDeadline(deadline: string): string {
  const parts: string[] = deadline.split('-');
  if (parts.length !== 3) {
    return deadline;
  }

  const year: number = Number(parts[0]);
  const month: number = Number(parts[1]) - 1;
  const day: number = Number(parts[2]);
  const dateObj = new Date(year, month, day);

  if (Number.isNaN(dateObj.getTime())) {
    return deadline;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

/**
 * Mengecek apakah deadline tugas sudah lewat (khusus tugas yang belum selesai).
 */
export function isTaskOverdue(task: Task): boolean {
  if (task.isCompleted || task.status === 'Selesai') {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts: string[] = task.deadline.split('-');
  if (parts.length !== 3) {
    return false;
  }

  const deadlineDate = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );
  return deadlineDate.getTime() < today.getTime();
}

/**
 * Mengembalikan class CSS konsisten untuk badge prioritas.
 */
export function getPriorityClass(priority: TaskPriority): string {
  switch (priority) {
    case 'Tinggi':
      return 'badge-priority-high';
    case 'Sedang':
      return 'badge-priority-medium';
    case 'Rendah':
      return 'badge-priority-low';
  }
}
