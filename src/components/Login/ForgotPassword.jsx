import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom';
import axios from "axios"


function ForgotPassword() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        setSuccess('');
        
        try {
            console.log(data.email);
            const res = await axios.post('/api/v1/admin/forgotPassword', data);
            console.log(res);
            
            if (res.data.success) {
                setSuccess('Password reset email sent successfully!');
            } else {
                setError(res.data.message || 'Failed to send reset email');
            }
        } catch (error) {
            console.error('Forgot password error:', error);
            setError(error.response?.data?.message || 'Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    const { register, handleSubmit, watch, formState: { errors } } = useForm();

  return (
    <div className="bg-[url('C:\Users\Gagan\Desktop\erika\erikaAdmin\src\components\Login\vivid-blurred-colorful-background.jpg')] bg-no-repeat bg-cover bg-center min-h-screen w-full flex justify-center items-center py-10 sm:py-16 md:py-20 lg:py-24"
>
      <div className=' rounded-2xl shadow-2xl  bg-[rgba(256,256,256,.2)] p-5 md:p-[100px]'>
        <p className=' py-5 text-xl text-black text-center'>Reset Your Password here</p>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        )}
        
        <div className=''>
        <form className='py-3' onSubmit={handleSubmit(onSubmit)}>
            <div className='space-y-4'>

            <div>
            <input 
              type='email' 
              className='border shadow-xl outline-0 border-white  rounded text-black p-3 w-full' 
              placeholder='Email'  
              {...register("email", { 
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address"
                }
              })} 
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>
           
            <div className='w-full '>
            <button 
              type='submit' 
              disabled={loading}
              className='w-1/2 mx-[80px] shadow-xl cursor-pointer border border-black text-black rounded p-2 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {loading ? 'Sending...' : 'Mail Me!'}
            </button>
            </div>

            </div>
            
        </form>
        <div>
            <Link to={'/'}><p className='text-black hover:underline cursor-pointer w-1/2 mx-[120px]'>Login Here</p> </Link>
        </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
