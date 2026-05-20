import TaskCard from './TaskCard'

const COLUMNS = [
  { status: 'TODO', label: 'To Do', color: 'var(--todo-color)', dotColor: '#64748b' },
  { status: 'IN_PROGRESS', label: 'In Progress', color: 'var(--inprogress-color)', dotColor: '#6366f1' },
  { status: 'DONE', label: 'Done', color: 'var(--done-color)', dotColor: '#10b981' },
]

export default function KanbanBoard({ tasks, onTaskClick, onStatusChange, isAdmin }) {
  return (
    <div className="kanban-board">
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.status)
        return (
          <div key={col.status} className="kanban-column">
            <div className="kanban-column-header">
              <div className="kanban-column-title">
                <div className="kanban-column-dot" style={{ background: col.dotColor }} />
                {col.label}
              </div>
              <span className="kanban-column-count">{colTasks.length}</span>
            </div>
            <div className="kanban-column-body">
              {colTasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No tasks
                </div>
              ) : (
                colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskClick}
                    onStatusChange={onStatusChange}
                    isAdmin={isAdmin}
                  />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
