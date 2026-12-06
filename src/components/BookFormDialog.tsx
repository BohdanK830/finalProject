import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { type BookFormValues, bookSchema } from "../schemas/librarySchemas"
import { type Book } from "../types/library.types"

interface BookFormDialogProps {
  open: boolean
  book: Book | null
  onClose: () => void
  onSubmitData: (data: BookFormValues) => Promise<void>
}

export function BookFormDialog({
  open,
  book,
  onClose,
  onSubmitData,
}: BookFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: "",
      author: "",
      year: new Date().getFullYear(),
      publisher: "",
      pages: 100,
      copies: 1,
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (book) {
        reset({
          title: book.title,
          author: book.author,
          year: book.year,
          publisher: book.publisher,
          pages: book.pages,
          copies: book.copies,
        })
      } else {
        reset({
          title: "",
          author: "",
          year: new Date().getFullYear(),
          publisher: "",
          pages: 100,
          copies: 1,
        })
      }
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open, book, reset])

  const onSubmit = async (values: BookFormValues) => {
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
        <h3>{book ? "Edit book:" : "New book:"}</h3>
        <button type="button" className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
        <div className="form-field">
          <label>Title:</label>
          <input {...register("title")} />
          {errors.title && <span className="error">{errors.title.message}</span>}
        </div>

        <div className="form-field">
          <label>Author:</label>
          <input {...register("author")} />
          {errors.author && <span className="error">{errors.author.message}</span>}
        </div>

        <div className="form-field">
            <label>Year:</label>
            <input type="number" {...register("year", { valueAsNumber: true })} />
            {errors.year && <span className="error">{errors.year.message}</span>}
        </div>

        <div className="form-field">
            <label>Pages:</label>
            <input type="number" {...register("pages", { valueAsNumber: true })} />
            {errors.pages && <span className="error">{errors.pages.message}</span>}
        </div>

        <div className="form-field">
            <label>Publisher:</label>
            <input {...register("publisher")} />
            {errors.publisher && <span className="error">{errors.publisher.message}</span>}
        </div>

        <div className="form-field">
            <label>Copies:</label>
            <input type="number" {...register("copies", { valueAsNumber: true })} />
            {errors.copies && <span className="error">{errors.copies.message}</span>}
        </div>
        {errors.root && <p className="error">{errors.root.message}</p>}
        <button type="submit" className="save-btn" disabled={isSubmitting}>
          Save
        </button>
      </form>
    </dialog>
  )
}
