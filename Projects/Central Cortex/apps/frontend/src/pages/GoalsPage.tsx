export function GoalsPage() {
  return (
    <div>
      <div className="page-heading">Goals</div>
      <div className="page-subheading">Strategic objectives and milestones</div>

      <div className="empty-state" style={{ marginTop: '48px' }}>
        <div className="empty-state-icon">◎</div>
        <div className="empty-state-text">Goals coming soon</div>
        <div
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '12px',
            color: 'var(--text-muted)',
            marginTop: '8px',
          }}
        >
          Goal tracking will be available in a future release.
        </div>
      </div>
    </div>
  )
}
