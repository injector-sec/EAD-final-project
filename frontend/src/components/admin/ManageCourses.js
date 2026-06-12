import React, { useState, useEffect } from 'react';
import { courseAPI } from '../../services/api';
import Alert from '../common/Alert';
import Loader from '../common/Loader';

const CATEGORIES = ['Programming', 'Design', 'Business', 'Science', 'Mathematics', 'Language', 'Other'];

const emptyForm = {
  title: '', description: '', instructor: '', category: 'Programming',
  duration: '', credits: '', maxEnrollment: '', isActive: true,
};

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [viewCourse, setViewCourse] = useState(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await courseAPI.getAllAdmin();
      setCourses(res.data.data);
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to load courses.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const openAddModal = () => {
    setEditingCourse(null);
    setFormData(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title, description: course.description, instructor: course.instructor,
      category: course.category, duration: course.duration, credits: course.credits,
      maxEnrollment: course.maxEnrollment, isActive: course.isActive,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Title is required.';
    if (!formData.description.trim()) errors.description = 'Description is required.';
    else if (formData.description.length < 10) errors.description = 'Description must be at least 10 characters.';
    if (!formData.instructor.trim()) errors.instructor = 'Instructor name is required.';
    if (!formData.duration.trim()) errors.duration = 'Duration is required.';
    if (!formData.credits) errors.credits = 'Credits are required.';
    else if (formData.credits < 1 || formData.credits > 6) errors.credits = 'Credits must be between 1 and 6.';
    if (!formData.maxEnrollment) errors.maxEnrollment = 'Max enrollment is required.';
    else if (formData.maxEnrollment < 1) errors.maxEnrollment = 'Max enrollment must be at least 1.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setSubmitLoading(true);
    setAlert({ type: '', message: '' });
    try {
      let res;
      if (editingCourse) {
        res = await courseAPI.update(editingCourse._id, formData);
        setCourses(courses.map((c) => c._id === editingCourse._id ? res.data.data : c));
      } else {
        res = await courseAPI.create(formData);
        setCourses([res.data.data, ...courses]);
      }
      setAlert({ type: 'success', message: res.data.message });
      setModalOpen(false);
    } catch (err) {
      setAlert({ type: 'danger', message: err.response?.data?.message || 'Operation failed.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleActive = async (course) => {
    try {
      const res = await courseAPI.patch(course._id, { isActive: !course.isActive });
      setCourses(courses.map((c) => c._id === course._id ? res.data.data : c));
      setAlert({ type: 'success', message: res.data.message });
    } catch (err) {
      setAlert({ type: 'danger', message: err.response?.data?.message || 'Update failed.' });
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await courseAPI.delete(deleteId);
      setCourses(courses.filter((c) => c._id !== deleteId));
      setAlert({ type: 'success', message: res.data.message });
      setDeleteId(null);
    } catch (err) {
      setAlert({ type: 'danger', message: err.response?.data?.message || 'Delete failed.' });
      setDeleteId(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    if (formErrors[name]) setFormErrors({ ...formErrors, [name]: '' });
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Courses</h1>
          <p className="page-subtitle">{courses.length} courses total</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Add Course</button>
      </div>

      {alert.message && (
        <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <p className="empty-state-text">No courses yet</p>
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={openAddModal}>Add First Course</button>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Credits</th>
                <th>Enrollment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{course.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{course.duration}</div>
                  </td>
                  <td><span className="badge badge-primary">{course.category}</span></td>
                  <td>{course.instructor}</td>
                  <td>{course.credits}</td>
                  <td>
                    <div style={{ fontSize: '13px' }}>
                      {course.currentEnrollment} / {course.maxEnrollment}
                    </div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', marginTop: '4px', width: '80px' }}>
                      <div style={{ height: '100%', background: 'var(--primary)', borderRadius: '2px', width: `${Math.min((course.currentEnrollment / course.maxEnrollment) * 100, 100)}%` }} />
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${course.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {course.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => setViewCourse(course)}>View</button>
                      <button className="btn btn-primary btn-sm" onClick={() => openEditModal(course)}>Edit</button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleToggleActive(course)}>
                        {course.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(course._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label">Course Title *</label>
                <input name="title" className={`form-control ${formErrors.title ? 'error' : ''}`} value={formData.title} onChange={handleChange} placeholder="e.g. Introduction to Python" />
                {formErrors.title && <p className="form-error">{formErrors.title}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea name="description" className={`form-control ${formErrors.description ? 'error' : ''}`} value={formData.description} onChange={handleChange} rows={3} placeholder="Course description..." style={{ resize: 'vertical' }} />
                {formErrors.description && <p className="form-error">{formErrors.description}</p>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Instructor *</label>
                  <input name="instructor" className={`form-control ${formErrors.instructor ? 'error' : ''}`} value={formData.instructor} onChange={handleChange} placeholder="Instructor name" />
                  {formErrors.instructor && <p className="form-error">{formErrors.instructor}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select name="category" className="form-control" value={formData.category} onChange={handleChange}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Duration *</label>
                  <input name="duration" className={`form-control ${formErrors.duration ? 'error' : ''}`} value={formData.duration} onChange={handleChange} placeholder="e.g. 8 weeks" />
                  {formErrors.duration && <p className="form-error">{formErrors.duration}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Credits (1–6) *</label>
                  <input name="credits" type="number" min="1" max="6" className={`form-control ${formErrors.credits ? 'error' : ''}`} value={formData.credits} onChange={handleChange} />
                  {formErrors.credits && <p className="form-error">{formErrors.credits}</p>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Max Enrollment *</label>
                  <input name="maxEnrollment" type="number" min="1" className={`form-control ${formErrors.maxEnrollment ? 'error' : ''}`} value={formData.maxEnrollment} onChange={handleChange} />
                  {formErrors.maxEnrollment && <p className="form-error">{formErrors.maxEnrollment}</p>}
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: '28px', gap: '8px' }}>
                  <input type="checkbox" name="isActive" id="isActive" checked={formData.isActive} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
                  <label htmlFor="isActive" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Active Course</label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Saving...' : editingCourse ? 'Update Course' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Delete Course</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Are you sure you want to permanently delete this course? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleteLoading}>
                {deleteLoading ? 'Deleting...' : 'Delete Course'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {viewCourse && (
        <div className="modal-overlay" onClick={() => setViewCourse(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{viewCourse.title}</h2>
              <button className="modal-close" onClick={() => setViewCourse(null)}>×</button>
            </div>
            <span className="course-category">{viewCourse.category}</span>
            <p style={{ margin: '12px 0 16px', color: 'var(--text-secondary)' }}>{viewCourse.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {[
                ['Instructor', viewCourse.instructor],
                ['Duration', viewCourse.duration],
                ['Credits', viewCourse.credits],
                ['Max Enrollment', viewCourse.maxEnrollment],
                ['Current Enrollment', viewCourse.currentEnrollment],
                ['Status', viewCourse.isActive ? 'Active' : 'Inactive'],
              ].map(([label, value]) => (
                <div key={label} style={{ background: 'var(--bg)', padding: '10px', borderRadius: 'var(--radius)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</div>
                  <div style={{ fontWeight: 600, marginTop: '2px' }}>{value}</div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setViewCourse(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { openEditModal(viewCourse); setViewCourse(null); }}>Edit Course</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCourses;
