export default function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-card fade-in" style={{ maxWidth: 400, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, color: 'var(--text2)' }}>!</div>
        <h2 className="modal-title" style={{ marginBottom: 12 }}>{message}</h2>
        <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>This action cannot be undone.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" style={{ flex: 1 }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}
