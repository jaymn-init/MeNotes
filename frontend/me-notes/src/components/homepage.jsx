import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createNote, deleteNote, getNotes, updateNote } from '../apiHandler/authApi.js'

function MoreIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
      <circle cx="4" cy="10" r="1.5" /><circle cx="10" cy="10" r="1.5" /><circle cx="16" cy="10" r="1.5" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
      <circle cx="8.7" cy="8.7" r="5.7" stroke="currentColor" strokeWidth="1.6" />
      <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function FunnelIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
      <path d="M3 4h14l-5.4 6.1v4.5l-3.2 1.6v-6.1L3 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export function HomePage() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [openMenu, setOpenMenu] = useState(null)
  const [editingNote, setEditingNote] = useState(null)
  const [form, setForm] = useState({ title: '', content: '' })
  const [titleSearch, setTitleSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [idSort, setIdSort] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const notesGridRef = useRef(null)

  const filteredNotes = notes
    .filter((note) => note.title.toLowerCase().includes(titleSearch.trim().toLowerCase()))
    .sort((first, second) => {
      if (idSort === 'asc') return first.id - second.id
      return second.id - first.id
    })

  useLayoutEffect(() => {
    const grid = notesGridRef.current
    if (!grid) return undefined

    const resizeCards = () => {
      const gridStyle = window.getComputedStyle(grid)
      const rowHeight = Number.parseFloat(gridStyle.gridAutoRows) || 8
      const rowGap = Number.parseFloat(gridStyle.rowGap) || 0

      grid.querySelectorAll('[data-note-card]').forEach((card) => {
        const cardStyle = window.getComputedStyle(card)
        const borderHeight = Number.parseFloat(cardStyle.borderTopWidth) + Number.parseFloat(cardStyle.borderBottomWidth)
        const contentHeight = card.scrollHeight + borderHeight
        const rowSpan = Math.ceil((contentHeight + rowGap) / (rowHeight + rowGap))
        const nextRowEnd = `span ${rowSpan}`
        if (card.style.gridRowEnd !== nextRowEnd) card.style.gridRowEnd = nextRowEnd
      })
    }

    resizeCards()
    const observer = new ResizeObserver(resizeCards)
    observer.observe(grid)
    grid.querySelectorAll('[data-note-card]').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [filteredNotes])

  useEffect(() => {
    let active = true
    getNotes()
      .then(({ data }) => active && setNotes(data))
      .catch((requestError) => active && setError(requestError.response?.data?.detail || 'Could not load your notes.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  function startNewNote() {
    setEditingNote(false)
    setForm({ title: '', content: '' })
    setError('')
  }

  function startEditing(note) {
    setEditingNote(note)
    setForm({ title: note.title, content: note.content })
    setOpenMenu(null)
    setError('')
  }

  async function saveNote(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (editingNote) {
        const { data } = await updateNote(editingNote.id, form)
        setNotes((previous) => previous.map((note) => note.id === data.id ? data : note))
      } else {
        const { data } = await createNote(form)
        setNotes((previous) => [data, ...previous])
      }
      setEditingNote(null)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Could not save this note.')
    } finally {
      setBusy(false)
    }
  }

  async function removeNote(note) {
    setOpenMenu(null)
    if (!window.confirm(`Delete “${note.title || 'Untitled note'}”?`)) return
    setError('')
    try {
      await deleteNote(note.id)
      setNotes((previous) => previous.filter((item) => item.id !== note.id))
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Could not delete this note.')
    }
  }

  return (
    <section className="page-panel relative min-h-[70vh]">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200/80">Your space</p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">My notes</h1>
        <div className="flex items-center gap-2">
          {searchOpen && (
            <input
              autoFocus
              aria-label="Search notes by title"
              className="w-40 rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20 sm:w-56"
              onChange={(event) => setTitleSearch(event.target.value)}
              placeholder="Search titles..."
              type="search"
              value={titleSearch}
            />
          )}
          <button
            aria-expanded={searchOpen}
            aria-label={searchOpen ? 'Close title search' : 'Search notes by title'}
            className="rounded-lg border border-white/15 p-2.5 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={() => { if (searchOpen) setTitleSearch(''); setSearchOpen(!searchOpen) }}
            type="button"
          ><SearchIcon /></button>
          <div className="relative">
            <button
              aria-pressed={idSort === 'asc'}
              aria-label="Sort notes by ID"
              className={`rounded-lg border border-white/15 p-2.5 hover:bg-white/10 ${idSort ? 'text-cyan-200' : 'text-slate-200'}`}
              onClick={() => setIdSort((current) => current === 'asc' ? null : 'asc')}
              type="button"
            ><FunnelIcon /></button>
          </div>
        </div>
      </div>
      <p className="page-description">Your notes, all in one place.</p>

      {error && <p className="mt-6 rounded-lg border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200" role="alert">{error}</p>}

      {loading ? (
        <p className="mt-8 text-sm text-slate-300" role="status">Loading your notes…</p>
      ) : notes.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-white">No notes yet</h2>
          <p className="mt-2 text-sm text-slate-400">Tap the plus button to create your first note.</p>
        </div>
      ) : (
        <>
          {filteredNotes.length === 0 ? (
            <p className="mt-8 text-sm text-slate-300" role="status">No notes match those filters.</p>
          ) : (
            <div ref={notesGridRef} className="mt-6 grid grid-flow-row-dense grid-cols-1 gap-5 [grid-auto-rows:8px] sm:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <article data-note-card key={note.id} className="relative w-full self-start rounded-2xl border border-white/10 bg-black/80 p-5 text-stone-200 shadow-xl shadow-black/30 transition duration-200 hover:z-10 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/40">
              <div className="absolute right-3 top-3">
                <button
                  aria-expanded={openMenu === note.id}
                  aria-label={`Options for ${note.title || 'untitled note'}`}
                  className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                  onClick={() => setOpenMenu((current) => current === note.id ? null : note.id)}
                  type="button"
                ><MoreIcon /></button>
                {openMenu === note.id && (
                  <div className="absolute right-0 z-10 mt-1 w-32 rounded-xl border border-white/15 bg-slate-900 p-1.5 shadow-xl" role="menu">
                    <button className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10" onClick={() => startEditing(note)} role="menuitem" type="button">Edit</button>
                    <button className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-400/10" onClick={() => removeNote(note)} role="menuitem" type="button">Delete</button>
                  </div>
                )}
              </div>
              <h2 className="mb-3 pr-10 text-lg font-semibold text-white">{note.title || 'Untitled note'}</h2>
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">{note.content}</p>
            </article>
          ))}
            </div>
          )}
        </>
      )}

      <button
        aria-label="Add a note"
        className="fixed bottom-7 right-7 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-300 text-slate-950 shadow-xl shadow-cyan-950/50 transition hover:scale-105 hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-200/30 sm:bottom-10 sm:right-10"
        onClick={startNewNote}
        type="button"
      ><PlusIcon /></button>

      {editingNote !== null && (
        <div aria-labelledby="note-editor-title" aria-modal="true" className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget) setEditingNote(null) }} role="dialog">
          <form className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl" onSubmit={saveNote}>
            <h2 className="text-xl font-semibold text-white" id="note-editor-title">{editingNote ? 'Edit note' : 'New note'}</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="auth-label" htmlFor="note-title">Title</label>
                <input autoFocus className="auth-input" id="note-title" maxLength={200} onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))} required value={form.title} />
              </div>
              <div>
                <label className="auth-label" htmlFor="note-content">Content</label>
                <textarea className="auth-input min-h-40 resize-y" id="note-content" onChange={(event) => setForm((previous) => ({ ...previous, content: event.target.value }))} required value={form.content} />
              </div>
              {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10" disabled={busy} onClick={() => setEditingNote(null)} type="button">Cancel</button>
              <button className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save note'}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
