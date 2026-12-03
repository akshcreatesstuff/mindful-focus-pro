import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { practicePath, practices } from "../features/practices/practices";
import JournalEntry from "../pages/Journal/JournalEntry";
import Login from "../pages/Login/Login";
import Practice from "../pages/Practice/Practice";
import { protectedPages } from "./pages";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "login", element: <Login /> },
      {
        element: <ProtectedRoute />,
        children: [
          ...protectedPages.map(({ path, Component }) =>
            path === "/" ? { index: true, Component } : { path, Component },
          ),
          { path: "/journal/:entryId", Component: JournalEntry },
          // One page for each practice. The key starts each page fresh.
          ...practices.map((practice) => ({
            path: practicePath(practice.id),
            element: <Practice key={practice.id} practice={practice} />,
          })),
        ],
      },
      { path: "*", element: <div className="page">Page not found</div> },
    ],
  },
]);
