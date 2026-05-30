import { createBrowserRouter } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Workouts from './pages/Workouts'
import Diet from './pages/Diet'
import Habits from './pages/Habits'
import Tasks from './pages/Tasks'
import Water from './pages/Water'
import Reminders from './pages/Reminders'
import Subscriptions from './pages/Subscriptions'
import Books from './pages/Books'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'workouts', element: <Workouts /> },
      { path: 'diet', element: <Diet /> },
      { path: 'habits', element: <Habits /> },
      { path: 'tasks', element: <Tasks /> },
      { path: 'water', element: <Water /> },
      { path: 'reminders', element: <Reminders /> },
      { path: 'subscriptions', element: <Subscriptions /> },
      { path: 'books', element: <Books /> },
    ],
  },
])
