import React, { useState, useEffect } from 'react';
import { courseAPI, enrollmentAPI } from '../../services/api';
import Alert from '../common/Alert';
import Loader from '../common/Loader';

const CATEGORIES = ['All', 'Programming', 'Design', 'Business', 'Science', 'Mathematics', 'Language', 'Other'];

const BrowseCourses = () => {
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [selectedCourse, setSelectedCourse] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;

      const [coursesRes, enrollmentsRes] = await Promise.all([
        courseAPI.getAll(params),
        enrollmentAPI.getMyEnrollments(),
      ]);

      setCourses(coursesRes.data.data);
      setEnrolledIds(enrollmentsRes.data.data.map((e) => e.course._id));
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to load courses. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleEnroll = async (courseId) => {
    setActionLoading(courseId);
    setAlert({ type: '', message: '' });
    try {
      const res = await enrollmentAPI.enroll(courseId);
      setAlert({ type: 'success', message: res.data.message });
      setEnrolledIds([...enrolledIds, courseId]);
      setCourses(courses.map((c) => c._id === courseId ? { ...c, currentEnrollment: c.currentEnrollment + 1 } : c));
    } catch (err) {
      setAlert({ type: 'danger', message: err.response?.data?.message || 'Enrollment failed.' });
    } finally {
      setActionLoading('');
    }
  };

  const getSeatsInfo = (course) => {
    const available = course.maxEnrollment - course.currentEnrollment;
    if (available <= 0) return { label: 'Full', cls: 'seats-full' };
    if (available <= 5) return { label: `${available} seat${available > 1 ? 's' : ''} left`, cls: 'seats-limited' };
    return { label: `${available} seats available`, cls: 'seats-available' };
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Courses</h1>
          <p className="page-subtitle">Find and enroll in courses that interest you</p>
        </div>
      </div>

      {alert.message && (
        <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Search & Filter */}
      <form onSubmit={handleSearch} className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by title or instructor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="form-control" style={{ width: 'auto', minWidth: 150 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
        <button type="button" className="btn btn-outline" onClick={() => { setSearch(''); setCategory('All'); setTimeout(fetchData, 0); }}>Clear</button>
      </form>

      {loading ? (
        <Loader />
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <p className="empty-state-text">No courses found</p>
          <p className="empty-state-sub">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => {
            const isEnrolled = enrolledIds.includes(course._id);
            const seats = getSeatsInfo(course);
            return (
              <div key={course._id} className="course-card">
                <span className="course-category">{course.category}</span>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-desc">{course.description}</p>
                <div className="course-meta">
                  <span className="meta-item">👤 {course.instructor}</span>
                  <span className="meta-item">⏱ {course.duration}</span>
                  <span className="meta-item">⭐ {course.credits} Credits</span>
                </div>
                <span className={`course-seats ${seats.cls}`}>{seats.label}</span>
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button className="btn btn-outline btn-sm" onClick={() => setSelectedCourse(course)}>
                    View Details
                  </button>
                  {isEnrolled ? (
                    <button className="btn btn-success btn-sm" disabled>✓ Enrolled</button>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleEnroll(course._id)}
                      disabled={actionLoading === course._id || course.currentEnrollment >= course.maxEnrollment}
                    >
                      {actionLoading === course._id ? 'Enrolling...' : 'Enroll'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div className="modal-overlay" onClick={() => setSelectedCourse(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedCourse.title}</h2>
              <button className="modal-close" onClick={() => setSelectedCourse(null)}>×</button>
            </div>
            <span className="course-category">{selectedCourse.category}</span>
            <p style={{ marginTop: '12px', marginBottom: '16px', color: 'var(--text-secondary)' }}>
              {selectedCourse.description}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              {[
                ['👤 Instructor', selectedCourse.instructor],
                ['⏱ Duration', selectedCourse.duration],
                ['⭐ Credits', selectedCourse.credits],
                ['👥 Enrolled', `${selectedCourse.currentEnrollment} / ${selectedCourse.maxEnrollment}`],
              ].map(([label, value]) => (
                <div key={label} style={{ background: 'var(--bg)', borderRadius: 'var(--radius)', padding: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
                  <div style={{ fontWeight: 600 }}>{value}</div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedCourse(null)}>Close</button>
              {!enrolledIds.includes(selectedCourse._id) && selectedCourse.currentEnrollment < selectedCourse.maxEnrollment && (
                <button
                  className="btn btn-primary"
                  onClick={() => { handleEnroll(selectedCourse._id); setSelectedCourse(null); }}
                >
                  Enroll Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseCourses;
