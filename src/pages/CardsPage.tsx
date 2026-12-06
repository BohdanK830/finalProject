import { CornerDownLeft } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { useBooks, useCardMutations, useCards, useVisitors } from "../api/useLibraryApi"
import { NewCardDialog } from "../components/NewCardDialog"
import { TableToolbar } from "../components/TableToolbar"
import { type NewCardFormValues } from "../schemas/librarySchemas"

export function CardsPage() {
  const { data: cards = [], isPending: cardsPending, isError: cardsError } = useCards()
const { data: books = [], isPending: booksPending, isError: booksError } = useBooks()
  const { data: visitors = [], isPending: visitorsPending, isError: visitorsError } = useVisitors()
  const { issueCard, returnCard } = useCardMutations()

  const [searchParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)

  const sortBy = searchParams.get("sort") || "returnDate"
  const query = (searchParams.get("q") || "").toLowerCase().trim()

  const booksMap = useMemo(() => new Map(books.map((b) => [b.id, b])), [books])
  const visitorsMap = useMemo(() => new Map(visitors.map((v) => [v.id, v])), [visitors])

  const enrichedCards = useMemo(() => {
    const mapped = cards.map((card) => ({
      ...card,
      visitorName: visitorsMap.get(card.visitorId)?.fullName ?? `Visitor #${card.visitorId}`,
      bookTitle: booksMap.get(card.bookId)?.title ?? `Book #${card.bookId}`,
    }))

    const filtered = mapped.filter(
      (item) =>
        item.visitorName.toLowerCase().includes(query) ||
        item.bookTitle.toLowerCase().includes(query)
    )

    return [...filtered].sort((a, b) => {
      if (sortBy === "visitor") return a.visitorName.localeCompare(b.visitorName)
      if (sortBy === "book") return a.bookTitle.localeCompare(b.bookTitle)
      if (sortBy === "borrowDate") return a.borrowDate.localeCompare(b.borrowDate)
      if (a.returnDate === b.returnDate) return 0
      if (a.returnDate === null) return -1
      if (b.returnDate === null) return 1
      return a.returnDate.localeCompare(b.returnDate)
    })
  }, [cards, booksMap, visitorsMap, query, sortBy])

  const handleIssueCard = async (data: NewCardFormValues) => {
    await issueCard.mutateAsync(data)
  }

  if (cardsPending || booksPending || visitorsPending) {
  return <p>Завантаження карток...</p>
  }
  if (cardsError || booksError || visitorsError) {
    return <p className="error">Помилка завантаження даних із сервера.</p>
  }
  return (
    <section>
      <div className="section-header">
        <h2>ALL CARDS:</h2>
        <button type="button" className="action-btn" onClick={() => setDialogOpen(true)}>
          New card
        </button>
      </div>

      <TableToolbar
        defaultSort="returnDate"
        searchPlaceholder="Відвідувач або книга..."
        sortOptions={[
          { value: "returnDate", label: "Return date" },
          { value: "borrowDate", label: "Borrow date" },
          { value: "visitor", label: "Visitor" },
          { value: "book", label: "Book" },
        ]}
      />
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Visitor</th>
              <th>Book</th>
              <th>Borrow Date</th>
              <th>Return Date</th>
            </tr>
          </thead>
          <tbody>
            {enrichedCards.length === 0 ? (
              <tr>
                <td colSpan={5}>Карток видачі не знайдено</td>
              </tr>
                ) : (enrichedCards.map((card) => (
              <tr key={card.id}>
                <td>{card.id}</td>
                <td>{card.visitorName}</td>
                <td>{card.bookTitle}</td>
                <td>{card.borrowDate}</td>
                <td>
                  {card.returnDate ? (
                    card.returnDate
                  ) : (
                    <button
                      type="button"
                      className="icon-btn"
                      title="Повернути книгу"
                      onClick={() => returnCard.mutate(card)}
                    >
                      <CornerDownLeft size={16} />
                    </button>
                  )}
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <NewCardDialog
        open={dialogOpen}
        visitors={visitors}
        books={books}
        onClose={() => setDialogOpen(false)}
        onSubmitData={handleIssueCard}
      />
    </section>
  )
}
