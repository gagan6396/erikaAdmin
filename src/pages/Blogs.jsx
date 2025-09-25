import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Edit, Trash2, Eye, Plus, FileText } from 'lucide-react';

function Blogs() {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  const [blogs, setBlogs] = useState([]);
  const [editBlog, setEditBlog] = useState(null);
  const [deleteBlogId, setDeleteBlogId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchBlogs();
  }, []);

  useEffect(() => {
    if (editBlog) {
      setValue('title', editBlog.title);
      setValue('content', editBlog.content);
      setValue('author', editBlog.author);
      setValue('tags', editBlog.tags ? editBlog.tags.join(', ') : '');
      setValue('excerpt', editBlog.excerpt);
    }
  }, [editBlog, setValue]);

  const fetchBlogs = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/v1/blog/getallblogs');
      setBlogs(response.data.blogs || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setBlogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('content', data.content);
      formData.append('author', data.author);
      formData.append('excerpt', data.excerpt);
      formData.append('tags', data.tags);

      if (data.featuredImage && data.featuredImage.length > 0) {
        formData.append('featuredImage', data.featuredImage[0]);
      }

      console.log('Submitting blog data:', {
        title: data.title,
        author: data.author,
        contentLength: data.content?.length,
        hasImage: !!data.featuredImage?.length
      });

      const response = await axios.post('/api/v1/blog/createblog', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Blog creation response:', response.data);

      if (response.data.success) {
        setBlogs(prev => [response.data.blog, ...prev]);
        reset();
        document.getElementById('add_blog_modal').checked = false;
        alert('Blog created successfully!');
      } else {
        alert(`Failed to create blog: ${response.data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error creating blog:', error);
      
      // Show more specific error messages
      let errorMessage = 'Failed to create blog. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        console.error('Error response:', error.response.data);
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        // Request was made but no response received
        console.error('No response received');
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        // Something else happened
        console.error('Error:', error.message);
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (data) => {
    try {
      setIsLoading(true);
      
      // Handle tags properly - convert to array if it's a string
      let parsedTags = [];
      if (data.tags) {
        if (typeof data.tags === 'string') {
          parsedTags = data.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        } else if (Array.isArray(data.tags)) {
          parsedTags = data.tags;
        }
      }

      const updateData = {
        _id: editBlog._id,
        title: data.title,
        content: data.content,
        author: data.author,
        excerpt: data.excerpt,
        tags: parsedTags,
      };

      console.log('Updating blog with data:', updateData);

      const response = await axios.patch('/api/v1/blog/updateblog', updateData);

      if (response.data.success) {
        setBlogs(prev =>
          prev.map(blog =>
            blog._id === editBlog._id ? response.data.updatedBlog : blog
          )
        );
        setEditBlog(null);
        reset();
        document.getElementById('edit_blog_modal').checked = false;
        alert('Blog updated successfully!');
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      
      // Show more specific error messages
      let errorMessage = 'Failed to update blog. Please try again.';
      
      if (error.response) {
        console.error('Error response:', error.response.data);
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        console.error('No response received');
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        console.error('Error:', error.message);
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (blogId) => {
    try {
      setIsLoading(true);
      const response = await axios.delete('/api/v1/blog/deleteblog', {
        data: { blogId }
      });

      if (response.data.success) {
        setBlogs(prev => prev.filter(blog => blog._id !== blogId));
        setDeleteBlogId(null);
        alert('Blog deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      alert('Failed to delete blog. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Blog Management</h1>
        <label htmlFor="add_blog_modal" className="btn btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add New Blog
        </label>
      </div>

      {/* Add Blog Modal */}
      <input type="checkbox" id="add_blog_modal" className="modal-toggle" />
      <div className="modal" role="dialog">
        <div className="modal-box w-11/12 max-w-4xl">
          <h3 className="text-lg font-bold mb-4">Create New Blog Post</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">
                  <span className="label-text">Title *</span>
                </label>
                <input
                  type="text"
                  placeholder="Blog title"
                  className="input input-bordered w-full"
                  {...register("title", { required: "Title is required" })}
                />
                {errors.title && <span className="text-red-500 text-sm">{errors.title.message}</span>}
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Author *</span>
                </label>
                <input
                  type="text"
                  placeholder="Author name"
                  className="input input-bordered w-full"
                  {...register("author", { required: "Author is required" })}
                />
                {errors.author && <span className="text-red-500 text-sm">{errors.author.message}</span>}
              </div>
            </div>

            <div>
              <label className="label">
                <span className="label-text">Excerpt</span>
              </label>
              <textarea
                placeholder="Brief description of the blog post"
                className="textarea textarea-bordered w-full h-20"
                {...register("excerpt")}
              />
            </div>

            <div>
              <label className="label">
                <span className="label-text">Tags</span>
              </label>
              <input
                type="text"
                placeholder="Enter tags separated by commas"
                className="input input-bordered w-full"
                {...register("tags")}
              />
            </div>

            <div>
              <label className="label">
                <span className="label-text">Featured Image</span>
              </label>
              <input
                type="file"
                accept="image/*"
                className="file-input file-input-bordered w-full"
                {...register("featuredImage")}
              />
            </div>

            <div>
              <label className="label">
                <span className="label-text">Content *</span>
              </label>
              <textarea
                placeholder="Write your blog content here..."
                className="textarea textarea-bordered w-full h-64"
                {...register("content", { required: "Content is required" })}
              />
              {errors.content && <span className="text-red-500 text-sm">{errors.content.message}</span>}
            </div>

            <div className="modal-action">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Blog'}
              </button>
              <label htmlFor="add_blog_modal" className="btn">Cancel</label>
            </div>
          </form>
        </div>
      </div>

      {/* Edit Blog Modal */}
      <input type="checkbox" id="edit_blog_modal" className="modal-toggle" />
      {editBlog && (
        <div className="modal" role="dialog">
          <div className="modal-box w-11/12 max-w-4xl">
            <h3 className="text-lg font-bold mb-4">Edit Blog Post</h3>
            <form onSubmit={handleSubmit(handleEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">
                    <span className="label-text">Title *</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Blog title"
                    className="input input-bordered w-full"
                    {...register("title", { required: "Title is required" })}
                  />
                </div>

                <div>
                  <label className="label">
                    <span className="label-text">Author *</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Author name"
                    className="input input-bordered w-full"
                    {...register("author", { required: "Author is required" })}
                  />
                </div>
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Excerpt</span>
                </label>
                <textarea
                  placeholder="Brief description of the blog post"
                  className="textarea textarea-bordered w-full h-20"
                  {...register("excerpt")}
                />
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Tags</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter tags separated by commas"
                  className="input input-bordered w-full"
                  {...register("tags")}
                />
              </div>

              <div>
                <label className="label">
                  <span className="label-text">Content *</span>
                </label>
                <textarea
                  placeholder="Write your blog content here..."
                  className="textarea textarea-bordered w-full h-64"
                  {...register("content", { required: "Content is required" })}
                />
              </div>

              <div className="modal-action">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Updating...' : 'Update Blog'}
                </button>
                <label 
                  htmlFor="edit_blog_modal" 
                  className="btn"
                  onClick={() => {
                    setEditBlog(null);
                    reset();
                  }}
                >
                  Cancel
                </label>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Blogs List */}
      {isLoading && blogs.length === 0 ? (
        <div className="flex justify-center items-center h-64">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText size={64} className="mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No blogs yet</h3>
          <p className="text-gray-500">Create your first blog post to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <div key={blog._id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden">
              {/* Blog Image */}
              {blog.featuredImage && (
                <div className="h-48 bg-gray-100 overflow-hidden">
                  <img
                    src={blog.featuredImage}
                    alt={blog.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              
              {/* Blog Content */}
              <div className="p-6">
                {/* Title */}
                <h2 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2 leading-tight">
                  {blog.title}
                </h2>
                
                {/* Excerpt */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                  {blog.excerpt || blog.content.substring(0, 120)}...
                </p>
                
                {/* Tags */}
                {blog.tags && blog.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {blog.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full font-medium">
                        {tag}
                      </span>
                    ))}
                    {blog.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-full">
                        +{blog.tags.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                {/* Meta Info */}
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span className="font-medium">By {blog.author}</span>
                  <span>{formatDate(blog.createdAt)}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-gray-100">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors text-sm font-medium"
                    onClick={() => {
                      setEditBlog(blog);
                      document.getElementById('edit_blog_modal').checked = true;
                    }}
                  >
                    <Edit size={14} />
                    Edit
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition-colors text-sm font-medium"
                    onClick={() => setDeleteBlogId(blog._id)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteBlogId && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Delete Blog</h3>
            <p className="py-4">Are you sure you want to delete this blog post? This action cannot be undone.</p>
            <div className="modal-action">
              <button
                className="btn btn-error"
                onClick={() => handleDelete(deleteBlogId)}
                disabled={isLoading}
              >
                {isLoading ? 'Deleting...' : 'Delete'}
              </button>
              <button
                className="btn"
                onClick={() => setDeleteBlogId(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Blogs; 