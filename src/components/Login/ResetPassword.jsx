import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Link } from 'react-router-dom';


function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const token = searchParams.get('id');
  
  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      console.log(data);
      console.log(token);
      
      if (data.password !== data.confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      
      const res = await axios.post('/api/v1/admin/updatePassword', { ...data, token });
      console.log(res);
      
      if (res.data.success) {
        setSuccess('Password updated successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 2000);
      } else {
        setError(res.data.message || 'Failed to update password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setError(error.response?.data?.message || 'Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  return (
    <div className="bg-[url('C:\Users\Gagan\Desktop\erika\erikaAdmin\src\components\Login\vivid-blurred-colorful-background.jpg')] bg-no-repeat bg-cover bg-center min-h-screen w-full flex justify-center items-center py-10 sm:py-16 md:py-20 lg:py-24"
>
      <div className=' rounded-2xl shadow-2xl  bg-[rgba(256,256,256,.2)] px-3 md:px-[100px] md:py-[50px]'>
        <p className=' py-5 text-xl text-white text-center'>Set New Password</p>
        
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
            <div className=' space-y-4'>

            <div className=''>
            <input 
              type='password' 
              className='border shadow-xl outline-0 border-white  rounded-4xl text-white px-4 py-2 w-full md:w-[350px]' 
              placeholder='New Password'  
              {...register("password", { 
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters"
                }
              })} 
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>
            <div>
            <input 
              type='password' 
              className='w-full shadow-xl border outline-0 border-white  rounded-4xl text-white px-4 py-2 ' 
              placeholder='Confirm Password' 
              {...register("confirmPassword", { 
                required: "Please confirm your password",
                validate: (val) => {
                  if (watch('password') != val) {
                    return "Passwords do not match";
                  }
                }
              })} 
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
            </div>
            <div className='w-full '>
            <button 
              type='submit' 
              disabled={loading}
              className='w-1/2 hover:bg-pink-400 transition-all duration-150 hover:border-none mx-[85px] shadow-xl cursor-pointer border border-white text-white rounded-4xl p-2 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {loading ? 'Updating...' : 'Reset'}
            </button>
            </div>

           <Link to={'/'}><p className='text-black hover:underline cursor-pointer w-1/2 mx-[120px]'>Login Here</p> </Link>
            
            </div>
            
        </form>
        
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
