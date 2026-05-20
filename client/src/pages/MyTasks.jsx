import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardApi } from '../api'
import Header from '../components/Layout/Header'
import { LoadingPage } from '../components/UI/Spinner'
import Avatar from '../components/UI/Avatar'
import { formatDate, isOverdue, getStatusBadgeClass, getPriorityBadgeClass, getStatusLabel } from '../utils/helpers'

export default function MyTasks() {
  const [tasks, setTasks] = useState([])
  const [overdue, setOverdue] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    Promise.all([dashboardApi.getMyTasks(), dashboardApi.getOverdue()])
      .then(([myRes, overdueRes]) => {
        setTasks(myRes.data.tasks)
        setOverdue(overdueRes.data.tasks)
      })
      .finally(() => setLoading(false))
  }, [])

  const displayed = activeTab === 'overdue' ? overdue : tasks

  return (
    <div className="page-content">
      <Header title="My Tasks" subtitle="Tasks assigned to you" />

      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'var(--bg-surface)', padding: '4px', borderRadius: 'var(--radius-md)', width: 'fit-content', border: '1px solid var(--border-subtle)' }}>
        <button className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setActiveTab('all')}>
          All ({tasks.length})
        </button>
        <button className={`btn ${activeTab === 'overdue' ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setActiveTab('overdue')}>
          🚨 Overdue ({overdue.length})
        </button>
      </div>

      {loading ? (
        <LoadingPage />
      ) : displayed.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '40px' }}>
          <div className="empty-state-icon">{activeTab === 'overdue' ? '🎉' : '✅'}</div>
          <div className="empty-state-text">{activeTab === 'overdue' ? 'No overdue tasks!' : 'No tasks assigned to you'}</div>
          <div className="empty-state-sub">
            {activeTab === 'overdue' ? 'You\'re on track.' : 'Ask your team lead to assign tasks to you.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '800px' }}>
          {displayed.map(task => (
            <Link key={task.id} to={`/projects/${task.project.id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '16px', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '14px', marginBottom: '4px' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📁 {task.project.name}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>{task.priority}</span>
                    <span className={`badge ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
                  </div>
                </div>
                {task.dueDate && (
                  <div className={`task-due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`} style={{ fontSize: '12px' }}>
                    📅 Due: {formatDate(task.dueDate)} {isOverdue(task.dueDate) ? '(Overdue)' : ''}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
