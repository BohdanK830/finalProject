import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { type NewCardFormValues, newCardSchema } from "../schemas/librarySchemas"
import type { Book, Visitor } from "../types/library.types"

interface NewCardDialogProps {
  open: boolean
  visitors: Visitor[]
  books: Book[]
  onClose: () => void
  onSubmitData: (data: NewCardFormValues) => Promise<void>
}

export function NewCardDialog({
  open,
  visitors,
  books,
  onClose,
  onSubmitData,
}: NewCardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const availableBooks = books.filter((b) => b.copies > 0)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewCardFormValues>({
    resolver: zodResolver(newCardSchema),
    defaultValues: { visitorId: "", bookId: "" },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      reset({ visitorId: "", bookId: "" })
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open, reset])

  const onSubmit = async (values: NewCardFormValues) => {
    try {
      await onSubmitData(values)
      onClose()
    } catch (err) {
      setError("root", {
        message: err instanceof Error ? err.message : "Помилка збереження. Перевірте з'єднання із сервером.",
      })
    }
  }

  return (
    <dialog ref={dialogRef} className="modal-dialog" onClose={onClose}>
      <div className="modal-header">
        <h3>New card:</h3>
        <button type="button" className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
        <div className="form-field">
          <label>Visitor:</label>
          <select {...register("visitorId")}>
            <option value="">-- Select visitor --</option>
            {visitors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.fullName}
              </option>
            ))}
          </select>
          {errors.visitorId && <span className="error">{errors.visitorId.message}</span>}
        </div>

        <div className="form-field">
          <label>Book:</label>
          <select {...register("bookId")}>
            <option value="">-- Select book --</option>
            {availableBooks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} (available: {b.copies})
              </option>
            ))}
          </select>
          {errors.bookId && <span className="error">{errors.bookId.message}</span>}
        </div>
        {errors.root && <p className="error">{errors.root.message}</p>}
        <button type="submit" className="save-btn" disabled={isSubmitting}>
          Save
        </button>
      </form>
    </dialog>
  )
}
