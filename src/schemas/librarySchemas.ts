import * as z from "zod"

export const bookSchema = z.object({
  title: z.string().trim().min(1, "Назва книги обов'язкова"),
  author: z.string().trim().min(1, "Ім'я автора обов'язкове"),
  year: z
    .number("Вкажіть рік видання")
    .int("Рік має бути цілим числом")
    .min(1, "Рік видання має бути не менше 1"),
  publisher: z.string().trim().min(1, "Назва видавництва обов'язкова"),
  pages: z
    .number("Вкажіть кількість сторінок")
    .int("Кількість сторінок має бути цілим числом")
    .min(1, "Кількість сторінок має бути >= 1"),
  copies: z
    .number("Вкажіть кількість примірників")
    .int("Кількість примірників має бути цілим числом")
    .min(0, "Кількість примірників не може бути від'ємною"),
})


export type BookFormValues = z.infer<typeof bookSchema>

export const visitorSchema = z.object({
  fullName: z.string().trim().min(1, "ПІБ обов'язкове"),
  phone: z
    .string()
    .trim()
    .min(1, "Номер телефону обов'язковий")
    .regex(/^[0-9\s-]+$/, "Допускаються лише цифри, пробіл і дефіс"),
})

export type VisitorFormValues = z.infer<typeof visitorSchema>

export const newCardSchema = z.object({
  visitorId: z.string().min(1, "Оберіть відвідувача"),
  bookId: z.string().min(1, "Оберіть книгу"),
})

export type NewCardFormValues = z.infer<typeof newCardSchema>
