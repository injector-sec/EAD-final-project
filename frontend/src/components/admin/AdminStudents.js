import React, { useState, useEffect } from 'react';
import { enrollmentAPI } from '../../services/api';
import Loader from '../common/Loader';
import Alert from '../common/Alert';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, enrollmentsRes] = await Promise.all([
          enrollmentAPI.getAllStudents(),
          enrollmentAPI.getAllAdmin(),
        ]);
        setStudents(studentsRes.data.data);
        setEnrollments(enrollmentsRes.data.data);
      } catch (err) {
        setError('Failed to load student data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStudentEnrollments = (studentId) =>
    enrollments.filter((e) => e.student?._id === studentId);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{students.length} registered students</p>
        </div>
      </div>

      {error && <Alert type="danger" message={error} />}

      <div className="search-bar">
        <div className="search-input-wrap" style={{ maxWidth: '400px' }}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <p className="empty-state-text">No students found</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Enrolled Courses</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const studentEnrollments = getStudentEnrollments(student._id);
                return (
                  <tr key={student._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px', flexShrink: 0 }}>
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ fontWeight: 500 }}>{student.name}</div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                    <td>
                      <span className="badge badge-primary">{studentEnrollments.length} course{studentEnrollments.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelectedStudent(student)}>
                        View Enrollments
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Student Enrollment Detail Modal */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedStudent.name}'s Enrollments</h2>
              <button className="modal-close" onClick={() => setSelectedStudent(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '14px' }}>
              📧 {selectedStudent.email}
            </p>
            {getStudentEnrollments(selectedStudent._id).length === 0 ? (
              <div className="empty-state" style={{ padding: '30px' }}>
                <p className="empty-state-text">Not enrolled in any courses</p>
              </div>
            ) : (
              <div>
                {getStudentEnrollments(selectedStudent._id).map((e) => (
                  <div key={e._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg)', borderRadius: 'var(--radius)', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 500 }}>{e.course?.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Enrolled: {new Date(e.enrolledAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="badge badge-success">Active</span>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
