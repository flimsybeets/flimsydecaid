import { describe, expect, it } from 'vitest';
import { pastCoffees, searchCoffees } from '../src/lib/pastCoffees';
import type { Bean, BeanBatch } from '../src/api/types';

const bean = (id: string, roaster: string, name: string, more: Partial<Bean> = {}): Bean =>
  ({ id, roaster, name, decaf: false, archived: false, createdAt: '2026-01-01', updatedAt: '2026-01-01', ...more });
const bag = (id: string, beanId: string, roastDate: string | null, more: Partial<BeanBatch> = {}): BeanBatch =>
  ({ id, beanId, roastDate, frozen: false, archived: false, createdAt: '2026-01-01', updatedAt: '2026-01-01', ...more });

const beans = [
  bean('a', 'Proud Mary', 'Ethiopia Hambela', { country: 'Ethiopia', processing: 'washed' }),
  bean('b', 'Café Lomi', 'House'),
  bean('c', 'Single O', 'Decaf'),
  bean('gone', 'Old', 'Removed', { archived: true }),
];
const bags = [
  bag('a1', 'a', '2026-02-01', { archived: true }),
  bag('a2', 'a', '2026-03-01', { archived: true }),
  bag('b1', 'b', null, { createdAt: '2026-04-01' }),
  bag('g1', 'gone', '2026-09-01'),
];

describe('coffees you have had before', () => {
  it('lists each coffee once with its latest bag, newest first, finished bags included', () => {
    expect(pastCoffees(beans, bags).map((c) => [c.bean.id, c.latest?.id ?? null])).toEqual([['b', 'b1'], ['a', 'a2'], ['c', null]]);
  });
  it('searches every word, any order, accents and case ignored', () => {
    const list = pastCoffees(beans, bags);
    const ids = (q: string) => searchCoffees(list, q).map((c) => c.bean.id);
    expect(ids('  ')).toEqual(['b', 'a', 'c']);
    expect(ids('hambela PROUD')).toEqual(['a']);
    expect(ids('washed')).toEqual(['a']);
    expect(ids('cafe')).toEqual(['b']);
    expect(ids('zzz')).toEqual([]);
  });
});
