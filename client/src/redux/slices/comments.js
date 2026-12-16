
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../axios';

const initialState = {
    items: [],
    status: 'loading'
};

// Получаем последние комментарии
export const fetchComments = createAsyncThunk(
    'comments/fetchComments',
    async () => {
        const { data } = await axios.get('/comments');
        return data;
    }
);

const commentsSlice = createSlice({
    name: 'comments',
    initialState,
    reducers: {},
    extraReducers: {
        [fetchComments.pending]: (state) => {
            state.items = [];
            state.status = 'loading';
        },
        [fetchComments.fulfilled]: (state, action) => {
            state.items = action.payload;
            state.status = 'loaded';
        },
        [fetchComments.rejected]: (state) => {
            state.items = [];
            state.status = 'error';
        }
    }
});

export const commentsReducer = commentsSlice.reducer;