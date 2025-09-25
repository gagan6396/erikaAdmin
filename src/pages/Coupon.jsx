import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

function Coupon() {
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
      const res = await axios.post('/api/v2/coupon/addcoupon', data);
      console.log('Coupon Added:', res.data);
      reset();
      getAll();
    } catch (error) {
      console.error('Add Coupon Error:', error.response?.data || error.message);
    }
  }

  async function getAll() {
    try {
      const allCoupons = await axios.get('/api/v2/coupon/fetchcoupon');
      setCoupons(allCoupons.data.coupon);
    } catch (error) {
      console.error('Fetch Coupons Error:', error.message);
    }
  }

  useEffect(() => {
    getAll();
  }, []);

  async function handleDelete(_id) {
    try {
      const res = await axios.delete('/api/v2/coupon/deletecoupon', {
        data: { _id },
      });
      console.log('Deleted:', res.data);
      getAll();
      setDel(false);
    } catch (error) {
      console.error('Delete Error:', error.message);
    }
  }

  async function handleResetUsage(_id) {
    try {
      const res = await axios.patch('/api/v2/coupon/resetusage', {
        _id,
      });
      console.log('Reset Usage:', res.data);
      getAll();
    } catch (error) {
      console.error('Reset Usage Error:', error.message);
    }
  }

  const handleEditSubmit = async (data) => {
    console.log("INSIDE");
    
    try {
      const res = await axios.patch('/api/v2/coupon/updatecoupon', {
        ...data,
        _id: editProduct._id,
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
        <p className="text-3xl font-bold">Add new Coupon</p>
        <div>
          <label htmlFor="add_product_modal" className="btn">
            Add Coupon
          </label>
          <input type="checkbox" id="add_product_modal" className="modal-toggle" />
          <div className="modal" role="dialog">
            <div className="modal-box">
              <h3 className="text-lg font-bold">Add New Coupon</h3>
              <form onSubmit={handleSubmit(submitCoupon)} className="space-y-2">
                <div className="border border-gray-400">
                  <input
                    placeholder="Coupon Name"
                    className="p-2 w-full"
                    {...register('coupon_name', { required: true })}
                  />
                </div>
                <div className="border border-gray-400">
                  <input
                    placeholder="Coupon Code"
                    className="p-2 w-full"
                    {...register('coupon_code', { required: true })}
                  />
                </div>
                <div className="border border-gray-400">
                  <input
                    placeholder="Discount in %"
                    type="number"
                    className="p-2 w-full"
                    {...register('discount', { required: true })}
                  />
                </div>
                <div className="border border-gray-400">
                  <input
                    type="date"
                    className="p-2 w-full"
                    {...register('expiry_date', { required: true })}
                  />
                </div>
                <div className="border border-gray-400">
                  <input
                    type="number"
                    placeholder="Limit"
                    className="p-2 w-full"
                    {...register('user_limit', { required: true })}
                  />
                </div>
                <div className="modal-action">
                  <input className="btn" type="submit" value="Add Coupon" />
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
        {coupons.map((prod, index) => {
          const isExpired = new Date(prod.expiry_date) < new Date();
          const remainingLimit = prod.user_limit - prod.count;
          const isLimitReached = prod.count >= prod.user_limit;
          
          return (
            <div key={index} className={`max-w-sm rounded shadow-lg bg-white m-4 ${isExpired || isLimitReached ? 'opacity-60' : ''}`}>
              <div className="px-6 py-4">
                <div className="font-bold text-xl mb-2">{prod.coupon_name}</div>
                <p className="text-gray-700 text-base">Discount: {prod.discount}%</p>
                <p className="text-gray-700 text-base">CODE: {prod.coupon_code}</p>
                <p className={`text-base ${isExpired ? 'text-red-600 font-semibold' : 'text-gray-700'}`}>
                  Expiry: {prod.expiry_date?.substring(0, 10)}
                  {isExpired && ' (EXPIRED)'}
                </p>
                <p className="text-gray-700 text-base">
                  Usage: {prod.count || 0} / {prod.user_limit}
                </p>
                <p className={`text-base ${isLimitReached ? 'text-red-600 font-semibold' : 'text-green-600'}`}>
                  Remaining: {remainingLimit > 0 ? remainingLimit : 0}
                  {isLimitReached && ' (LIMIT REACHED)'}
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
                  className="inline-block rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2 cursor-pointer bg-yellow-300"
                  onClick={() => handleResetUsage(prod._id)}
                >
                  Reset Usage
                </span>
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
                    <span>Are you sure you want to delete this coupon?</span>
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
          );
        })}
      </div>

      {/* Edit Modal */}
      <input type="checkbox" id="edit_product_modal" className="modal-toggle" />
      {editProduct && (
        <div className="modal" role="dialog">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Edit Coupon</h3>
            <form
              onSubmit={handleEditSubmitForm(handleEditSubmit)}
              className="space-y-2"
            >
              <input
                defaultValue={editProduct.coupon_name}
                {...registerEdit('coupon_name')}
                placeholder="Name"
                className="p-2 w-full border"
              />
              <input
                defaultValue={editProduct.coupon_code}
                {...registerEdit('coupon_code')}
                placeholder="Coupon Code"
                className="p-2 w-full border"
              />
              <input
                defaultValue={editProduct.discount}
                {...registerEdit('discount')}
                placeholder="Discount"
                type="number"
                className="p-2 w-full border"
              />
              <input
                defaultValue={editProduct.expiry_date?.substring(0, 10)}
                type="date"
                {...registerEdit('expiry_date')}
                className="p-2 w-full border"
              />
              <input
                defaultValue={editProduct.user_limit}
                {...registerEdit('user_limit')}
                placeholder="Limit"
                type="number"
                className="p-2 w-full border"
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

export default Coupon;
