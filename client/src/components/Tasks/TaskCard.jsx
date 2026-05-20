import { useState } from 'react'
import Avatar from '../UI/Avatar'
import { formatDate, isOverdue, getPriorityBadgeClass } from '../../utils/helpers'

export default function TaskCard({ task, onClick, onStatusChange, isAdmin }) {
  const [updating, setUpdating] = useState(false)

  const statusOptions = ['TODO', 'IN_PROGRESS', 'DONE']
  const statusLabels = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' }

  const handleStatusChange = async (e) => {
    e.stopPropagation()
    const newStatus = e.target.value
    if (newStatus === task.status) return
    setUpdating(true)
    try {
      await onStatusChange(task.id, newStatus)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div
      className="task-card"
      onClick={() => onClick(task)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick(task)}
    >
      {/* Priority strip */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
        <div className="task-card-title" style={{ margin: 0 }}>{task.title}</div>
        <span className={`badge ${getPriorityBadgeClass(task.priority)}`} style={{ flexShrink: 0 }}>
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {task.description}
        </p>
      )}

      <div className="task-card-meta">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {task.assignee ? (
            <div className="task-card-assignee">
              <Avatar user={task.assignee} size="xs" />
              <span>{task.assignee.name.split(' ')[0]}</span>
            </div>
          ) : (
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Unassigned</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {task.dueDate && (
            <span className={`task-due-date ${isOverdue(task.dueDate) && task.status !== 'DONE' ? 'overdue' : ''}`}>
              📅 {formatDate(task.dueDate)}
            </span>
          )}
          {task._count?.comments > 0 && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
              💬 {task._count.comments}
            </span>
          )}
        </div>
      </div>

      {/* Status dropdown */}
      <div style={{ marginTop: '10px' }} onClick={e => e.stopPropagation()}>
        <select
          className="form-select"
          style={{ fontSize: '12px', padding: '5px 28px 5px 8px', height: 'auto' }}
          value={task.status}
          onChange={handleStatusChange}
          disabled={updating}
        >
          {statusOptions.map(s => (
            <option key={s} value={s}>{statusLabels[s]}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
