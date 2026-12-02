import { isRouteErrorResponse, Link, useRouteError } from "react-router"

export function ErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Невідома помилка"

  return (
    <div className="not-found">
      <h2>Щось пішло не так</h2>
      <p>{message}</p>
      <Link to="/books">Повернутися на головну</Link>
    </div>
  )
}