import React, { useState, useEffect } from 'react';
import { enrollmentAPI } from '../../services/api';
import Alert from '../common/Alert';
import Loader from '../common/Loader';

const MyEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [confirmId, setConfirmId] = useState(null);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const res = await enrollmentAPI.getMyEnrollments();
      setEnrollments(res.data.data);
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to load your enrollments.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleUnenroll = async (courseId) => {
    setActionLoading(courseId);
    setAlert({ type: '', message: '' });
    try {
      const res = await enrollmentAPI.unenroll(courseId);
      setAlert({ type: 'success', message: res.data.message });
      setEnrollments(enrollments.filter((e) => e.course._id !== courseId));
    } catch (err) {
      setAlert({ type: 'danger', message: err.response?.data?.message || 'Unenrollment failed.' });
    } finally {
      setActionLoading('');
      setConfirmId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Enrollments</h1>
          <p className="page-subtitle">Courses you are currently enrolled in</p>
        </div>
        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '10px 20px', borderRadius: 'var(--radius-lg)', fontWeight: 600 }}>
          {enrollments.length} Course{enrollments.length !== 1 ? 's' : ''} Enrolled
        </div>
      </div>

      {alert.message && (
        <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {enrollments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-text">No enrollments yet</p>
          <p className="empty-state-sub">Browse available courses and enroll to get started.</p>
          <a href="/courses" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Courses</a>
        </div>
      ) : (
        <div className="courses-grid">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            return (
              <div key={enrollment._id} className="course-card" style={{ borderLeft: '4px solid var(--success)' }}>
                <span className="course-category">{course.category}</span>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-desc">{course.description}</p>
                <div className="course-meta">
                  <span className="meta-item">👤 {course.instructor}</span>
                  <span className="meta-item">⏱ {course.duration}</span>
                  <span className="meta-item">⭐ {course.credits} Credits</span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <span className="badge badge-success" style={{ marginBottom: '12px' }}>✓ Active</span>
                <div style={{ marginTop: 'auto' }}>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => setConfirmId(course._id)}
                    disabled={actionLoading === course._id}
                  >
                    Unenroll
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Unenroll Modal */}
      {confirmId && (
        <div className="modal-overlay" onClick={() => setConfirmId(null)}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Confirm Unenrollment</h2>
              <button className="modal-close" onClick={() => setConfirmId(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Are you sure you want to unenroll from this course? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setConfirmId(null)}>Cancel</button>
              <button
                className="btn btn-danger"
                onClick={() => handleUnenroll(confirmId)}
                disabled={!!actionLoading}
              >
                {actionLoading ? 'Unenrolling...' : 'Confirm Unenroll'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEnrollments;
