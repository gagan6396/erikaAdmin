import { createSlice } from "@reduxjs/toolkit";

const initialState={
    admin:{
        id:"",
        gmail:"",

    }
}

export const adminSlice=createSlice({
    initialState,
    reducers:{

        login:(state,action)=>{
            admin={
                id:action.payload,
                gmail:action.payload
            }
        }

    }
})


export const {}=adminSlice.actions

export default adminSlice.reducer