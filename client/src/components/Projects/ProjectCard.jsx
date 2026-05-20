import { useNavigate } from 'react-router-dom'
import Avatar from '../UI/Avatar'

const PROJECT_ICONS = ['🚀', '💡', '🎯', '⚡', '🔥', '🌟', '🛠️', '📊']

function hashIcon(id) {
  let h = 0
  for (let c of id) h = (h * 31 + c.charCodeAt(0)) % PROJECT_ICONS.length
  return PROJECT_ICONS[h]
}

export default function ProjectCard({ project, myRole }) {
  const navigate = useNavigate()

  return (
    <div
      className="project-card"
      onClick={() => navigate(`/projects/${project.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/projects/${project.id}`)}
    >
      <div className="project-card-header">
        <div className="project-card-icon">{hashIcon(project.id)}</div>
        <span className={`badge ${myRole === 'ADMIN' ? 'badge-admin' : 'badge-member'}`}>
          {myRole}
        </span>
      </div>

      <div className="project-card-name">{project.name}</div>
      {project.description && (
        <div className="project-card-desc">{project.description}</div>
      )}

      <div className="project-card-meta">
        <span className="project-card-meta-item">
          👥 {project._count?.members ?? 0} members
        </span>
        <span className="project-card-meta-item">
          📋 {project._count?.tasks ?? 0} tasks
        </span>
        {project.owner && (
          <span className="project-card-meta-item" style={{ marginLeft: 'auto' }}>
            <Avatar user={project.owner} size="xs" />
          </span>
        )}
      </div>
    </div>
  )
}
