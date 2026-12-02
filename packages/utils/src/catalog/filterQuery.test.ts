import { describe, expect, test } from 'bun:test';
import { activeFilterCount, buildFilterQuery, parseFilterQuery, setBooleanFilter, setSingleFilter, toggleFilterValue } from './filterQuery';
import { definition } from './fixtures';

const defs = [
  definition({ key: 'bedrooms', valueType: 'INTEGER', filterable: 'MULTI', filterPosition: 1 }),
  definition({ key: 'area_m2', valueType: 'DECIMAL', filterable: 'RANGE', filterPosition: 2 }),
  definition({ key: 'furnished', valueType: 'BOOLEAN', filterable: 'BOOLEAN', filterPosition: 3 }),
  definition({ key: 'condition', valueType: 'CHOICE', filterable: 'EQUALS', filterPosition: 4 }),
  definition({ key: 'secret', valueType: 'TEXT' }),
];

describe('filter query', () => {
  test('readable keys round trip', () => {
    const query = 'region=himbi&price_max=1500000&bedrooms=2,3&area_m2_min=40&furnished=true&condition=new';
    const state = parseFilterQuery(query, defs);
    expect(state.bedrooms).toEqual(['2', '3']);
    expect(state.price_max).toEqual(['1500000']);
    expect(state.region).toEqual(['himbi']);
    expect(buildFilterQuery(state, defs)).toBe('region=himbi&price_max=1500000&bedrooms=2,3&area_m2_min=40&furnished=true&condition=new');
  });

  test('unknown params and a leading question mark are ignored', () => {
    expect(parseFilterQuery('?secret=1&page=2&bedrooms=1', defs)).toEqual({ bedrooms: ['1'] });
  });

  test('single and boolean kinds keep one clean value', () => {
    expect(parseFilterQuery('condition=new,used&furnished=maybe', defs)).toEqual({ condition: ['new'] });
  });

  test('updates', () => {
    let state = toggleFilterValue({}, 'bedrooms', '2');
    state = toggleFilterValue(state, 'bedrooms', '3');
    expect(state.bedrooms).toEqual(['2', '3']);
    state = toggleFilterValue(state, 'bedrooms', '2');
    expect(state.bedrooms).toEqual(['3']);
    state = toggleFilterValue(state, 'bedrooms', '3');
    expect(state.bedrooms).toBeUndefined();
    expect(setSingleFilter({ region: ['a'] }, 'region', null)).toEqual({});
    expect(setBooleanFilter({}, 'furnished', true)).toEqual({ furnished: ['true'] });
  });

  test('active count treats a range as one filter', () => {
    const state = parseFilterQuery('area_m2_min=40&area_m2_max=90&bedrooms=2&q=house&sort=newest', defs);
    expect(activeFilterCount(state, defs)).toBe(2);
  });

  test('values are url encoded', () => {
    expect(buildFilterQuery({ q: ['two words'] }, defs)).toBe('q=two%20words');
    expect(parseFilterQuery('q=two%20words', defs).q).toEqual(['two words']);
  });
});
