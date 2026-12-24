import { createBrowserRouter, Navigate } from "react-router-dom";
import Signin from "./components/Signin";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import { boardList } from "./components/Boards";
import PrivateRoute from "./components/PrivateRoute";

export const router: ReturnType<typeof createBrowserRouter> = createBrowserRouter([
    { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/signin', element: <Signin /> },
    { path: '/signup', element: <Signup /> },
    { path: '/dashboard', element: <PrivateRoute><Dashboard boards={boardList.map(board => board.board)} /></PrivateRoute> },
])