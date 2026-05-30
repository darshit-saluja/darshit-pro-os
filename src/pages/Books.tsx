import { useState } from 'react'
import { useBooksStore } from '../stores/books'
import { Book, BookStatus } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'

const COLUMNS: { status: BookStatus; label: string }[] = [
  { status: 'want', label: 'Want to Read' },
  { status: 'reading', label: 'Currently Reading' },
  { status: 'finished', label: 'Finished' },
]

const NEXT_STATUS: Record<BookStatus, BookStatus | null> = {
  want: 'reading',
  reading: 'finished',
  finished: null,
}

export default function Books() {
  const { books, addBook, deleteBook, moveBook, updateNotes } = useBooksStore()
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ title: '', author: '', status: 'want' as BookStatus })
  const [notesId, setNotesId] = useState<string | null>(null)
  const [notesText, setNotesText] = useState('')

  function handleAdd() {
    if (!form.title || !form.author) return
    addBook({ ...form, notes: '' })
    setForm({ title: '', author: '', status: 'want' })
    setAddOpen(false)
  }

  function openNotes(book: Book) {
    setNotesId(book.id)
    setNotesText(book.notes ?? '')
  }

  function saveNotes() {
    if (notesId) updateNotes(notesId, notesText)
    setNotesId(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Books</h1>
        <Button onClick={() => setAddOpen(true)}>+ Add</Button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {COLUMNS.map(col => {
          const colBooks = books.filter(b => b.status === col.status)
          return (
            <div key={col.status} className="flex-shrink-0 w-64 md:flex-1 md:w-auto flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">{col.label}</h2>
                <span className="text-xs text-text-secondary">{colBooks.length}</span>
              </div>
              {colBooks.map(book => (
                <Card key={book.id}>
                  <p className="text-sm font-medium text-text-primary">{book.title}</p>
                  <p className="text-xs text-text-secondary mb-2">{book.author}</p>
                  <div className="flex gap-2 flex-wrap">
                    {NEXT_STATUS[book.status] && (
                      <button
                        className="text-xs text-accent"
                        onClick={() => moveBook(book.id, NEXT_STATUS[book.status]!)}
                      >
                        Move to {COLUMNS.find(c => c.status === NEXT_STATUS[book.status])?.label} →
                      </button>
                    )}
                    <button className="text-xs text-text-secondary" onClick={() => openNotes(book)}>Notes</button>
                    <button className="text-xs text-red-400 ml-auto" onClick={() => deleteBook(book.id)}>Delete</button>
                  </div>
                </Card>
              ))}
            </div>
          )
        })}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add book">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <input className="input" placeholder="Author" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
          <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as BookStatus }))}>
            {COLUMNS.map(c => <option key={c.status} value={c.status}>{c.label}</option>)}
          </select>
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Modal>

      <Modal open={notesId !== null} onClose={saveNotes} title="Notes">
        <textarea
          className="input h-32 resize-none"
          value={notesText}
          onChange={e => setNotesText(e.target.value)}
          placeholder="Your notes or review..."
        />
        <Button onClick={saveNotes}>Save</Button>
      </Modal>
    </div>
  )
}
