import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import BlogDetailsPage from './pages/BlogDetailsPage.jsx';
import AuthorProfilePage from './pages/AuthorProfilePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import WriteBlogPage from './pages/WriteBlogPage.jsx';
import EditBlogPage from './pages/EditBlogPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<ExplorePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/blog/:id" element={<BlogDetailsPage />} />
              <Route path="/author/:id" element={<AuthorProfilePage />} />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/write" element={<WriteBlogPage />} />
                <Route path="/edit/:id" element={<EditBlogPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
