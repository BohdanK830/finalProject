import { Pencil } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { useVisitorMutations, useVisitors } from "../api/useLibraryApi"
import { TableToolbar } from "../components/TableToolbar"
import { VisitorsFormDialog } from "../components/VisitorsFormDialog"
import type { VisitorFormValues } from "../schemas/librarySchemas"
import type { Visitor } from "../types/library.types"

export function VisitorsPage() {
  const { data: visitors = [], isLoading, isError } = useVisitors()
  const { createVisitor, updateVisitor } = useVisitorMutations()
  const [searchParams] = useSearchParams()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null)

  const sortBy = searchParams.get("sort") || "id"
  const query = (searchParams.get("q") || "").toLowerCase().trim()

  const filteredVisitors = useMemo(() => {
  const filtered = visitors.filter(
    (v) =>
      (v.fullName ?? "").toLowerCase().includes(query) ||
      (v.phone ?? "").toLowerCase().includes(query)
        )

    return [...filtered].sort((a, b) => {
    if (sortBy === "fullName") {
      return (a.fullName ?? "").localeCompare(b.fullName ?? "")
    }
    return a.id.localeCompare(b.id)
    })
    }, [visitors, query, sortBy])

  const handleSave = async (data: VisitorFormValues) => {
    if (editingVisitor) {
      await updateVisitor.mutateAsync({ id: editingVisitor.id, data })
    } else {
      await createVisitor.mutateAsync(data)
    }
  }

  if (isLoading) return <p>Завантаження відвідувачів...</p>
  if (isError) return <p className="error">Помилка завантаження даних із сервера.</p>

  return (
    <section>
      <div className="section-header">
        <h2>ALL VISITORS:</h2>
        <button
          type="button"
          className="action-btn"
          onClick={() => {
            setEditingVisitor(null)
            setDialogOpen(true)
          }}
        >
          New visitor
        </button>
      </div>

      <TableToolbar
        defaultSort="id"
        searchPlaceholder="ПІБ або телефон..."
        sortOptions={[
          { value: "id", label: "ID" },
          { value: "fullName", label: "Name" },
        ]}
      />
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {filteredVisitors.length === 0 ? (
              <tr>
                <td colSpan={4}>Відвідувачів не знайдено</td>
              </tr>
              ) : (filteredVisitors.map((visitor) => (
              <tr key={visitor.id}>
                <td>{visitor.id}</td>
                <td>{visitor.fullName}</td>
                <td>{visitor.phone}</td>
                <td>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit"
                    onClick={() => {
                      setEditingVisitor(visitor)
                      setDialogOpen(true)
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <VisitorsFormDialog
        open={dialogOpen}
        visitor={editingVisitor}
        onClose={() => setDialogOpen(false)}
        onSubmitData={handleSave}
      />
    </section>
  )
}