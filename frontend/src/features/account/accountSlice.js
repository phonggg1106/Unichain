import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  address: null,
  balance: 0,
  status: false,
};

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    login(state, action) {
      return {
        ...state,
        ...action.payload,
      };
    },
  },
});

export const { login } = accountSlice.actions;
export default accountSlice.reducer;
