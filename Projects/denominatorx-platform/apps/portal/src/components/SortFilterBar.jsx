import ViewToggle from './ViewToggle'

const selectStyle = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  color: 'var(--text-secondary)',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '12px',
  cursor: 'pointer',
  outline: 'none',
}

export default function SortFilterBar({
  categories,
  filterCategory, onFilterCategory,
  sortBy, onSortBy,
  sortDir, onSortDir,
  groupBy, onGroupBy,
  filterAccess, onFilterAccess,
  viewMode, onViewMode,
  isAdmin,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      {/* Category filter */}
      <select
        value={filterCategory || ''}
        onChange={e => onFilterCategory(e.target.value || null)}
        style={selectStyle}
        aria-label="Filter by category"
      >
        <option value="">All Categories</option>
        {categories.map(cat => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      {/* Sort by */}
      <select
        value={sortBy}
        onChange={e => onSortBy(e.target.value)}
        style={selectStyle}
        aria-label="Sort by"
      >
        <option value="name">Sort: Name</option>
        <option value="category">Sort: Category</option>
        <option value="dateAdded">Sort: Date Added</option>
        <option value="dateModified">Sort: Last Modified</option>
      </select>

      {/* Sort direction */}
      <button
        onClick={() => onSortDir(sortDir === 'asc' ? 'desc' : 'asc')}
        title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
        aria-label={`Sort direction: ${sortDir === 'asc' ? 'ascending' : 'descending'}`}
        style={{ ...selectStyle, padding: '4px 10px', userSelect: 'none' }}
      >
        {sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
      </button>

      {/* Group by */}
      <button
        onClick={() => onGroupBy(groupBy === 'none' ? 'category' : 'none')}
        aria-label={`Group by: ${groupBy === 'none' ? 'none' : 'category'}`}
        style={{
          ...selectStyle,
          padding: '4px 10px',
          color: groupBy !== 'none' ? 'var(--gold)' : 'var(--text-muted)',
          borderColor: groupBy !== 'none' ? 'var(--gold-border)' : 'var(--border)',
          background: groupBy !== 'none' ? 'var(--gold-dim)' : 'var(--bg-elevated)',
        }}
      >
        Group by Category
      </button>

      {/* Access filter — admin only */}
      {isAdmin && (
        <select
          value={filterAccess}
          onChange={e => onFilterAccess(e.target.value)}
          style={selectStyle}
          aria-label="Filter by access"
        >
          <option value="all">All Access</option>
          <option value="granted">Has Users</option>
        </select>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* View toggle */}
      <ViewToggle value={viewMode} onChange={onViewMode} />
    </div>
  )
}
