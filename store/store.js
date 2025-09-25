import { configureStore } from "@reduxjs/toolkit";
import adminReducer from '../features/userSlice'


export const store=configureStore({
    reducer:adminReducer
})