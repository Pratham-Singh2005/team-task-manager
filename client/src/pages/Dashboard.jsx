import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardApi } from '../api'
import Header from '../components/Layout/Header'
import Avatar from '../components/UI/Avatar'
import { LoadingPage } from '../components/UI/Spinner'
import { formatDate, isOverdue, getStatusBadgeClass, getPriorityBadgeClass, getStatusLabel } from '../utils/helpers'

function StatCard({ icon, value, label, iconClass }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconClass}`}>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [myTasks, setMyTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([dashboardApi.getStats(), dashboardApi.getMyTasks()])
      .then(([statsRes, myRes]) => {
        setStats(statsRes.data.stats)
        setRecent(statsRes.data.recentTasks)
        setMyTasks(myRes.data.tasks.slice(0, 6))
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-content">
      <Header title="Dashboard" subtitle="Your workspace overview" />
      <LoadingPage />
    </div>
  )

  return (
    <div className="page-content">
      <Header title="Dashboard" subtitle="Your workspace overview" />

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard icon="📁" value={stats?.totalProjects ?? 0} label="Active Projects" iconClass="stat-icon-indigo" />
        <StatCard icon="✅" value={stats?.totalTasks ?? 0} label="Total Tasks" iconClass="stat-icon-violet" />
        <StatCard icon="⚡" value={stats?.tasksByStatus?.IN_PROGRESS ?? 0} label="In Progress" iconClass="stat-icon-amber" />
        <StatCard icon="✔" value={stats?.tasksByStatus?.DONE ?? 0} label="Completed" iconClass="stat-icon-emerald" />
        <StatCard icon="🚨" value={stats?.overdueTasks ?? 0} label="Overdue Tasks" iconClass="stat-icon-red" />
        <StatCard icon="👤" value={stats?.myTasks ?? 0} label="Assigned to Me" iconClass="stat-icon-indigo" />
      </div>

      <div className="dashboard-grid">
        {/* My Tasks */}
        <div className="card">
          <div className="section-header">
            <h2 className="section-title">My Tasks</h2>
            <Link to="/my-tasks" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {myTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div className="empty-state-icon">🎉</div>
              <div className="empty-state-text">All caught up!</div>
              <div className="empty-state-sub">No tasks assigned to you</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {myTasks.map(task => (
                <Link
                  key={task.id}
                  to={`/projects/${task.project.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div className="task-card">
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                      <div className="task-card-title">{task.title}</div>
                      <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>{task.priority}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                      <span className={`badge ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
                      <span className="text-xs text-muted">📁 {task.project.name}</span>
                      {task.dueDate && (
                        <span className={`task-due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
                          📅 {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="section-header">
            <h2 className="section-title">Recent Tasks</h2>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-text">No tasks yet</div>
              <div className="empty-state-sub">Create a project to get started</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recent.map(task => (
                <Link key={task.id} to={`/projects/${task.project.id}`} style={{ textDecoration: 'none' }}>
                  <div className="member-item" style={{ cursor: 'pointer' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="member-name truncate">{task.title}</div>
                      <div className="member-email">{task.project.name}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {task.assignee && <Avatar user={task.assignee} size="xs" />}
                      <span className={`badge ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
