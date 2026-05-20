import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { projectsApi, tasksApi } from '../api'
import Header from '../components/Layout/Header'
import KanbanBoard from '../components/Tasks/KanbanBoard'
import CreateTaskModal from '../components/Tasks/CreateTaskModal'
import TaskModal from '../components/Tasks/TaskModal'
import Avatar from '../components/UI/Avatar'
import { LoadingPage } from '../components/UI/Spinner'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const [project, setProject] = useState(null)
  const [myRole, setMyRole] = useState('MEMBER')
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('board')
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showAddMember, setShowAddMember] = useState(false)
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState('MEMBER')
  const [addingMember, setAddingMember] = useState(false)

  const isAdmin = myRole === 'ADMIN'

  useEffect(() => {
    projectsApi.getOne(id)
      .then(res => {
        setProject(res.data.project)
        setMyRole(res.data.myRole)
        setTasks(res.data.project.tasks || [])
        setMembers(res.data.project.members || [])
      })
      .catch(() => {
        toast.error('Project not found or access denied')
        navigate('/projects')
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await tasksApi.update(id, taskId, { status: newStatus })
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...res.data.task } : t))
    } catch {
      toast.error('Failed to update status')
    }
  }

  const handleTaskCreated = (task) => {
    setTasks(prev => [task, ...prev])
  }

  const handleTaskUpdated = (updatedTask) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
  }

  const handleTaskDeleted = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  const handleAddMember = async (e) => {
    e.preventDefault()
    setAddingMember(true)
    try {
      const res = await projectsApi.addMember(id, { email: memberEmail, role: memberRole })
      setMembers(prev => [...prev, res.data.member])
      setMemberEmail('')
      setMemberRole('MEMBER')
      setShowAddMember(false)
      toast.success('Member added!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add member')
    } finally {
      setAddingMember(false)
    }
  }

  const handleRemoveMember = async (userId, userName) => {
    if (!confirm(`Remove ${userName} from this project?`)) return
    try {
      await projectsApi.removeMember(id, userId)
      setMembers(prev => prev.filter(m => m.userId !== userId))
      toast.success('Member removed')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove member')
    }
  }

  const handleDeleteProject = async () => {
    if (!confirm(`Delete project "${project.name}"? All tasks will be lost.`)) return
    try {
      await projectsApi.delete(id)
      toast.success('Project deleted')
      navigate('/projects')
    } catch {
      toast.error('Failed to delete project')
    }
  }

  if (loading) return <LoadingPage />

  return (
    <div className="page-content">
      <Header
        title={project?.name}
        subtitle={project?.description || `${tasks.length} tasks · ${members.length} members`}
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              id="add-task-btn"
              className="btn btn-primary"
              onClick={() => setShowCreateTask(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Task
            </button>
            {isAdmin && (
              <button className="btn btn-danger btn-sm" onClick={handleDeleteProject}>
                🗑 Delete
              </button>
            )}
          </div>
        }
      />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'var(--bg-surface)', padding: '4px', borderRadius: 'var(--radius-md)', width: 'fit-content', border: '1px solid var(--border-subtle)' }}>
        {['board', 'members'].map(tab => (
          <button
            key={tab}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-ghost'} btn-sm`}
            style={{ textTransform: 'capitalize' }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'board' ? '📋 Board' : `👥 Members (${members.length})`}
          </button>
        ))}
      </div>

      {/* Board Tab */}
      {activeTab === 'board' && (
        <KanbanBoard
          tasks={tasks}
          onTaskClick={setSelectedTask}
          onStatusChange={handleStatusChange}
          isAdmin={isAdmin}
        />
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="card" style={{ maxWidth: '640px' }}>
          <div className="section-header">
            <h2 className="section-title">Team Members</h2>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddMember(true)}>
                + Add Member
              </button>
            )}
          </div>

          {showAddMember && (
            <form onSubmit={handleAddMember} style={{ marginBottom: '16px', padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '8px', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="member@example.com"
                    value={memberEmail}
                    onChange={e => setMemberEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Role</label>
                  <select className="form-select" value={memberRole} onChange={e => setMemberRole(e.target.value)}>
                    <option value="MEMBER">Member</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={addingMember}>
                    {addingMember ? '…' : 'Add'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddMember(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="members-list">
            {members.map(m => (
              <div key={m.id} className="member-item">
                <Avatar user={m.user} size="md" />
                <div className="member-info">
                  <div className="member-name">{m.user.name}</div>
                  <div className="member-email">{m.user.email}</div>
                </div>
                <span className={`badge ${m.role === 'ADMIN' ? 'badge-admin' : 'badge-member'}`}>
                  {m.role}
                </span>
                {isAdmin && m.userId !== user?.id && (
                  <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => handleRemoveMember(m.userId, m.user.name)}
                    title="Remove member"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateTask && (
        <CreateTaskModal
          projectId={id}
          members={members}
          onClose={() => setShowCreateTask(false)}
          onCreated={handleTaskCreated}
        />
      )}

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          projectId={id}
          members={members}
          onClose={() => setSelectedTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
          isAdmin={isAdmin}
        />
      )}
    </div>
  )
}
