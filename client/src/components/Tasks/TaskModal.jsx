import { useState, useEffect } from 'react'
import { tasksApi } from '../../api'
import { useToast } from '../../context/ToastContext'
import Avatar from '../UI/Avatar'
import Spinner from '../UI/Spinner'
import { formatDate, getStatusBadgeClass, getPriorityBadgeClass, getStatusLabel, timeAgo, isOverdue } from '../../utils/helpers'

export default function TaskModal({ task: initialTask, projectId, members, onClose, onUpdated, onDeleted, isAdmin }) {
  const [task, setTask] = useState(initialTask)
  const [loading, setLoading] = useState(false)
  const [comment, setComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    title: initialTask.title,
    description: initialTask.description || '',
    status: initialTask.status,
    priority: initialTask.priority,
    assigneeId: initialTask.assignee?.id || '',
    dueDate: initialTask.dueDate ? new Date(initialTask.dueDate).toISOString().split('T')[0] : '',
  })
  const toast = useToast()

  useEffect(() => {
    // Load full task with comments
    tasksApi.getOne(projectId, initialTask.id)
      .then(res => setTask(res.data.task))
  }, [projectId, initialTask.id])

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await tasksApi.update(projectId, task.id, {
        ...editForm,
        assigneeId: editForm.assigneeId || null,
        dueDate: editForm.dueDate || null,
      })
      setTask(prev => ({ ...prev, ...res.data.task, comments: prev.comments }))
      onUpdated(res.data.task)
      setEditing(false)
      toast.success('Task updated!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update task')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task? This cannot be undone.')) return
    try {
      await tasksApi.delete(projectId, task.id)
      toast.success('Task deleted')
      onDeleted(task.id)
      onClose()
    } catch (err) {
      toast.error('Failed to delete task')
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmittingComment(true)
    try {
      const res = await tasksApi.addComment(projectId, task.id, { content: comment })
      setTask(prev => ({ ...prev, comments: [...(prev.comments || []), res.data.comment] }))
      setComment('')
    } catch (err) {
      toast.error('Failed to add comment')
    } finally {
      setSubmittingComment(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg" style={{ maxHeight: '88vh' }}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ fontSize: '17px' }}>
            {editing ? 'Edit Task' : task.title}
          </h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            {!editing && (
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
            )}
            {isAdmin && !editing && (
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
            )}
            <button className="modal-close" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {editing ? (
          <div className="modal-form">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" value={editForm.title}
                onChange={e => setEditForm({ ...editForm, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={editForm.description}
                onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={editForm.status}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={editForm.priority}
                  onChange={e => setEditForm({ ...editForm, priority: e.target.value })}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select className="form-select" value={editForm.assigneeId}
                  onChange={e => setEditForm({ ...editForm, assigneeId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {members.map(m => (
                    <option key={m.userId} value={m.userId}>{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={editForm.dueDate}
                  onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })}
                  style={{ colorScheme: 'dark' }} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? <Spinner /> : null}
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="task-detail-grid">
            {/* Main content */}
            <div>
              {task.description && (
                <div style={{ marginBottom: '20px' }}>
                  <div className="task-meta-label" style={{ marginBottom: '8px' }}>Description</div>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{task.description}</p>
                </div>
              )}

              <div className="divider" />

              {/* Comments */}
              <div className="task-meta-label" style={{ marginBottom: '12px' }}>
                Comments ({task.comments?.length ?? 0})
              </div>

              <div className="comments-list">
                {(task.comments || []).map(c => (
                  <div key={c.id} className="comment-item">
                    <Avatar user={c.author} size="sm" />
                    <div className="comment-body">
                      <div className="comment-author">
                        {c.author.name}
                        <span className="comment-time">{timeAgo(c.createdAt)}</span>
                      </div>
                      <div className="comment-text">{c.content}</div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleComment} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add a comment…"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={submittingComment || !comment.trim()}>
                  {submittingComment ? <Spinner /> : 'Post'}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <div className="task-detail-sidebar">
              <div className="task-meta-item">
                <div className="task-meta-label">Status</div>
                <span className={`badge ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
              </div>
              <div className="task-meta-item">
                <div className="task-meta-label">Priority</div>
                <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>{task.priority}</span>
              </div>
              <div className="task-meta-item">
                <div className="task-meta-label">Assignee</div>
                {task.assignee ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Avatar user={task.assignee} size="xs" />
                    <span className="task-meta-value">{task.assignee.name}</span>
                  </div>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Unassigned</span>
                )}
              </div>
              <div className="task-meta-item">
                <div className="task-meta-label">Due Date</div>
                <span className={`task-meta-value ${task.dueDate && isOverdue(task.dueDate) && task.status !== 'DONE' ? 'overdue' : ''}`}
                  style={{ color: task.dueDate && isOverdue(task.dueDate) && task.status !== 'DONE' ? 'var(--priority-high)' : undefined }}>
                  {task.dueDate ? formatDate(task.dueDate) : '—'}
                </span>
              </div>
              <div className="task-meta-item">
                <div className="task-meta-label">Created by</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Avatar user={task.creator} size="xs" />
                  <span className="task-meta-value">{task.creator?.name}</span>
                </div>
              </div>
              <div className="task-meta-item">
                <div className="task-meta-label">Created</div>
                <span className="task-meta-value" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {formatDate(task.createdAt)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
