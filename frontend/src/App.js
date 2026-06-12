import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { useSelector } from 'react-redux';
import store from './store/store';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import BrowseCourses from './components/student/BrowseCourses';
import MyEnrollments from './components/student/MyEnrollments';
import AdminDashboard from './components/admin/AdminDashboard';
import ManageCourses from './components/admin/ManageCourses';
import AdminStudents from './components/admin/AdminStudents';
import './styles/global.css';

const AppRoutes = () => {
  // Read user from Redux store (single source of truth)
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      {user && <Navbar />}
      <div className={user ? 'main-content' : ''}>
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/courses'} replace />}
          />
          <Route
            path="/register"
            element={!user ? <Register /> : <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/courses'} replace />}
          />

          {/* Student routes */}
          <Route path="/courses"        element={<ProtectedRoute role="student"><BrowseCourses /></ProtectedRoute>} />
          <Route path="/my-enrollments" element={<ProtectedRoute role="student"><MyEnrollments /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/courses"   element={<ProtectedRoute role="admin"><ManageCourses /></ProtectedRoute>} />
          <Route path="/admin/students"  element={<ProtectedRoute role="admin"><AdminStudents /></ProtectedRoute>} />

          {/* Default redirect */}
          <Route
            path="/"
            element={user
              ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/courses'} replace />
              : <Navigate to="/login" replace />}
          />
          <Route
            path="*"
            element={
              <div className="empty-state" style={{ paddingTop: '80px' }}>
                <div className="empty-state-icon">🔍</div>
                <p className="empty-state-text">Page not found</p>
                <a href="/" className="btn btn-primary" style={{ marginTop: '16px' }}>Go Home</a>
              </div>
            }
          />
        </Routes>
      </div>
    </>
  );
};

function App() {
  return (
    // Redux Provider is the single source of truth — no AuthContext needed
    <Provider store={store}>
      <Router>
        <div className="app-container">
          <AppRoutes />
        </div>
      </Router>
    </Provider>
  );
}

export default App;
