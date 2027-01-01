import { useEffect, useState } from 'react'
import { getProfile, updatePassword, updateProfile } from '../apiHandler/authApi.js'

function PenIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="m13.8 3.2 3 3M4 16l3.2-.7L16.5 6a2.1 2.1 0 0 0-3-3L4.7 11.8 4 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ProfilePage() {
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [draft, setDraft] = useState({ name: '', email: '' })
  const [editing, setEditing] = useState({ name: false, email: false, password: false })
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' })
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getProfile()
      .then(({ data }) => {
        if (active) {
          const values = { name: data.name, email: data.email }
          setProfile(values)
          setDraft(values)
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.detail || 'Could not load your profile.')
      })
    return () => { active = false }
  }, [])

  function editField(field) {
    setEditing((previous) => ({ ...previous, [field]: true }))
    setMessage('')
    setError('')
  }

  function cancelChanges() {
    setDraft(profile)
    setPasswords({ current_password: '', new_password: '' })
    setEditing({ name: false, email: false, password: false })
    setShowConfirmation(false)
    setError('')
  }

  async function saveChanges() {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (editing.name || editing.email) {
        const { data } = await updateProfile(draft)
        const nextProfile = { name: data.name, email: data.email }
        setProfile(nextProfile)
        setDraft(nextProfile)
      }
      if (editing.password) {
        await updatePassword(passwords)
      }
      setPasswords({ current_password: '', new_password: '' })
      setEditing({ name: false, email: false, password: false })
      setShowConfirmation(false)
      setMessage('Your profile changes have been saved.')
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Could not save your changes.')
      setShowConfirmation(false)
    } finally {
      setBusy(false)
    }
  }

  const hasChanges = editing.name || editing.email || editing.password

  return (
    <section className="page-panel">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200/80">Your account</p>
      <h1 className="page-title">Profile</h1>
      <p className="page-description">Manage your account details and password.</p>

      <div className="mt-8 max-w-2xl space-y-5">
        {[
          { field: 'name', label: 'Username', type: 'text', autoComplete: 'username' },
          { field: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        ].map(({ field, label, type, autoComplete }) => (
          <div key={field} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <label className="auth-label" htmlFor={`profile-${field}`}>{label}</label>
            <div className="flex items-center gap-3">
              <input
                autoComplete={autoComplete}
                className="auth-input"
                disabled={!editing[field]}
                id={`profile-${field}`}
                onChange={(event) => setDraft((previous) => ({ ...previous, [field]: event.target.value }))}
                type={type}
                value={draft[field]}
              />
              <button
                aria-label={`Edit ${label.toLowerCase()}`}
                className="rounded-lg border border-white/15 p-2.5 text-cyan-200 hover:bg-white/10 disabled:opacity-50"
                disabled={editing[field]}
                onClick={() => editField(field)}
                type="button"
              ><PenIcon /></button>
            </div>
          </div>
        ))}

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-slate-200">Password</h2>
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-cyan-200 hover:bg-white/10 disabled:opacity-50"
              disabled={editing.password}
              onClick={() => { editField('password'); setPasswords({ current_password: '', new_password: '' }) }}
              type="button"
            ><PenIcon /> Change password</button>
          </div>
          {editing.password ? (
            <div className="space-y-4">
              <div>
                <label className="auth-label" htmlFor="profile-current-password">Current password</label>
                <input autoComplete="current-password" className="auth-input" id="profile-current-password" onChange={(event) => setPasswords((previous) => ({ ...previous, current_password: event.target.value }))} required type="password" value={passwords.current_password} />
              </div>
              <div>
                <label className="auth-label" htmlFor="profile-new-password">New password</label>
                <input autoComplete="new-password" className="auth-input" id="profile-new-password" onChange={(event) => setPasswords((previous) => ({ ...previous, new_password: event.target.value }))} required type="password" value={passwords.new_password} />
              </div>
            </div>
          ) : <p className="text-sm text-slate-400">Your password is hidden.</p>}
        </div>

        {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
        {message && <p className="text-sm text-emerald-300" role="status">{message}</p>}
        {hasChanges && (
          <div className="flex flex-wrap justify-end gap-3">
            <button className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10" onClick={cancelChanges} type="button">Cancel</button>
            <button className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200" onClick={() => { setError(''); setShowConfirmation(true) }} type="button">Save changes</button>
          </div>
        )}
      </div>

      {showConfirmation && (
        <div aria-labelledby="save-profile-title" aria-modal="true" className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm" role="dialog">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-xl font-semibold text-white" id="save-profile-title">Save changes?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Your updated profile details will be saved to your account.</p>
            {error && <p className="mt-3 text-sm text-rose-300" role="alert">{error}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10" disabled={busy} onClick={() => setShowConfirmation(false)} type="button">Keep editing</button>
              <button className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60" disabled={busy} onClick={saveChanges} type="button">{busy ? 'Saving…' : 'Confirm save'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
