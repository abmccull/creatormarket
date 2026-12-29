type ProfileLike = {
  displayName?: unknown
  display_name?: unknown
  companyName?: unknown
  company_name?: unknown
}

function readName(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null
}

export function getProfileLabel(
  profile: ProfileLike | null | undefined,
  userType: 'creator' | 'brand' | null
): string {
  if (userType === 'creator') {
    return readName(profile?.displayName) || readName(profile?.display_name) || 'Creator'
  }
  if (userType === 'brand') {
    return readName(profile?.companyName) || readName(profile?.company_name) || 'Brand'
  }
  return 'Account'
}
