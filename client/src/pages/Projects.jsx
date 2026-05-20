import { useState, useEffect } from 'react'
import { projectsApi } from '../api'
import Header from '../components/Layout/Header'
import ProjectCard from '../components/Projects/ProjectCard'
import ProjectModal from '../components/Projects/ProjectModal'
import { LoadingPage } from '../components/UI/Spinner'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    projectsApi.getAll()
      .then(res => setProjects(res.data.projects))
      .finally(() => setLoading(false))
  }, [])

  const handleCreated = (project, myRole) => {
    setProjects(prev => [{ ...project, myRole }, ...prev])
  }

  return (
    <div className="page-content">
      <Header
        title="Projects"
        subtitle={`${projects.length} project${projects.length !== 1 ? 's' : ''}`}
        actions={
          <button
            id="new-project-btn"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Project
          </button>
        }
      />

      {loading ? (
        <LoadingPage />
      ) : projects.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '60px' }}>
          <div className="empty-state-icon">📁</div>
          <div className="empty-state-text">No projects yet</div>
          <div className="empty-state-sub">Create your first project to get started</div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Create Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} myRole={p.myRole} />
          ))}
        </div>
      )}

      {showModal && (
        <ProjectModal onClose={() => setShowModal(false)} onCreated={handleCreated} />
      )}
    </div>
  )
}
