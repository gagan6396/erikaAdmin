import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

function Refferals() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm();

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmitForm,
    reset: resetEditForm,
  } = useForm();

  const [coupons, setCoupons] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [del, setDel] = useState(false);

  async function submitCoupon(data) {
    try {
      const res = await axios.post('/api/v2/discount/creatediscount', data);
      console.log('Coupon Added:', res.data);
      reset();
      getAll();
    } catch (error) {
      console.error('Add Coupon Error:', error.response?.data || error.message);
    }
  }

  console.log("EditProductHere",editProduct);
  


  async function getAll() {
    try {
      const allCoupons = await axios.get('/api/v2/discount/getalldiscounts');
      console.log("ALL COUPONS : ",allCoupons.data.resp);
      
      setCoupons(allCoupons.data.resp);
    } catch (error) {
      console.error('Fetch Coupons Error:', error.message);
    }
  }

  console.log("MY STATE RESPONSE",coupons);
  

  useEffect(() => {
    getAll();
  }, []);

  async function handleDelete(_id) {
    try {
      console.log("Delete hererer",_id);
      
      const res = await axios.delete('/api/v2/discount/deletediscount', {
        data: { _id },
      });
      console.log('Deleted:', res.data);
      getAll();
      setDel(false);
    } catch (error) {
      console.error('Delete Error:', error.message);
    }
  }

  const handleEditSubmit = async (data) => {
    console.log("INSIDE",data);
    
    try {
      const res = await axios.patch('/api/v2/discount/updatediscount', {
        _id: data._id,
        referrerDiscount: data.referrerDiscount,
        validity: data.validity
      });

      if (res.data.success) {
        setCoupons((prev) =>
          prev.map((c) => (c._id === editProduct._id ? res.data.updatedCoupon : c))
        );
        setEditProduct(null);
        resetEditForm();
        document.getElementById('edit_product_modal').checked = false;
       
      }
      window.location.reload()
    } catch (error) {
      console.error('Edit Coupon Error:', error.response?.data || error.message);
    }
  };

  return (
    <div>
      <div className="flex justify-between space-y-5">
        <p className="text-3xl font-bold">Add Referral Discount</p>
        <div>
          <label htmlFor="add_product_modal" className="btn">
            Add Referral Discount
          </label>
          <input type="checkbox" id="add_product_modal" className="modal-toggle" />
          <div className="modal" role="dialog">
            <div className="modal-box">
              <h3 className="text-lg font-bold">Add Referral Discount</h3>
              <form onSubmit={handleSubmit(submitCoupon)} className="space-y-2">
               
               
                <div className="border border-gray-400">
                  <input
                    placeholder="Discount in %"
                    type="number"
                    className="p-2 w-full"
                    {...register('referrerDiscount', { required: true })}
                  />
                </div>
                <div className="border border-gray-400">
                  <input
                    type="date"
                    className="p-2 w-full"
                    {...register('validity', { required: true })}
                  />
                </div>
                
                <div className="modal-action">
                  <input className="btn" type="submit" value="Add Referral Discount" />
                </div>
              </form>
              <div className="modal-action">
                <label htmlFor="add_product_modal" className="btn">
                  Close
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Coupon Cards */}
      <div className="flex flex-wrap justify-center gap-5">
        {coupons?.map((prod, index) => (
          <div key={index} className="max-w-sm rounded shadow-lg bg-white m-4">
            <div className="px-6 py-4">
              <p className="text-gray-700 text-base">Discount: {prod.referrerDiscount}%</p>
              <p className="text-gray-700 text-base">
                Expiry: {prod.validity?.substring(0, 10)}
              </p>
            </div>

            <div className="px-6 pt-4 pb-2">
              <label
                htmlFor="edit_product_modal"
                className="btn"
                onClick={() => setEditProduct(prod)}
              >
                Edit
              </label>
              <span
                className="inline-block rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2 cursor-pointer bg-red-300"
                onClick={() => setDel(true)}
              >
                Delete
              </span>

              {del && (
                <div
                  role="alert"
                  className="alert bg-blue-500 alert-vertical sm:alert-horizontal fixed bottom-10 right-3"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    className="stroke-info h-6 w-6 shrink-0"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>Are you sure you want to delete this referral discount?</span>
                  <div>
                    <button className="btn btn-sm" onClick={() => setDel(false)}>
                      No
                    </button>
                    <button
                      className="btn btn-sm btn-primary bg-red"
                      onClick={() => handleDelete(prod._id)}
                    >
                      YES
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <input type="checkbox" id="edit_product_modal" className="modal-toggle" />
      {editProduct && (
        <div className="modal" role="dialog">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Edit Referral Discount</h3>
            <form
              onSubmit={handleEditSubmitForm(handleEditSubmit)}
              className="space-y-2"
            >
             
              <input
                defaultValue={editProduct.referrerDiscount}
                {...registerEdit('referrerDiscount')}
                placeholder="Discount"
                type="number"
                className="p-2 w-full border"
              />
              <input
                defaultValue={editProduct.validity?.substring(0, 10)}
                type="date"
                {...registerEdit('validity')}
                className="p-2 w-full border"
              />
              <input
  type="hidden"
  value={editProduct._id}
  {...registerEdit('_id')}
/>
             
              <div className="modal-action">
                <label htmlFor="edit_product_modal" className="btn">
                  Cancel
                </label>
                <button type="submit" className="btn btn-primary">
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Refferals;



