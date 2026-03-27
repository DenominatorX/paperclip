import { useState } from 'react'

function readPref(key, defaultValue) {
  try {
    const stored = localStorage.getItem(key)
    return stored !== null ? JSON.parse(stored) : defaultValue
  } catch {
    return defaultValue
  }
}

function usePref(key, defaultValue) {
  const [value, setValue] = useState(() => readPref(key, defaultValue))
  function set(v) {
    setValue(v)
    try { localStorage.setItem(key, JSON.stringify(v)) } catch {}
  }
  return [value, set]
}

export default function useDashboardPrefs() {
  const [viewMode, setViewMode] = usePref('dx_view_mode', 'tiles')
  const [sortBy, setSortBy] = usePref('dx_sort_by', 'name')
  const [sortDir, setSortDir] = usePref('dx_sort_dir', 'asc')
  const [filterCategory, setFilterCategory] = usePref('dx_filter_category', null)
  const [filterAccess, setFilterAccess] = usePref('dx_filter_access', 'all')
  const [groupBy, setGroupBy] = usePref('dx_group_by', 'none')
  const [columnVisibility, setColumnVisibility] = usePref('dx_column_visibility', {
    name: true,
    category: true,
    description: true,
    access: true,
    project_id: true,
    requestor_info: true,
    created_at: true,
    updated_at: false,
  })

  return {
    viewMode, setViewMode,
    sortBy, setSortBy,
    sortDir, setSortDir,
    filterCategory, setFilterCategory,
    filterAccess, setFilterAccess,
    groupBy, setGroupBy,
    columnVisibility, setColumnVisibility,
  }
}
