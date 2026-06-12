import React, { useState, useEffect } from 'react';
import { courseAPI, enrollmentAPI } from '../../services/api';
import Loader from '../common/Loader';
import Alert from '../common/Alert';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ courses: 0, activeCourses: 0, students: 0, enrollments: 0 });
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [coursesRes, studentsRes, enrollmentsRes] = await Promise.all([
          courseAPI.getAllAdmin(),
          enrollmentAPI.getAllStudents(),
          enrollmentAPI.getAllAdmin(),
        ]);

        const allCourses = coursesRes.data.data;
        setStats({
          courses: allCourses.length,
          activeCourses: allCourses.filter((c) => c.isActive).length,
          students: studentsRes.data.count,
          enrollments: enrollmentsRes.data.count,
        });
        setRecentCourses(allCourses.slice(0, 5));
        setRecentEnrollments(enrollmentsRes.data.data.slice(0, 5));
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of the course enrollment portal</p>
        </div>
      </div>

      {error && <Alert type="danger" message={error} />}

      <div className="stats-grid">
        {[
          { icon: '📚', label: 'Total Courses', value: stats.courses },
          { icon: '✅', label: 'Active Courses', value: stats.activeCourses },
          { icon: '🎓', label: 'Total Students', value: stats.students },
          { icon: '📋', label: 'Active Enrollments', value: stats.enrollments },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Recent Courses */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Courses</h2>
            <a href="/admin/courses" className="btn btn-outline btn-sm">View All</a>
          </div>
          {recentCourses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No courses yet</p>
          ) : (
            <div>
              {recentCourses.map((course) => (
                <div key={course._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '14px' }}>{course.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{course.instructor}</div>
                  </div>
                  <span className={`badge ${course.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {course.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Enrollments */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Enrollments</h2>
          </div>
          {recentEnrollments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No enrollments yet</p>
          ) : (
            <div>
              {recentEnrollments.map((enrollment) => (
                <div key={enrollment._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '14px' }}>{enrollment.student?.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{enrollment.course?.title}</div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {new Date(enrollment.enrolledAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
