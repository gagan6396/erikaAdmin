import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Edit3, Trash2, Search, Filter, X, Check, AlertTriangle, Package, Tag, DollarSign, Archive } from 'lucide-react';

function Products() {
  const { register, handleSubmit, reset, setValue, watch } = useForm();
  const [product, setProduct] = useState([]);
  const [category, setCategory] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState({});
  const [del, setDel] = useState(false);
  const [variants, setVariants] = useState([
    { weight: '', price: '', selling_price: '', stock: '' }
  ]);
  const [editVariants, setEditVariants] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;
  const [editImages, setEditImages] = useState([]);
  
  const [selectedIds, setSelectedIds] = useState([]);

  async function getProds(){
    const res =  await axios.get('/api/v1/product/getall')
    console.log("Reloaddd",res);
  }

  useEffect(() => {
    if (editProduct) {
      console.log("INSIDE IF :: ",editProduct);
      
      setValue('title', editProduct.title);
      setValue('description', editProduct.description);
      setValue('brand', editProduct.brand);
      setValue('category', editProduct.category);
      setValue('sku_id', editProduct.sku_id);
      setValue('price', editProduct.price);
      setValue('variants', editProduct.variants);
      setValue('tags', editProduct.tags?.join(', ') || '');
    }
  }, [editProduct, setValue]);

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const addEditVariant = () => {
    setEditVariants([...editVariants, { weight: '', price: '', selling_price: '', stock: '' }]);
  };

  const handleEditVariantChange = (index, field, value) => {
    const newVariants = [...editVariants];
    if (['price', 'selling_price', 'stock', 'weight'].includes(field)) {
      newVariants[index][field] = value === '' ? '' : Number(value);
    } else {
      newVariants[index][field] = value;
    }
    setEditVariants(newVariants);
  }
  
  const addVariant = () => {
    setVariants([...variants, { weight: '', price: '', selling_price: '', stock: '' }]);
  };
  
  const removeVariant = (index) => {
    const updated = [...variants];
    updated.splice(index, 1);
    setVariants(updated);
  };

  const removeEditVariant = (index) => {
    if (editVariants.length > 1) {
      setEditVariants(editVariants.filter((_, i) => i !== index));
    }
  };

  useEffect(() => {
    async function getAll() {
      const res = await axios.get('/api/v2/createcombo/getallcombos');
      // console.log("Here is the best response ::",res);
      console.log("YE bhi meri galti hai :: ",res.data.allCombos);
      
      setProduct([...res.data.allCombos]);
    }

    async function getallcategories(){
      const cats = await axios.get('/api/v1/product/getall');
      setCategory(cats.data.prods);
      console.log("djhfs",cats.data.prods);
      
    }
    
    getallcategories();
    getAll();
  }, [del]);

  const filteredProducts = product.filter(prod => {
    try {
      // Skip if product is invalid
      if (!prod || typeof prod !== 'object') return false;
  
      // Get properties with defaults
      const title = String(prod.title || '').toLowerCase();
      const brand = String(prod.brand || '').toLowerCase();
      const category = String(prod.category || '');
  
      // Perform case-insensitive search
      const searchTermLower = searchTerm.toLowerCase();
      const matchesSearch = title.includes(searchTermLower) || 
                           brand.includes(searchTermLower);
      
      // Category filter
      const matchesCategory = !selectedCategory || category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    } catch (error) {
      console.error('Error filtering product:', prod, error);
      return false; // Skip this product if there's an error
    }
  });

  async function handleDelete(comboId) {
    const res = await axios.delete('/api/v2/createcombo/deletecombo', {
      data: { comboId },
    });
    if (res) {
      setDel((prev) => !prev);
    }
    setDeleteConfirm(null);
  }

  const onSubmit = async (data) => {
    setLoading(true);

    console.log("DATATATATTATA :: ",data);
    
    
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('brand', data.brand);
      // formData.append('variants', JSON.stringify(variants));
      // formData.append('category', data.category);
      // formData.append('sku_id', data.sku_id);
      // formData.append('color', data.color);
      formData.append('category', data.category);
      formData.append('price', data.price);
      formData.append('quantity', data.quantity);
      formData.append('product', data.product);
      
      
      // Handle tags - convert comma-separated string to array
      const tagsArray = data.tags 
        ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
        : [];
      
      // Remove JSON.stringify() here
      tagsArray.forEach(tag => formData.append('tags', tag));
  
      for (let i = 0; i < data.comboImg.length; i++) {
        formData.append('comboImg', data.comboImg[i]);
      }
  
      const res = await axios.post('/api/v2/createcombo/addcombo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
      setProduct(prev => [res.data.product, ...prev]);
      reset();
      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Error adding product:', error);
    } finally {
      setLoading(false);
    }
  };
  const handleEdit = (prod) => {
    openEditModal(prod);
  };

  const openEditModal = (combo) => {
    setEditProduct(combo);
    reset({
      _id: combo._id,
      title: combo.title,
      description: combo.description,
      brand: combo.brand,
      price: combo.price,
      quantity: combo.quantity,
      color: combo.color,
      tags: combo.tags?.join(', ') || '',
      category: combo.category
    });
    
    // Set the selected product IDs
    setSelectedIds(combo.product || []);
  };
  const handleEditSubmit = async (data) => {
    setLoading(true);
    try {
      // Handle tags - convert comma-separated string to array
      const tagsArray = data.tags 
        ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
        : [];
  
      let res;
      if (editImages.length > 0) {
        const formData = new FormData();
        formData.append('comboId', data._id);
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('price', data.price);
        formData.append('brand', data.brand);
        formData.append('quantity', data.quantity);
        formData.append('color', data.color);
        formData.append('category', data.category);
        
        // Append selected product IDs
        selectedIds.forEach(id => formData.append('product', id));
        
        // Append tags
        tagsArray.forEach(tag => formData.append('tags', tag));
        
        // Append images
        editImages.forEach((img) => formData.append('comboImg', img));
        
        res = await axios.patch('/api/v2/createcombo/editcombo', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        const updateData = {
          comboId: data._id,
          title: data.title,
          description: data.description,
          brand: data.brand,
          price: data.price,
          quantity: data.quantity,
          color: data.color,
          category: data.category,
          product: selectedIds, // Array of product IDs
          tags: tagsArray
        };
        res = await axios.patch('/api/v2/createcombo/editcombo', updateData);
      }
      
      // Update the state with the edited combo
      setProduct(prev => prev.map(p => p._id === editProduct._id ? res.data.combo : p));
      setEditProduct(null);
      reset();
      setSelectedIds([]);
    } catch (error) {
      console.error('Error updating combo:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextImage = (productId) => {
    const prod = product.find(p => p._id === productId);
    if (prod && prod.images) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [productId]: ((prev[productId] || 0) + 1) % prod.images.length
      }));
    }
  };

  const prevImage = (productId) => {
    const prod = product.find(p => p._id === productId);
    if (prod && prod.images) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [productId]: ((prev[productId] || 0) - 1 + prod.images.length) % prod.images.length
      }));
    }
  };

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditImageChange = (e) => {
    setEditImages(Array.from(e.target.files));
  };



  const [selectedCategories, setSelectedCategories] = useState([]);

  const onSubmitForm = (data) => {
    console.log("Submitted:",data, selectedCategories);
  };

  const handleSelect = (e) => {
    const selectedId = e.target.value;
    if (selectedId && !selectedIds.includes(selectedId)) {
      const updated = [...selectedIds, selectedId];
      setSelectedIds(updated);
      setValue("product", updated); // Set the form value (array of IDs)
    }
    e.target.value = "";
  };

  const handleRemove = (idToRemove) => {
    const updated = selectedIds.filter(id => id !== idToRemove);
    setSelectedIds(updated);
    setValue("product", updated);
  };

  // Filter out already selected ones from dropdown
  const availableOptions = category.filter(
    cat => !selectedIds.includes(cat._id.toString())
  );
  // const availableOptions = category.filter(
  //   cat => !selectedCategories.some(selected => selected._id === cat._id)
  // );
  
  
  

  return (
    <div className="min-h-screen text-black bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Combos</h1>
            <p className="text-gray-600 mt-1">Manage your Combos</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Combo
          </button>
        </div>

        {/* Search and Filter */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search combos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {/* <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 cursor-pointer focus:border-transparent appearance-none bg-white"
            >
              <option value="">All Categories</option>
              {category.map(cat => (
                <option key={cat._id} value={cat.title}>{cat.title}</option>
              ))}
            </select>
          </div> */}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {paginatedProducts.map(prod => {
          const currentImg = currentImageIndex[prod._id] || 0;
          return (
            <div key={prod._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
              {/* Product Image */}
              <div className="relative h-48 bg-gray-100">
                {prod.images && prod.images.length > 0 ? (
                  <>
                    <img
                      src={prod.images[currentImg]}
                      alt={prod.title}
                      className="w-full h-full object-cover"
                    />
                    {prod.images.length > 1 && (
                      <>
                        <button
                          onClick={() => prevImage(prod._id)}
                          className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-75"
                        >
                          ←
                        </button>
                        <button
                          onClick={() => nextImage(prod._id)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-75"
                        >
                          →
                        </button>
                        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                          {prod.images.map((_, index) => (
                            <div
                              key={index}
                              className={`w-2 h-2 rounded-full ${index === currentImg ? 'bg-white' : 'bg-white bg-opacity-50'}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                
                {/* Stock Badge */}
                {/* <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                  prod.stock > 20 ? 'bg-green-100 text-green-800' :
                  prod.stock > 5 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {prod.stock} in stock
                </div> */}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{prod.title}</h3>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{prod.category}</span>
                </div>

                <p className="text-gray-600 text-xs mb-3 line-clamp-2">{prod.description}</p>
                <p className="text-gray-600 text-xs mb-3 line-clamp-2">Price:{prod.price}</p>

                {/* <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Brand:</span>
                    <span className="text-xs font-medium">{prod.brand}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">SKU:</span>
                    <span className="text-xs font-mono">{prod.sku_id}</span>
                  </div>
                </div> */}

                {/* Pricing + Stock */}
                {/* {prod.variants?.length > 0 && (
                  <div className="mb-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-gray-900">₹{prod.variants[0].selling_price}</span>
                        {prod.variants[0].price !== prod.variants[0].selling_price && (
                          <span className="text-sm text-gray-500 line-through">₹{prod.variants[0].price}</span>
                        )}
                      </div>
                      {prod.variants[0].price !== prod.variants[0].selling_price && (
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                          {Math.round((1 - prod.variants[0].selling_price / prod.variants[0].price) * 100)}% OFF
                        </span>
                      )}
                    </div> */}

                    {/* Stock Indicator
                    <div className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${
                      prod.variants[0].stock > 20 ? 'bg-green-100 text-green-800' :
                      prod.variants[0].stock > 5 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {prod.variants[0].stock} in stock
                    </div>
                  </div>
                )} */}

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(prod)}
                    className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(prod._id)}
                    className="inline-flex items-center justify-center px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-8 gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600'}`}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${currentPage === page ? 'bg-blue-600 text-white border-blue-600 shadow-lg' : 'bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600'}`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600'}`}
          >
            Next
          </button>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Add New Combo</h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Title</label>
                    <input
                      {...register("title", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter product title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                    <input
                      {...register("brand", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter brand name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter product description"
                  />
                </div>

                <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>

      <select
        onChange={handleSelect}
        className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Select a category</option>
        {availableOptions.map(cat => (
          <option key={cat._id} value={cat._id}>{cat.title}</option>
        ))}
      </select>

      {/* Show selected category titles */}
      <div className="mt-3 flex flex-wrap gap-2">
        {selectedIds.map(id => {
          const cat = category.find(c => c._id.toString() === id);
          return (
            <span
              key={id}
              className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full flex items-center gap-1"
            >
              {cat?.title || "Unknown"}
              <button
                type="button"
                onClick={() => handleRemove(id)}
                className="text-red-500 font-bold hover:text-red-700"
              >
                ×
              </button>
            </span>
          );
        })}
      </div>
      </div>

                

                {/* Variant Inputs */}
                {/* <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Product Variants</h3>
                      <p className="text-sm text-gray-500 mt-1">Configure different variants of your product</p>
                    </div>
                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                      {variants.length} variant{variants.length !== 1 ? 's' : ''}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {variants.map((variant, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-md font-medium text-gray-800">
                            Variant {index + 1}
                          </h4>
                          {variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVariant(index)}
                              className="flex items-center justify-center w-8 h-8 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors duration-200"
                            >
                              ✕
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Weight</label>
                            <input
                              type="number"
                              value={variant.weight}
                              onChange={(e) => handleVariantChange(index, 'weight', e.target.value)}
                              placeholder="Enter weight"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Cost Price</label>
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Selling Price</label>
                            <input
                              type="number"
                              value={variant.selling_price}
                              onChange={(e) => handleVariantChange(index, 'selling_price', e.target.value)}
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Stock</label>
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                              placeholder="0"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>
                        </div>

                        {/* Profit Margin Display */}
                        {/* {variant.price && variant.selling_price && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Profit Margin:</span>
                              <span className={`font-medium ${
                                (variant.selling_price - variant.price) >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                ${(variant.selling_price - variant.price).toFixed(2)} 
                                ({(((variant.selling_price - variant.price) / variant.price) * 100).toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div> */}

                  {/* <button
                    type="button"
                    onClick={addVariant}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 group"
                  >
                    <span className="text-lg">+</span>
                    <span className="font-medium">Add Another Variant</span>
                  </button>
                </div> */} 

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      {...register("category", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a category</option>
                      {category.map(cat => (
                        <option key={cat._id} value={cat.title}>{cat.title}</option>
                      ))}
                    </select>
                  </div> */}
                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU ID</label>
                    <input
                      {...register("sku_id")}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter SKU ID"
                    />
                  </div> */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                    <input
                      type="text"
                      {...register("tags")}
                      placeholder="e.g. organic, herbal, sulfate-free"
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input
                      type="Number"
                      {...register("quantity")}
                      placeholder="e.g. organic, herbal, sulfate-free"
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Choose Color</label>
                    <input
                      {...register("color")}
                      type='color'
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <input
                    type='number'
                      {...register("price", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Combo price"
                    />
                  </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    {...register("comboImg")}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Adding...' : 'Add Product'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-5xl w-full max-h-[95vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Edit Product</h2>
                  <input
                    type="hidden"
                    {...register("_id")}
                    value={editProduct._id}
                  />
                  <p className="text-sm text-gray-500 mt-1">Update product information and variants</p>
                </div>
                <button
                  onClick={() => {
                    setEditProduct(null);
                    setEditVariants([]);
                    reset();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Product Information */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">ℹ️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Product Title *</label>
                        <input
                          {...register("title", { required: true })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter product title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Brand *</label>
                        <input
                          {...register("brand", { required: true })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter brand name"
                        />
                      </div>
                    </div>
                    <input
  type="hidden"
  {...register("comboId")}
/>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        {...register("description")}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter product description"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                      <input
                        {...register("price")}
                        type='number'
                        className="w-full px-4 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Price"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Products in Combo</label>
  <select
    onChange={handleSelect}
    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  >
    <option value="">Select products to add</option>
    {availableOptions.map(prod => (
      <option key={prod._id} value={prod._id}>{prod.title}</option>
    ))}
  </select>

  {/* Show selected products */}
  <div className="mt-3 flex flex-wrap gap-2">
    {selectedIds.map(id => {
      const prod = category.find(p => p._id.toString() === id);
      return (
        <span
          key={id}
          className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full flex items-center gap-1"
        >
          {prod?.title || "Unknown"}
          <button
            type="button"
            onClick={() => handleRemove(id)}
            className="text-red-500 font-bold hover:text-red-700"
          >
            ×
          </button>
        </span>
      );
    })}
  </div>
</div>

<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
    <input
      type="Number"
      {...register("quantity")}
      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    />
  </div>
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
    <input
      type="number"
      {...register("price")}
      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    />
  </div>
</div>
                      {/* <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">SKU ID</label>
                        <input
                          {...register("sku_id")}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter SKU ID"
                        />
                      </div> */}
                      {/* <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                        <input
                          type="text"
                          {...register("tags")}
                          placeholder="e.g. organic, herbal, sulfate-free"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                      </div> */}
                      {/* <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Choose Color</label>
                        <input
                          {...register("color")}
                          type='color'
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                      </div> */}
                    </div>
                  </div>
                </div>

                {/* Image Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleEditImageChange}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {editImages.length === 0 && editProduct.images && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {editProduct.images.map((img, idx) => (
                        <img key={idx} src={img} alt="Current" className="w-20 h-20 object-cover rounded border" />
                      ))}
                    </div>
                  )}
                  {editImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {editImages.map((img, idx) => (
                        <img key={idx} src={URL.createObjectURL(img)} alt="Preview" className="w-20 h-20 object-cover rounded border" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Variants Section */}
                {/* <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">📦</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Product Variants</h3>
                        <p className="text-sm text-gray-500 mt-1">Configure different variants of your product</p>
                      </div>
                    </div>
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
                      {editVariants.length} variant{editVariants.length !== 1 ? 's' : ''}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {editVariants.map((variant, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-semibold text-sm">{index + 1}</span>
                            </div>
                            <h4 className="text-lg font-medium text-gray-800">
                              Variant {index + 1}
                            </h4>
                          </div>
                          {editVariants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeEditVariant(index)}
                              className="flex items-center justify-center w-8 h-8 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors duration-200"
                              title="Remove variant"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Weight (g) *</label>
                            <input
                              type="number"
                              value={variant.weight}
                              onChange={(e) => handleEditVariantChange(index, 'weight', e.target.value)}
                              placeholder="Enter weight"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Cost Price (₹) *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) => handleEditVariantChange(index, 'price', e.target.value)}
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Selling Price (₹) *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.selling_price}
                              onChange={(e) => handleEditVariantChange(index, 'selling_price', e.target.value)}
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Stock *</label>
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) => handleEditVariantChange(index, 'stock', e.target.value)}
                              placeholder="0"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addEditVariant}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group mt-6"
                  >
                    <span className="text-xl font-bold">+</span>
                    <span className="font-medium text-lg">Add Another Variant</span>
                  </button>
                </div> */}

                {/* Action Buttons */}
                <div className="flex space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setEditProduct(null);
                      setEditVariants([]);
                      reset();
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit(handleEditSubmit)}
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 font-medium"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Updating...
                      </div>
                    ) : (
                      'Update Product'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this product? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory 
              ? "Try adjusting your search or filter criteria."
              : "Get started by adding your first product."
            }
          </p>
          {!searchTerm && !selectedCategory && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Your First Product
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default Products;