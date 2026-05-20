import { getInitials } from '../../utils/helpers'

export default function Avatar({ user, size = 'md' }) {
  if (!user) return null

  const sizeClass = `avatar-${size}`

  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className={`avatar ${sizeClass}`}
      />
    )
  }

  return (
    <div className={`avatar-placeholder ${sizeClass}`}>
      {getInitials(user.name)}
    </div>
  )
}
