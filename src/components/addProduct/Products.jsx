import React from 'react'
import { useForm } from 'react-hook-form'

function Products() {
    const { register, handleSubmit, watch, formState: { errors } } = useForm();
    
  return (
    <div>
      <div>
        <p className='text-3xl font-bold'>Add new Product</p>
        <div>
            {/* The button to open modal */}
<label htmlFor="my_modal_6" className="btn">Add Product</label>

{/* Put this part before </body> tag */}
<input type="checkbox" id="my_modal_6" className="modal-toggle" />
<div className="modal" role="dialog">
  <div className="modal-box">
    <h3 className="text-lg font-bold">Add New Product Here</h3>
    <p className="py-4">
        <form onSubmit={handleSubmit}>
            <div>
            <input  placeholder='Input Title' {...register("Title")} />
            </div>
        </form>
    </p>
    <div className="modal-action">
      <label htmlFor="my_modal_6" className="btn">Close!</label>
    </div>
  </div>
</div>
        </div>
      </div>
    </div>
  )
}

export default Products
