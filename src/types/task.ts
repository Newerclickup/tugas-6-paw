// ============================================================================
// IMPLEMENTASI TYPESCRIPT: Type Alias & Union Type
// ============================================================================

/**
 * Union type untuk membatasi status tugas hanya pada dua nilai valid.
 */
export type TaskStatus = 'Belum Selesai' | 'Selesai';

/**
 * Union type untuk tingkat prioritas tugas kuliah.
 */
export type TaskPriority = 'Rendah' | 'Sedang' | 'Tinggi';

/**
 * Type alias + Union type untuk filter status pada daftar tugas.
 */
export type StatusFilter = 'Semua' | TaskStatus;

// ============================================================================
// IMPLEMENTASI TYPESCRIPT: Interface & Primitive Types (string, number, boolean)
// ============================================================================

/**
 * Interface utama yang merepresentasikan satu entitas tugas kuliah.
 * Menggunakan primitive types: string, number, dan boolean.
 */
export interface Task {
  id: string; // Primitive type: string
  title: string; // Primitive type: string
  course: string; // Primitive type: string
  deadline: string; // Primitive type: string (format YYYY-MM-DD)
  priority: TaskPriority; // Union type
  status: TaskStatus; // Union type
  isCompleted: boolean; // Primitive type: boolean
  createdAt: number; // Primitive type: number (timestamp ms)
  updatedAt: number; // Primitive type: number (timestamp ms)
}

/**
 * Interface untuk data input dari form tambah/edit tugas.
 */
export interface TaskInput {
  title: string;
  course: string;
  deadline: string;
  priority: TaskPriority;
}

/**
 * Interface untuk hasil ringkasan statistik tugas.
 */
export interface TaskStats {
  total: number; // Primitive type: number
  completed: number; // Primitive type: number
  pending: number; // Primitive type: number
}

/**
 * Interface untuk hasil validasi form.
 */
export interface ValidationResult {
  isValid: boolean; // Primitive type: boolean
  errors: {
    title?: string;
    course?: string;
    deadline?: string;
  };
}
