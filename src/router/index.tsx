import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { DashboardPage } from '@/pages/Dashboard'
import { AnalyticsPage } from '@/pages/Analytics'
import { CultivationViewPage } from '@/pages/CultivationView'
import { AlertsPage } from '@/pages/Alerts'
import { AIAssistantPage } from '@/pages/AIAssistant'
import { ProfilePage } from '@/pages/Profile'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'cultivos', element: <CultivationViewPage /> },
      { path: 'alertas', element: <AlertsPage /> },
      { path: 'asistente', element: <AIAssistantPage /> },
      { path: 'perfil', element: <ProfilePage /> },
    ],
  },
])
