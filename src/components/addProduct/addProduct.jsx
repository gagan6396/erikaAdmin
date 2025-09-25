import axios from 'axios';
import React, { useState } from 'react';

function AddProduct() {
  const [product, setProduct] = useState({
    title: '',
    description: '',
    brand: '',
    category: '',
    sku_id: '',
    price: '',
    selling_price: '',
    stock: '',
    images: [],
    tags: '',
    benefits: '',
    howToUse: '',
    features: '',
    manufacturerInfo: 'Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified'
  });

  const handleInputChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const fileURLs = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setProduct((prev) => ({
      ...prev,
      images: [...prev.images, ...fileURLs],
    }));
  };

  const removeImage = (index) => {
    const newImages = [...product.images];
    URL.revokeObjectURL(newImages[index].preview);
    newImages.splice(index, 1);
    setProduct({ ...product, images: newImages });
  };

  const handleSubmit = async(e) => {
    e.preventDefault();

    // Validation
    if (!product.title || !product.description || !product.brand || !product.category || !product.sku_id) {
      alert('Please fill in all required fields');
      return;
    }

    if (product.images.length === 0) {
      alert('Please upload at least one image');
      return;
    }

    // Construct FormData for API submission
    const formData = new FormData();
    formData.append('title', product.title);
    formData.append('brand', product.brand);
    formData.append('description', product.description);
    formData.append('category', product.category);
    formData.append('sku_id', product.sku_id);
    formData.append('tags', product.tags);
    formData.append('benefits', product.benefits);
    formData.append('howToUse', product.howToUse);
    formData.append('features', product.features);
    formData.append('manufacturerInfo', product.manufacturerInfo);

    // Create variants array
    const variants = [{
      weight: 100, // Default weight in grams
      price: parseFloat(product.price) || 0,
      selling_price: parseFloat(product.selling_price) || 0,
      stock: parseInt(product.stock) || 0
    }];
    formData.append('variants', JSON.stringify(variants));

    // Add images
    product.images.forEach((img) => {
      formData.append('prodImg', img.file);
    });

    try {
      const res = await axios.post('/api/v1/product/addproduct', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Product added successfully:', res.data);
      alert('Product submitted successfully!');
      
      // Reset form
      setProduct({
        title: '',
        description: '',
        brand: '',
        category: '',
        sku_id: '',
        price: '',
        selling_price: '',
        stock: '',
        images: [],
        tags: '',
        benefits: '',
        howToUse: '',
        features: '',
        manufacturerInfo: 'Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified'
      });
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Error adding product: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <input
          type="text"
          name="title"
          placeholder="Product Title"
          value={product.title}
          onChange={handleInputChange}
          className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Product Description"
          value={product.description}
          onChange={handleInputChange}
          rows={4}
          className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Price and Stock */}
        <div className="flex gap-4">
          <input
            type="number"
            name="price"
            placeholder="Cost Price (₹)"
            value={product.price}
            onChange={handleInputChange}
            className="w-1/3 text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
            required
          />
          <input
            type="number"
            name="selling_price"
            placeholder="Selling Price (₹)"
            value={product.selling_price}
            onChange={handleInputChange}
            className="w-1/3 text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
            required
          />
          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={product.stock}
            onChange={handleInputChange}
            className="w-1/3 border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
            required
          />
        </div>

        {/* Category */}
        <input
          type="text"
          name="category"
          placeholder="Category"
          value={product.category}
          onChange={handleInputChange}
          className="w-full border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Brand */}
        <input
          type="text"
          name="brand"
          placeholder="Brand"
          value={product.brand}
          onChange={handleInputChange}
          className="w-full border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* SKU ID */}
        <input
          type="text"
          name="sku_id"
          placeholder="SKU ID"
          value={product.sku_id}
          onChange={handleInputChange}
          className="w-full border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            name="tags"
            placeholder="e.g., natural, organic, hair care, beauty"
            value={product.tags}
            onChange={handleInputChange}
            className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          />
        </div>

        {/* Benefits */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Benefits (comma-separated)
          </label>
          <input
            type="text"
            name="benefits"
            placeholder="e.g., Nourishes hair, Prevents dandruff, Adds shine"
            value={product.benefits}
            onChange={handleInputChange}
            className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          />
        </div>

        {/* How to Use */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            How to Use (comma-separated)
          </label>
          <input
            type="text"
            name="howToUse"
            placeholder="e.g., Apply to wet hair, Massage gently, Rinse thoroughly"
            value={product.howToUse}
            onChange={handleInputChange}
            className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          />
        </div>

        {/* Features */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Features (comma-separated)
          </label>
          <input
            type="text"
            name="features"
            placeholder="e.g., Sulfate-free, Paraben-free, Natural ingredients"
            value={product.features}
            onChange={handleInputChange}
            className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          />
        </div>

        {/* Manufacturer Info */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturer Information
          </label>
          <textarea
            name="manufacturerInfo"
            placeholder="Manufacturer information..."
            value={product.manufacturerInfo}
            onChange={handleInputChange}
            rows={4}
            className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          />
        </div>

        {/* Upload Images */}
        <div>
          <label className="block  text-sm font-medium text-gray-700 mb-1">
            Upload Images
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 file:text-indigo-700
              hover:file:bg-indigo-100"
          />

          {/* Image Preview */}
          <div className="flex flex-wrap gap-4 mt-4">
            {product.images.map((img, index) => (
              <div key={index} className="relative">
                <img
                  src={img.preview}
                  alt={`Product ${index}`}
                  className="w-24 h-24 object-cover rounded border"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition"
        >
          Submit Product
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
