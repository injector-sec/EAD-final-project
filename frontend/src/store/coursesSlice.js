import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { courseAPI } from '../services/api';

// Async thunks
export const fetchCourses = createAsyncThunk(
  'courses/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await courseAPI.getAll(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch courses.');
    }
  }
);

export const fetchAdminCourses = createAsyncThunk(
  'courses/fetchAdmin',
  async (_, { rejectWithValue }) => {
    try {
      const res = await courseAPI.getAllAdmin();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch courses.');
    }
  }
);

export const createCourse = createAsyncThunk(
  'courses/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await courseAPI.create(data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create course.');
    }
  }
);

export const updateCourse = createAsyncThunk(
  'courses/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await courseAPI.update(id, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update course.');
    }
  }
);

export const patchCourse = createAsyncThunk(
  'courses/patch',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await courseAPI.patch(id, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update course.');
    }
  }
);

export const deleteCourse = createAsyncThunk(
  'courses/delete',
  async (id, { rejectWithValue }) => {
    try {
      const res = await courseAPI.delete(id);
      return { id, message: res.data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete course.');
    }
  }
);

const coursesSlice = createSlice({
  name: 'courses',
  initialState: {
    courses: [],
    total: 0,
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearCourseMessages(state) {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; state.successMessage = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchCourses.pending, pending)
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchCourses.rejected, rejected)

      .addCase(fetchAdminCourses.pending, pending)
      .addCase(fetchAdminCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload;
      })
      .addCase(fetchAdminCourses.rejected, rejected)

      .addCase(createCourse.pending, pending)
      .addCase(createCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.courses.unshift(action.payload.data);
        state.successMessage = action.payload.message;
      })
      .addCase(createCourse.rejected, rejected)

      .addCase(updateCourse.pending, pending)
      .addCase(updateCourse.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.courses.findIndex((c) => c._id === action.payload.data._id);
        if (idx !== -1) state.courses[idx] = action.payload.data;
        state.successMessage = action.payload.message;
      })
      .addCase(updateCourse.rejected, rejected)

      .addCase(patchCourse.pending, pending)
      .addCase(patchCourse.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.courses.findIndex((c) => c._id === action.payload.data._id);
        if (idx !== -1) state.courses[idx] = action.payload.data;
        state.successMessage = action.payload.message;
      })
      .addCase(patchCourse.rejected, rejected)

      .addCase(deleteCourse.pending, pending)
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = state.courses.filter((c) => c._id !== action.payload.id);
        state.successMessage = action.payload.message;
      })
      .addCase(deleteCourse.rejected, rejected);
  },
});

export const { clearCourseMessages } = coursesSlice.actions;
export default coursesSlice.reducer;
