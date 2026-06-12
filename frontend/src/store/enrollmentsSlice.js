import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { enrollmentAPI } from '../services/api';

export const fetchMyEnrollments = createAsyncThunk(
  'enrollments/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const res = await enrollmentAPI.getMyEnrollments();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch enrollments.');
    }
  }
);

export const enrollInCourse = createAsyncThunk(
  'enrollments/enroll',
  async (courseId, { rejectWithValue }) => {
    try {
      const res = await enrollmentAPI.enroll(courseId);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Enrollment failed.');
    }
  }
);

export const unenrollFromCourse = createAsyncThunk(
  'enrollments/unenroll',
  async (courseId, { rejectWithValue }) => {
    try {
      const res = await enrollmentAPI.unenroll(courseId);
      return { courseId, message: res.data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Unenrollment failed.');
    }
  }
);

export const fetchAllEnrollments = createAsyncThunk(
  'enrollments/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await enrollmentAPI.getAllAdmin();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch enrollments.');
    }
  }
);

export const fetchAllStudents = createAsyncThunk(
  'enrollments/fetchStudents',
  async (_, { rejectWithValue }) => {
    try {
      const res = await enrollmentAPI.getAllStudents();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch students.');
    }
  }
);

const enrollmentsSlice = createSlice({
  name: 'enrollments',
  initialState: {
    myEnrollments: [],
    allEnrollments: [],
    students: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearEnrollmentMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; state.successMessage = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchMyEnrollments.pending, pending)
      .addCase(fetchMyEnrollments.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments = action.payload;
      })
      .addCase(fetchMyEnrollments.rejected, rejected)

      .addCase(enrollInCourse.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(enrollInCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments.push(action.payload.data);
        state.successMessage = action.payload.message;
      })
      .addCase(enrollInCourse.rejected, rejected)

      .addCase(unenrollFromCourse.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(unenrollFromCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments = state.myEnrollments.filter(
          (e) => e.course?._id !== action.payload.courseId
        );
        state.successMessage = action.payload.message;
      })
      .addCase(unenrollFromCourse.rejected, rejected)

      .addCase(fetchAllEnrollments.pending, pending)
      .addCase(fetchAllEnrollments.fulfilled, (state, action) => {
        state.loading = false;
        state.allEnrollments = action.payload;
      })
      .addCase(fetchAllEnrollments.rejected, rejected)

      .addCase(fetchAllStudents.pending, pending)
      .addCase(fetchAllStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload;
      })
      .addCase(fetchAllStudents.rejected, rejected);
  },
});

export const { clearEnrollmentMessages } = enrollmentsSlice.actions;
export default enrollmentsSlice.reducer;
