import { getProfileLabel } from './profileLabel'

describe('getProfileLabel', () => {
  it('reads camelCase profile names', () => {
    expect(getProfileLabel({ displayName: 'Ada' }, 'creator')).toBe('Ada')
    expect(getProfileLabel({ companyName: 'Northwind' }, 'brand')).toBe('Northwind')
  })

  it('reads snake_case database profile names', () => {
    expect(getProfileLabel({ display_name: 'Ada' }, 'creator')).toBe('Ada')
    expect(getProfileLabel({ company_name: 'Northwind' }, 'brand')).toBe('Northwind')
  })

  it('falls back when no name is present', () => {
    expect(getProfileLabel(null, 'creator')).toBe('Creator')
    expect(getProfileLabel({}, 'brand')).toBe('Brand')
  })
})
