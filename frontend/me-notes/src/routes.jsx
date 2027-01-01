import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import { HomePage } from './components/homepage.jsx'
import { ProfilePage } from './components/profilepage.jsx'
import { LoginPage} from './components/loginPage.jsx'
import { SignUpPage} from './components/signuppage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'


const routes = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/home" replace />,
      },
      {
        path: 'home',
        element: <ProtectedRoute><HomePage /></ProtectedRoute>,
      },
      {
        path: 'profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignUpPage />,
  },
])

export default routes
