export default function Spinner({ size = '' }) {
  return <div className={`spinner ${size === 'lg' ? 'spinner-lg' : ''}`} />
}

export function LoadingPage() {
  return (
    <div className="loading-page">
      <div className="spinner spinner-lg" />
      <span>Loading...</span>
    </div>
  )
}
