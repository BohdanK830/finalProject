import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type {  BookFormValues, NewCardFormValues, VisitorFormValues } from "../schemas/librarySchemas"
import type { Book, LoanCard, Visitor } from "../types/library.types"
import { api, formatToday } from "./client"

export function useBooks() {
  return useQuery({
    queryKey: ["books"],
    queryFn: async () => (await api.get<Book[]>("/books")).data,
  })
}

export function useVisitors() {
  return useQuery({
    queryKey: ["visitors"],
    queryFn: async () => (await api.get<Visitor[]>("/visitors")).data,
  })
}

export function useCards() {
  return useQuery({
    queryKey: ["cards"],
    queryFn: async () => (await api.get<LoanCard[]>("/cards")).data,
  })
}

export function useBookMutations() {
  const qc = useQueryClient()

  const createBook = useMutation({
    mutationFn: async (data: BookFormValues) => {
      const { data: existing } = await api.get<Book[]>("/books")
      const nextId = existing.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
      return api.post<Book>("/books", { ...data, id: String(nextId) })
  },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  })

  const updateBook = useMutation({
    mutationFn: ({ id, data }: { id: string; data: BookFormValues }) =>
      api.put<Book>(`/books/${id}`, { id, ...data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  })

  const deleteBook = useMutation({
    mutationFn: (id: string) => api.delete(`/books/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  })

  return { createBook, updateBook, deleteBook }
}

export function useVisitorMutations() {
  const qc = useQueryClient()

  const createVisitor = useMutation({
    mutationFn: (data: VisitorFormValues) =>
      api.post<Visitor>("/visitors", { id: String(Date.now()), ...data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["visitors"] }),
  })

  const updateVisitor = useMutation({
    mutationFn: ({ id, data }: { id: string; data: VisitorFormValues }) =>
      api.put<Visitor>(`/visitors/${id}`, { id, ...data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["visitors"] }),
  })

  return { createVisitor, updateVisitor }
}

export function useCardMutations() {
  const qc = useQueryClient()

  const issueCard = useMutation({
    mutationFn: async (data: NewCardFormValues) => {
      const { data: book } = await api.get<Book>(`/books/${data.bookId}`)
      if (book.copies <= 0) {
        throw new Error("Немає доступних примірників цієї книги")
      }

      const newCard: LoanCard = {
        id: String(Date.now()),
        visitorId: data.visitorId,
        bookId: data.bookId,
        borrowDate: formatToday(),
        returnDate: null,
      }

      await api.post("/cards", newCard)
      await api.patch(`/books/${book.id}`, { copies: book.copies - 1 })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cards"] })
      qc.invalidateQueries({ queryKey: ["books"] })
    },
  })

  const returnCard = useMutation({
    mutationFn: async (card: LoanCard) => {
      if (card.returnDate) return
      const { data: book } = await api.get<Book>(`/books/${card.bookId}`)

      await api.patch(`/cards/${card.id}`, { returnDate: formatToday() })
      await api.patch(`/books/${book.id}`, { copies: book.copies + 1 })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cards"] })
      qc.invalidateQueries({ queryKey: ["books"] })
    },
  })

  return { issueCard, returnCard }
}
