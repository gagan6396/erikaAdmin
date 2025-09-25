import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

function Categories() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const files = watch("file");
  const [categories, setCategories] = useState([]);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);

  useEffect(() => {
    async function getAll() {
      const cats = await axios.get("/api/v1/category/getallcategories");
      setCategories([...cats.data?.resp]);
    }
    getAll();
  }, []);

  useEffect(() => {
    if (editCategory) {
      setValue("title", editCategory.title);
      setValue("description", editCategory.description);
    }
  }, [editCategory, setValue]);

  async function handleDelete(catId) {
    const res = await axios.delete("/api/v1/category/deletecategory", {
      data: { catId },
    });

    if (res.data.success) {
      setCategories((prev) => prev.filter((cat) => cat._id !== catId));
      setDeleteCategoryId(null);
    }
  }

  const handleEditSubmit = async (data) => {
    const res = await axios.patch("/api/v1/category/editcategory", {
      ...data,
      _id: editCategory._id,
    });

    if (res.data.success) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat._id === editCategory._id ? res.data.updatedCategory : cat
        )
      );
      setEditCategory(null);
      document.getElementById("edit_category_modal").checked = false;
    }
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    for (let i = 0; i < data.file.length; i++) {
      formData.append("catImg", data.file[i]);
    }

    const res = await axios.post("/api/v1/category/addcategory", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (res.data?.success) {
      setCategories(res.data.resp);
      reset();
      document.getElementById("add_category_modal").checked = false;
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Manage Categories</h2>
        <div>
          <label htmlFor="add_category_modal" className="btn btn-primary">
            + Add Category
          </label>
        </div>
      </div>

      {/* Add Category Modal */}
      <input type="checkbox" id="add_category_modal" className="modal-toggle" />
      <div className="modal" role="dialog">
        <div className="modal-box w-full max-w-md">
          <h3 className="text-xl font-semibold mb-4">Add New Category</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <input
              placeholder="Title"
              {...register("title", { required: true })}
              className="input input-bordered w-full"
            />
            <input
              placeholder="Description"
              {...register("description", { required: true })}
              className="input input-bordered w-full"
            />
            <input
              type="file"
              multiple
              {...register("file")}
              className="file-input file-input-bordered w-full"
            />
            <div className="modal-action justify-end">
              <label htmlFor="add_category_modal" className="btn">
                Cancel
              </label>
              <button type="submit" className="btn btn-success">
                Add
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories?.map((category, index) => (
          <div
            key={index}
            className="group bg-white rounded-2xl border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}
          >
            <div className="relative overflow-hidden">
            <Swiper
              modules={[Navigation]}
              navigation
              slidesPerView={1}
              spaceBetween={10}
                className="w-full h-56 rounded-t-2xl"
            >
              {category.images?.map((img, imgIndex) => (
                <SwiperSlide key={imgIndex}>
                    <div className="relative overflow-hidden">
                  <img
                        className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    src={img}
                    alt={`category-${imgIndex}`}
                  />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                </SwiperSlide>
              ))}
            </Swiper>

              {/* Image counter badge */}
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-medium px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                📸 {category.images?.length || 0} images
              </div>
            </div>

            <div className="p-7">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors duration-300">
                  {category.title}
                </h3>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              
              <p className="text-gray-600 line-clamp-3 leading-relaxed text-sm group-hover:text-gray-700 transition-colors duration-300">
                {category.description}
              </p>
              
              {/* Stats row */}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                  Category
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                  {category.images?.length || 0} Images
                </div>
              </div>
            </div>

            <div className="flex justify-between p-5 border-t border-gray-100 bg-gradient-to-r from-gray-50 to-gray-25">
              <label
                htmlFor="edit_category_modal"
                className="btn btn-sm bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                onClick={() => setEditCategory(category)}
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </label>
              <button
                onClick={() => setDeleteCategoryId(category._id)}
                className="btn btn-sm bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>

            {/* Confirm Delete Alert */}
            {deleteCategoryId === category._id && (
              <div className="p-4 bg-red-100 border-t border-red-400 text-red-700 fixed bottom-4 right-4 shadow z-50 rounded">
                <div className="flex justify-between items-center">
                  <span>Delete this category?</span>
                  <div className="flex gap-2 ml-4">
                    <button
                      className="btn btn-xs"
                      onClick={() => setDeleteCategoryId(null)}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-xs btn-error"
                      onClick={() => handleDelete(category._id)}
                    >
                      Yes, Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <input type="checkbox" id="edit_category_modal" className="modal-toggle" />
      {editCategory && (
        <div className="modal" role="dialog">
          <div className="modal-box w-full max-w-md">
            <h3 className="text-lg font-bold mb-3">Edit Category</h3>
            <form
              onSubmit={handleSubmit(handleEditSubmit)}
              className="space-y-3"
            >
              <input
                {...register("title")}
                defaultValue={editCategory?.title}
                className="input input-bordered w-full"
              />
              <input
                {...register("description")}
                defaultValue={editCategory?.description}
                className="input input-bordered w-full"
              />
              <div className="modal-action justify-end">
                <label htmlFor="edit_category_modal" className="btn">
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

export default Categories;
