import { Pencil, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { useBookMutations, useBooks, useCards } from "../api/useLibraryApi"
import { BookFormDialog } from "../components/BookFormDialog"
import { TableToolbar } from "../components/TableToolbar"
import { type BookFormValues } from "../schemas/librarySchemas"
import { type Book } from "../types/library.types"

export function BooksPage() {
  const { data: books = [], isLoading, isError } = useBooks()
  const { data: cards = [] } = useCards()
  const { createBook, updateBook, deleteBook } = useBookMutations()
  const [searchParams] = useSearchParams()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)

  const sortBy = searchParams.get("sort") || "title"
  const query = (searchParams.get("q") || "").toLowerCase().trim()

  const filteredBooks = useMemo(() => {
    const filtered = books.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.publisher.toLowerCase().includes(query)
    )

    return [...filtered].sort((a, b) => {
      if (sortBy === "author") return a.author.localeCompare(b.author)
      if (sortBy === "copies") return b.copies - a.copies
      return a.title.localeCompare(b.title)
    })
  }, [books, query, sortBy])

  const handleSave = async (data: BookFormValues) => {
    if (editingBook) {
      await updateBook.mutateAsync({ id: editingBook.id, data })
    } else {
      await createBook.mutateAsync(data)
    }
  }

  const handleDelete = async (book: Book) => {
    const hasActiveLoans = cards.some(
      (card) => card.bookId === book.id && card.returnDate === null
    )
    if (hasActiveLoans) {
      alert(`Неможливо видалити книгу "${book.title}", оскільки є неповернені примірники.`)
      return
    }
    if (window.confirm(`Видалити книгу "${book.title}"?`)) {
      await deleteBook.mutateAsync(book.id)
    }
  }

  if (isLoading) return <p>Завантаження книг...</p>
  if (isError) return <p className="error">Помилка завантаження даних із сервера.</p>

  return (
    <section>
      <div className="section-header">
        <h2>ALL BOOKS:</h2>
        <button
          type="button"
          className="action-btn"
          onClick={() => {
            setEditingBook(null)
            setDialogOpen(true)
          }}
        >
          New book
        </button>
      </div>

      <TableToolbar
        defaultSort="title"
        searchPlaceholder="Назва, автор, видавництво..."
        sortOptions={[
          { value: "title", label: "Title" },
          { value: "author", label: "Author" },
          { value: "copies", label: "Copies" },
        ]}
      />
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Author</th>
              <th>Year</th>
              <th>Publisher</th>
              <th>Pages</th>
              <th>Copies</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody> {filteredBooks.length === 0 ? (
            <tr>
              <td colSpan={8}>Книг не знайдено</td>
            </tr>
            ) : (
            filteredBooks.map((book) => (
              <tr key={book.id}>
                <td>{book.id}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.year}</td>
                <td>{book.publisher}</td>
                <td>{book.pages}</td>
                <td>{book.copies}</td>
                <td className="actions-cell">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit"
                    onClick={() => {
                      setEditingBook(book)
                      setDialogOpen(true)
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete"
                    onClick={() => handleDelete(book)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>

      <BookFormDialog
        open={dialogOpen}
        book={editingBook}
        onClose={() => setDialogOpen(false)}
        onSubmitData={handleSave}
      />
    </section>
  )
}
