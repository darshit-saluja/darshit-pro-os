import { create } from 'zustand'
import { Book, BookStatus } from '../types'
import { generateId, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface BooksStore {
  books: Book[]
  setFromDb: (data: { books: Book[] }) => void
  addBook: (book: Omit<Book, 'id'>) => void
  deleteBook: (id: string) => void
  moveBook: (id: string, status: BookStatus) => void
  updateNotes: (id: string, notes: string) => void
}

const _syncBooks = (books: Book[]) => syncSection('books', { books })
const sync = debounce(_syncBooks as unknown as (...args: unknown[]) => void, 500) as typeof _syncBooks

export const useBooksStore = create<BooksStore>((set, get) => ({
  books: [],
  setFromDb: (data) => set({ books: data.books ?? [] }),
  addBook: (book) => {
    set(s => ({ books: [...s.books, { ...book, id: generateId() }] }))
    sync(get().books)
  },
  deleteBook: (id) => {
    set(s => ({ books: s.books.filter(b => b.id !== id) }))
    sync(get().books)
  },
  moveBook: (id, status) => {
    set(s => ({ books: s.books.map(b => b.id === id ? { ...b, status } : b) }))
    sync(get().books)
  },
  updateNotes: (id, notes) => {
    set(s => ({ books: s.books.map(b => b.id === id ? { ...b, notes } : b) }))
    sync(get().books)
  },
}))
