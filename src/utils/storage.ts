// ============================================================================
// IMPLEMENTASI TYPESCRIPT: Generics Sederhana (<T>)
// ============================================================================

/**
 * Mengambil data dari localStorage dengan tipe generik T.
 * Jika key belum ada atau data JSON rusak, mengembalikan defaultValue bertipe T.
 */
export function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const rawData: string | null = window.localStorage.getItem(key);
    if (rawData === null) {
      return defaultValue;
    }
    return JSON.parse(rawData) as T;
  } catch (error) {
    console.error(`Gagal membaca data dari localStorage (${key}):`, error);
    return defaultValue;
  }
}

/**
 * Menyimpan data bertipe generik T ke localStorage dalam format JSON.
 */
export function saveToStorage<T>(key: string, data: T): void {
  try {
    const serialized: string = JSON.stringify(data);
    window.localStorage.setItem(key, serialized);
  } catch (error) {
    console.error(`Gagal menyimpan data ke localStorage (${key}):`, error);
  }
}
