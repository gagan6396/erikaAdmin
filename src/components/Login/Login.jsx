import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Login() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        
        try {
            const result = await login(data);
            console.log('Login result:', result); // Debug log
            
            if (result.success) {
                // Navigate immediately after successful login
                navigate('/dashboard', { replace: true });
            } else {
                setError(result.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            setError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    const { register, handleSubmit, watch, formState: { errors } } = useForm();

  return (
    <div className="bg-[url('C:\Users\Gagan\Desktop\erika\erikaAdmin\src\components\Login\vivid-blurred-colorful-background.jpg')] bg-no-repeat bg-cover bg-center min-h-screen w-full flex justify-center items-center py-10 sm:py-16 md:py-20 lg:py-24"
>
      <div className=' rounded-2xl shadow-2xl  bg-[rgba(256,256,256,.2)] p-5 md:p-[100px]'>
        <p className=' py-5 text-xl text-black text-center'>Hi Admin, Login with your credentials</p>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        <div className=''>
        <form className='py-3' onSubmit={handleSubmit(onSubmit)}>
            <div className='space-y-4'>

            <div>
            <input 
              type='text' 
              className='border shadow-xl outline-0 border-white  rounded text-black p-3 w-full' 
              placeholder='Username or email'  
              {...register("email", { required: "Email is required" })} 
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <div>
            <input 
              type='password' 
              className='w-full shadow-xl border outline-0 border-white  rounded text-black p-3 ' 
              placeholder='Password..' 
              {...register("password", { required: "Password is required" })} 
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>
            <div className='w-full '>
             
            <button 
              type='submit' 
              disabled={loading}
              className='w-1/2 mx-[80px] shadow-xl cursor-pointer border border-white text-black rounded p-2 disabled:opacity-50 disabled:cursor-not-allowed' 
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
           
            </div>

            </div>
            
        </form>
        <div>
            <Link to={'/forgotpassword'}><p className='text-black hover:underline cursor-pointer w-1/2 mx-[100px]'>Forgot Password</p></Link>
        </div>
        </div>
      </div>
    </div>
  )
}

export default Login
