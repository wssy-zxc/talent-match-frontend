export const formatSalary = (min: number | null, max: number | null) => {
  if (!min && !max) return ''
  if (min && max) return `${min / 1000}-${max / 1000}K`
  return min ? `${min / 1000}K+` : `${max! / 1000}K内`
}

export const getCompanyColor = (name: string) => {
  const colors = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444']
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}
