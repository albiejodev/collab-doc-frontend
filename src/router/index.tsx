import { createBrowserRouter } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProtectedRoute, PublicRoute } from './RouteGuards';
import { MainLayout } from '../layouts/MainLayout';
import { DocumentPage } from '../pages/DocumentPage';

export const router = createBrowserRouter([
  // Public Routes (only for unauthenticated users)
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  
  // Protected Routes (only for authenticated users)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: '/',
            element: <DashboardPage />,
          },
        ],
      },
      {
        path: '/documents/:id',
        element: <DocumentPage />,
      },
    ],
  },

  // Fallback Route
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
