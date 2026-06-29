import { configureStore } from '@reduxjs/toolkit';
import accountReducer from './features/account/accountSlice.js';

const store = configureStore({
  reducer: {
    account: accountReducer,
  },
});

export default store;
