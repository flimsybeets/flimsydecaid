// Coffees you've had before, for Add a bag → Had it before: each coffee once,
// with its latest bag, the most recently had first. Finished bags count (that's
// the point); coffees you've removed don't.

import type { Bean, BeanBatch } from '../api/types';

export interface PastCoffee { bean: Bean; latest: BeanBatch | null }

/** When a bag was roasted, or added if no roast date was set. */
const bagDate = (b: BeanBatch): string => b.roastDate || b.createdAt || '';

export function pastCoffees(beans: readonly Bean[], batches: readonly BeanBatch[]): PastCoffee[] {
  const latest = new Map<string, BeanBatch>();
  for (const b of batches) {
    const cur = latest.get(b.beanId);
    if (!cur || bagDate(b) > bagDate(cur)) latest.set(b.beanId, b);
  }
  const when = (c: PastCoffee) => (c.latest ? bagDate(c.latest) : '');
  return beans
    .filter((b) => !b.archived)
    .map((bean) => ({ bean, latest: latest.get(bean.id) ?? null }))
    .sort((a, b) => when(b).localeCompare(when(a)) || a.bean.name.localeCompare(b.bean.name));
}

/** Lower case, accents dropped, so "cafe" finds "Café". */
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Every word typed has to appear somewhere in the roaster, name, country or processing. */
export function searchCoffees(list: readonly PastCoffee[], query: string): PastCoffee[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...list];
  return list.filter(({ bean }) => {
    const text = plain([bean.roaster, bean.name, bean.country, bean.processing].filter(Boolean).join(' '));
    return words.every((w) => text.includes(w));
  });
}
