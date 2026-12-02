import {createBrowserRouter, Navigate} from "react-router";
import {BooksPage} from "./pages/BooksPage";
import {VisitorsPage} from "./pages/VisitorsPage";
import {CardsPage} from "./pages/CardsPage";
import {StatisticsPage} from "./pages/StatisticsPage";
import {NotFoundPage} from "./pages/NotFoundPage";
import RootLayout from "./layouts/RootLayout";
import { ErrorPage } from "./pages/ErrorPage";

export const router = createBrowserRouter([
    {
        path: "/",
        Component: RootLayout,
        ErrorBoundary: ErrorPage,
        children: [
            {index: true, element: <Navigate to="/books" replace />},
            {path: "books", element: <BooksPage />},
            {path: "visitors", element: <VisitorsPage />},
            {path: "cards", element: <CardsPage />},
            {path: "statistics", element: <StatisticsPage />},
            {path: "*", element: <NotFoundPage />}
        ]
    }
]);