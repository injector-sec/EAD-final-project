import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        🎓 CoursePortal
      </NavLink>

      <ul className="navbar-nav">
        {user?.role === 'student' && (
          <>
            <li>
              <NavLink to="/courses" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                Browse Courses
              </NavLink>
            </li>
            <li>
              <NavLink to="/my-enrollments" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                My Enrollments
              </NavLink>
            </li>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <li>
              <NavLink to="/admin/dashboard" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/courses" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                Manage Courses
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/students" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                Students
              </NavLink>
            </li>
          </>
        )}
      </ul>

      <div className="navbar-user">
        <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {user?.name}
        </span>
        <span className="user-badge">{user?.role}</span>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
