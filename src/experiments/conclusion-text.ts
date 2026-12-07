/**
 * Canlı nəticə mətnləri üçün kiçik saf köməkçilər (React yoxdur, test olunur).
 * Əsas məqsəd: bərabərlik (tie) hallarında "ən çox X" kimi yanlış hökm verməmək.
 */

/** Azərbaycan dilində siyahı: "A", "A və B", "A, B və C". */
export function joinAz(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} və ${items[items.length - 1]}`;
}

export interface Ranking {
  /** Ən böyük dəyərə malik olanların hamısı (bərabərlikdə bir neçə). */
  top: string[];
  /** Ən kiçik dəyərə malik olanların hamısı. */
  low: string[];
  /** Hamısı eynidirsə, "ən çox / ən az" deməyin mənası yoxdur. */
  allEqual: boolean;
  /** Dəyəri 0 olanlar (məs. hələ seçilməyən fəsillər). */
  zero: string[];
}

/**
 * Sayları (və ya nisbətləri) sıralayır. Müqayisə `eps` dəqiqliyi ilə aparılır ki,
 * 0,1 + 0,2 kimi kəsr xətaları bərabərliyi pozmasın.
 */
export function rank(labels: readonly string[], values: readonly number[], eps = 1e-9): Ranking {
  const max = Math.max(...values);
  const min = Math.min(...values);
  return {
    top: labels.filter((_, i) => Math.abs(values[i] - max) <= eps),
    low: labels.filter((_, i) => Math.abs(values[i] - min) <= eps),
    allEqual: max - min <= eps,
    zero: labels.filter((_, i) => Math.abs(values[i]) <= eps),
  };
}
