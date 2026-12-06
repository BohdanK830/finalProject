import { useMemo } from "react"
import { useBooks, useCards, useVisitors } from "../api/useLibraryApi"

export function StatisticsPage() {
  const { data: cards = [], isPending: cardsPending, isError: cardsError } = useCards()
  const { data: books = [], isPending: booksPending, isError: booksError } = useBooks()
  const { data: visitors = [], isPending: visitorsPending, isError: visitorsError } = useVisitors()

  const { topBooks, topVisitors } = useMemo(() => {
    const bookCounts = new Map<string, number>()
    const visitorCounts = new Map<string, number>()

    for (const card of cards) {
      bookCounts.set(card.bookId, (bookCounts.get(card.bookId) ?? 0) + 1)
      visitorCounts.set(card.visitorId, (visitorCounts.get(card.visitorId) ?? 0) + 1)
    }

    const booksMap = new Map(books.map((b) => [b.id, b]))
    const visitorsMap = new Map(visitors.map((v) => [v.id, v]))

    const sortedBooks = Array.from(bookCounts.entries())
      .map(([bookId, count]) => ({
        id: bookId,
        title: booksMap.get(bookId)?.title ?? `Book #${bookId}`,
        author: booksMap.get(bookId)?.author ?? "—",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const sortedVisitors = Array.from(visitorCounts.entries())
      .map(([visitorId, count]) => ({
        id: visitorId,
        fullName: visitorsMap.get(visitorId)?.fullName ?? `Visitor #${visitorId}`,
        phone: visitorsMap.get(visitorId)?.phone ?? "—",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return { topBooks: sortedBooks, topVisitors: sortedVisitors }
  }, [cards, books, visitors])

  if (cardsPending || booksPending || visitorsPending) {
  return <p>Розрахунок статистики...</p>
  }
  if (cardsError || booksError || visitorsError) {
    return <p className="error">Помилка завантаження даних із сервера.</p>
  }

 return (
    <section className="stats-grid">
      <div>
        <div className="section-header">
          <h2>TOP-5 POPULAR BOOKS:</h2>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Author</th>
                <th>Loans</th>
              </tr>
            </thead>
            <tbody>
              {topBooks.length === 0 ? (
                <tr>
                  <td colSpan={4}>Даних про видачі книг ще немає</td>
                </tr>
              ) : (
                topBooks.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>{item.title}</td>
                    <td>{item.author}</td>
                    <td>{item.count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="section-header">
          <h2>TOP-5 ACTIVE VISITORS:</h2>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Visitor</th>
                <th>Phone</th>
                <th>Loans</th>
              </tr>
            </thead>
            <tbody>
              {topVisitors.length === 0 ? (
                <tr>
                  <td colSpan={4}>Даних про активність відвідувачів ще немає</td>
                </tr>
              ) : (
                topVisitors.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>{item.fullName}</td>
                    <td>{item.phone}</td>
                    <td>{item.count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
