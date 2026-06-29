import { Navigate, createBrowserRouter } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import { WritePage } from '../pages/WritePage'
import { EmailsPage } from '../pages/EmailsPage'
import { SettingsPage } from '../pages/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <WritePage /> },
      { path: 'emails', element: <EmailsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'prompts', element: <Navigate to="/" replace /> },
      { path: 'account', element: <Navigate to="/settings" replace /> },
    ],
  },
])
