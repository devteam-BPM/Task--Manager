export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const getDefaultDateFilter = () => {
  const now = new Date()
  return {
    mode: 'month', // 'month' | 'custom' | 'all'
    month: now.getMonth(), // 0-11
    year: now.getFullYear(),
    from: '',
    to: '',
  }
}

export const isDefaultDateFilter = (filter) => {
  const now = new Date()
  return (
    filter.mode === 'month' &&
    filter.month === now.getMonth() &&
    filter.year === now.getFullYear()
  )
}

const parseLocalDateStart = (dateStr) => {
  const [y, m, day] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, day, 0, 0, 0, 0)
}

const parseLocalDateEnd = (dateStr) => {
  const [y, m, day] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, day, 23, 59, 59, 999)
}

export const matchesDateFilter = (createdAt, filter) => {
  if (!filter || filter.mode === 'all') return true
  if (!createdAt) return false

  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return false

  if (filter.mode === 'month') {
    return (
      date.getFullYear() === filter.year && date.getMonth() === filter.month
    )
  }

  if (filter.mode === 'custom') {
    if (filter.from && date < parseLocalDateStart(filter.from)) return false
    if (filter.to && date > parseLocalDateEnd(filter.to)) return false
    return true
  }

  return true
}

export const getAvailableYears = (tasks = [], selectedYear) => {
  const currentYear = new Date().getFullYear()
  const years = new Set([
    currentYear - 1,
    currentYear,
    currentYear + 1,
  ])

  if (typeof selectedYear === 'number') {
    years.add(selectedYear)
  }

  tasks.forEach((task) => {
    if (!task?.createdAt) return
    const year = new Date(task.createdAt).getFullYear()
    if (!Number.isNaN(year)) {
      years.add(year)
    }
  })

  return Array.from(years).sort((a, b) => b - a)
}

export const formatDateFilterLabel = (filter) => {
  if (!filter || filter.mode === 'all') return 'all dates'
  if (filter.mode === 'month') {
    return `${MONTH_NAMES[filter.month]} ${filter.year}`
  }
  if (filter.from && filter.to) return `${filter.from} to ${filter.to}`
  if (filter.from) return `from ${filter.from}`
  if (filter.to) return `until ${filter.to}`
  return 'selected dates'
}
