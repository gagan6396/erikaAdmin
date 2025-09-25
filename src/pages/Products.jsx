import axios from "axios";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  Filter,
  X,
  Check,
  AlertTriangle,
  Package,
  Tag,
  DollarSign,
  Archive,
} from "lucide-react";

function Products() {
  const { register, handleSubmit, reset, setValue, watch } = useForm();
  const [product, setProduct] = useState([]);
  const [category, setCategory] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState({});
  const [del, setDel] = useState(false);
  const [variants, setVariants] = useState([
    { weight: "", price: "", selling_price: "", stock: "" },
  ]);
  const [editVariants, setEditVariants] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;
  const [editImages, setEditImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [editHowToImages, setEditHowToImages] = useState([]);

  async function getProds() {
    const res = await axios.get("/api/v1/product/getall");
    console.log("Reloaddd", res);
  }

  useEffect(() => {
    if (editProduct) {
      console.log("INSIDE IF :: ", editProduct);

      setValue("title", editProduct.title);
      setValue("description", editProduct.description);
      setValue("shortDescription", editProduct.shortDescription);
      setValue("shortDescription2", editProduct.shortDescription2);
      setValue("brand", editProduct.brand);
      setValue("category", editProduct.category);
      setValue("sku_id", editProduct.sku_id);
      setValue("price", editProduct.price);
      setValue("variants", editProduct.variants);
      setValue("tags", editProduct.tags?.join(", ") || "");
      setValue("usp", editProduct.usp?.join(", ") || "");
    }
  }, [editProduct, setValue]);

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const addEditVariant = () => {
    setEditVariants([
      ...editVariants,
      { weight: "", price: "", selling_price: "", stock: "" },
    ]);
  };

  const handleEditVariantChange = (index, field, value) => {
    const newVariants = [...editVariants];
    if (["price", "selling_price", "stock", "weight"].includes(field)) {
      newVariants[index][field] = value === "" ? "" : Number(value);
    } else {
      newVariants[index][field] = value;
    }
    setEditVariants(newVariants);
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      { weight: "", price: "", selling_price: "", stock: "" },
    ]);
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

  const handleEditHowToImageChange = (e) => {
    setEditHowToImages(Array.from(e.target.files));
  };

  useEffect(() => {
    async function getAll() {
      const res = await axios.get("/api/v1/product/getall");
      setProduct([...res.data.prods]);
    }

    async function getallcategories() {
      const cats = await axios.get("/api/v1/category/getallcategories");
      setCategory(cats.data.resp);
    }

    getallcategories();
    getAll();
  }, [del]);

  const filteredProducts = product.filter((prod) => {
    const matchesSearch =
      prod.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      !selectedCategory || prod.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  async function handleDelete(prodId) {
    const res = await axios.delete("/api/v1/product/deleteproduct", {
      data: { prodId },
    });
    if (res) {
      setDel((prev) => !prev);
    }
    setDeleteConfirm(null);
  }

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("brand", data.brand);
      formData.append("variants", JSON.stringify(variants));
      formData.append("category", data.category);
      formData.append("sku_id", data.sku_id);
      formData.append("color", data.color);

      const tagsArray = data.tags
        ? data.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => tag !== "")
        : [];
      tagsArray.forEach((tag) => formData.append("tags", tag));

      newImages.forEach((file) => {
        formData.append("prodImg", file);
      });

      const res = await axios.post("/api/v1/product/addproduct", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProduct((prev) => [res.data.product, ...prev]);
      reset();
      setNewImages([]);
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Error adding product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (prod) => {
    openEditModal(prod);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    reset({
      _id: product._id,
      title: product.title,
      description: product.description,
      shortDescription: product.shortDescription,
      shortDescription2: product.shortDescription2,
      brand: product.brand,
      category: product.category,
      sku_id: product.sku_id,
      tags: product.tags?.join(", ") || "",
      color: product.color,
      benefits: product.benefits?.join(", ") || "",
      howToUse: product.howToUse?.join(", ") || "",
      features: product.features?.join(", ") || "",
      usp: product.usp?.join(", ") || "",
      manufacturerInfo:
        product.manufacturerInfo ||
        "Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified",
    });

    if (product.variants && product.variants.length > 0) {
      const mappedVariants = product.variants.map((variant) => ({
        weight: variant.weight || "",
        price: variant.price || "",
        selling_price: variant.selling_price || "",
        stock: variant.stock || "",
        _id: variant._id,
      }));
      setEditVariants(mappedVariants);
    } else {
      setEditVariants([
        {
          weight: "",
          price: product.price || "",
          selling_price: product.selling_price || "",
          stock: product.stock || "",
        },
      ]);
    }
  };

  const handleEditSubmit = async (data) => {
    setLoading(true);
    try {
      const preparedVariants = editVariants.map((variant) => ({
        weight: Number(variant.weight),
        price: Number(variant.price),
        selling_price: Number(variant.selling_price),
        stock: Number(variant.stock),
        ...(variant._id && { _id: variant._id }),
      }));

      const tagsArray = data.tags
        ? data.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => tag !== "")
        : [];

      let res;
      if (editImages.length > 0 || editHowToImages.length > 0) {
        const formData = new FormData();
        formData.append("_id", data._id);
        formData.append("title", data.title);
        formData.append("description", data.description);
        formData.append("shortDescription", data.shortDescription);
        formData.append("shortDescription2", data.shortDescription2);
        formData.append("brand", data.brand);
        formData.append("category", data.category);
        formData.append("sku_id", data.sku_id);
        formData.append("color", data.color);
        formData.append("variants", JSON.stringify(preparedVariants));
        formData.append("benefits", data.benefits || "");
        formData.append("howToUse", data.howToUse || "");
        formData.append("features", data.features || "");
        formData.append("manufacturerInfo", data.manufacturerInfo || "");
        formData.append("usp", data.usp || "");

        tagsArray.forEach((tag) => formData.append("tags", tag));

        editImages.forEach((img) => formData.append("prodImg", img));
        editHowToImages.forEach((img) => formData.append("howToImages", img));

        res = await axios.patch("/api/v1/product/editproduct", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        const updateData = {
          _id: data._id,
          title: data.title,
          description: data.description,
          shortDescription: data.shortDescription,
          shortDescription2: data.shortDescription2,
          brand: data.brand,
          category: data.category,
          sku_id: data.sku_id,
          color: data.color,
          variants: preparedVariants,
          tags: tagsArray,
          benefits: data.benefits || "",
          howToUse: data.howToUse || "",
          features: data.features || "",
          manufacturerInfo: data.manufacturerInfo || "",
          usp: data.usp || "",
        };
        res = await axios.patch("/api/v1/product/editproduct", updateData);
      }
      setProduct((prev) =>
        prev.map((p) => (p._id === editProduct._id ? res.data.product : p))
      );
      setEditProduct(null);
      setEditVariants([]);
      setEditImages([]);
      setEditHowToImages([]);
      reset();
    } catch (error) {
      console.error("Error updating product:", error);
    } finally {
      setLoading(false);
    }
  };
  const nextImage = (productId) => {
    const prod = product.find((p) => p._id === productId);
    if (prod && prod.images) {
      setCurrentImageIndex((prev) => ({
        ...prev,
        [productId]: ((prev[productId] || 0) + 1) % prod.images.length,
      }));
    }
  };

  const prevImage = (productId) => {
    const prod = product.find((p) => p._id === productId);
    if (prod && prod.images) {
      setCurrentImageIndex((prev) => ({
        ...prev,
        [productId]:
          ((prev[productId] || 0) - 1 + prod.images.length) %
          prod.images.length,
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageChange = (e) => {
    setNewImages(Array.from(e.target.files));
  };

  const handleEditImageChange = (e) => {
    setEditImages(Array.from(e.target.files));
  };

  return (
    <div className="min-h-screen text-black bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600 mt-1">Manage your product inventory</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </button>
        </div>

        {/* Search and Filter */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 cursor-pointer focus:border-transparent appearance-none bg-white"
            >
              <option value="">All Categories</option>
              {category.map((cat) => (
                <option key={cat._id} value={cat.title}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {paginatedProducts.map((prod) => {
          const currentImg = currentImageIndex[prod._id] || 0;
          return (
            <div
              key={prod._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
            >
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
                              className={`w-2 h-2 rounded-full ${
                                index === currentImg
                                  ? "bg-white"
                                  : "bg-white bg-opacity-50"
                              }`}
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
                <div
                  className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                    prod.stock > 20
                      ? "bg-green-100 text-green-800"
                      : prod.stock > 5
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {prod.stock} in stock
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
                    {prod.title}
                  </h3>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {prod.category}
                  </span>
                </div>

                <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                  {prod.description}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Brand:</span>
                    <span className="text-xs font-medium">{prod.brand}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">SKU:</span>
                    <span className="text-xs font-mono">{prod.sku_id}</span>
                  </div>
                </div>

                {/* Pricing + Stock */}
                {prod.variants?.length > 0 && (
                  <div className="mb-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-gray-900">
                          ₹{prod.variants[0].selling_price}
                        </span>
                        {prod.variants[0].price !==
                          prod.variants[0].selling_price && (
                          <span className="text-sm text-gray-500 line-through">
                            ₹{prod.variants[0].price}
                          </span>
                        )}
                      </div>
                      {prod.variants[0].price !==
                        prod.variants[0].selling_price && (
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                          {Math.round(
                            (1 -
                              prod.variants[0].selling_price /
                                prod.variants[0].price) *
                              100
                          )}
                          % OFF
                        </span>
                      )}
                    </div>

                    {/* Stock Indicator */}
                    <div
                      className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${
                        prod.variants[0].stock > 20
                          ? "bg-green-100 text-green-800"
                          : prod.variants[0].stock > 5
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {prod.variants[0].stock} in stock
                    </div>
                  </div>
                )}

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
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              currentPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600"
            }`}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                currentPage === page
                  ? "bg-blue-600 text-white border-blue-600 shadow-lg"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600"
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              currentPage === totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600"
            }`}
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
                <h2 className="text-xl font-bold text-gray-900">
                  Add New Product
                </h2>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Title
                    </label>
                    <input
                      {...register("title", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter product title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Brand
                    </label>
                    <input
                      {...register("brand", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter brand name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter product description"
                  />
                </div>

                {/* Variant Inputs */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Product Variants
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Configure different variants of your product
                      </p>
                    </div>
                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                      {variants.length} variant
                      {variants.length !== 1 ? "s" : ""}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {variants.map((variant, index) => (
                      <div
                        key={index}
                        className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
                      >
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
                            <label className="block text-sm font-medium text-gray-700">
                              Weight
                            </label>
                            <input
                              type="number"
                              value={variant.weight}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "weight",
                                  e.target.value
                                )
                              }
                              placeholder="Enter weight"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Cost Price
                            </label>
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "price",
                                  e.target.value
                                )
                              }
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Selling Price
                            </label>
                            <input
                              type="number"
                              value={variant.selling_price}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "selling_price",
                                  e.target.value
                                )
                              }
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Stock
                            </label>
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "stock",
                                  e.target.value
                                )
                              }
                              placeholder="0"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>
                        </div>

                        {/* Profit Margin Display */}
                        {variant.price && variant.selling_price && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">
                                Profit Margin:
                              </span>
                              <span
                                className={`font-medium ${
                                  variant.selling_price - variant.price >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                $
                                {(
                                  variant.selling_price - variant.price
                                ).toFixed(2)}
                                (
                                {(
                                  ((variant.selling_price - variant.price) /
                                    variant.price) *
                                  100
                                ).toFixed(1)}
                                %)
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addVariant}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 group"
                  >
                    <span className="text-lg">+</span>
                    <span className="font-medium">Add Another Variant</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      {...register("category", { required: true })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a category</option>
                      {category.map((cat) => (
                        <option key={cat._id} value={cat.title}>
                          {cat.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SKU ID
                    </label>
                    <input
                      {...register("sku_id")}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter SKU ID"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      {...register("tags")}
                      placeholder="e.g. organic, herbal, sulfate-free"
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Choose Color
                    </label>
                    <input
                      {...register("color")}
                      type="color"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Images
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {newImages.map((img, idx) => (
                      <img
                        key={idx}
                        src={URL.createObjectURL(img)}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded border"
                      />
                    ))}
                  </div>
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
                    {loading ? "Adding..." : "Add Product"}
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
                  <h2 className="text-2xl font-bold text-gray-900">
                    Edit Product
                  </h2>
                  <input
                    type="hidden"
                    {...register("_id")}
                    value={editProduct._id}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Update product information and variants
                  </p>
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
                      <span className="text-white font-semibold text-sm">
                        ℹ
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Basic Information
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Product Title *
                        </label>
                        <input
                          {...register("title", { required: true })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter product title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Brand *
                        </label>
                        <input
                          {...register("brand", { required: true })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter brand name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        {...register("description")}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter product description"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Short Description
                      </label>
                      <input
                        {...register("shortDescription")}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter product short description"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Short Description
                      </label>
                      <input
                        {...register("shortDescription2")}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Enter product short description"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <select
                          {...register("category", { required: true })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        >
                          <option value="">Select a category</option>
                          {category.map((cat) => (
                            <option key={cat._id} value={cat.title}>
                              {cat.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          SKU ID
                        </label>
                        <input
                          {...register("sku_id")}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          placeholder="Enter SKU ID"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tags (comma-separated)
                        </label>
                        <input
                          type="text"
                          {...register("tags")}
                          placeholder="e.g. organic, herbal, sulfate-free"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Choose Color
                        </label>
                        <input
                          {...register("color")}
                          type="color"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Product Description Sections */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        📝
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Product Description Sections
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Benefits (comma-separated)
                      </label>
                      <input
                        {...register("benefits")}
                        placeholder="e.g., Nourishes hair, Prevents dandruff, Adds shine"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        How to Use (comma-separated)
                      </label>
                      <input
                        {...register("howToUse")}
                        placeholder="e.g., Apply to wet hair, Massage gently, Rinse thoroughly"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        How-to-use Images
                      </label>
                      <input
                      {...register("howToImages")}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleEditHowToImageChange}
                        className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <div className="flex flex-wrap gap-2 mt-2">
                        {/* Existing how-to images */}
                        {editProduct.howToImages?.map((img, idx) => (
                          <div key={idx} className="relative">
                            <img
                              src={img}
                              alt="Current how-to"
                              className="w-20 h-20 object-cover rounded border"
                            />
                            <button
                              type="button"
                              className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                              onClick={() => {
                                // Add logic to mark this image for deletion if needed
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        {/* New how-to images */}
                        {editHowToImages.map((img, idx) => (
                          <img
                            key={`new-howto-${idx}`}
                            src={URL.createObjectURL(img)}
                            alt="How-to preview"
                            className="w-20 h-20 object-cover rounded border"
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Features (comma-separated)
                      </label>
                      <input
                        {...register("features")}
                        placeholder="e.g., Sulfate-free, Paraben-free, Natural ingredients"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        USP (comma-separated)
                      </label>
                      <input
                        {...register("usp")}
                        placeholder="e.g., Sulfate-free, Paraben-free, Natural ingredients"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Manufacturer Information
                      </label>
                      <textarea
                        {...register("manufacturerInfo")}
                        rows={4}
                        placeholder="Manufacturer information..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Image Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Images
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleEditImageChange}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {editProduct.images?.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt="Current"
                        className="w-20 h-20 object-cover rounded border"
                      />
                    ))}
                    {editImages.map((img, idx) => (
                      <img
                        key={`new-${idx}`}
                        src={URL.createObjectURL(img)}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded border"
                      />
                    ))}
                  </div>
                </div>

                {/* Variants Section */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          📦
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Product Variants
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Configure different variants of your product
                        </p>
                      </div>
                    </div>
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
                      {editVariants.length} variant
                      {editVariants.length !== 1 ? "s" : ""}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {editVariants.map((variant, index) => (
                      <div
                        key={index}
                        className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-semibold text-sm">
                                {index + 1}
                              </span>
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
                            <label className="block text-sm font-medium text-gray-700">
                              Weight (g) *
                            </label>
                            <input
                              type="number"
                              value={variant.weight}
                              onChange={(e) =>
                                handleEditVariantChange(
                                  index,
                                  "weight",
                                  e.target.value
                                )
                              }
                              placeholder="Enter weight"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Cost Price (₹) *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) =>
                                handleEditVariantChange(
                                  index,
                                  "price",
                                  e.target.value
                                )
                              }
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Selling Price (₹) *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.selling_price}
                              onChange={(e) =>
                                handleEditVariantChange(
                                  index,
                                  "selling_price",
                                  e.target.value
                                )
                              }
                              placeholder="0.00"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Stock *
                            </label>
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) =>
                                handleEditVariantChange(
                                  index,
                                  "stock",
                                  e.target.value
                                )
                              }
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
                    <span className="font-medium text-lg">
                      Add Another Variant
                    </span>
                  </button>
                </div>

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
                      "Update Product"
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
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm Delete
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this product? This action cannot
              be undone.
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No products found
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory
              ? "Try adjusting your search or filter criteria."
              : "Get started by adding your first product."}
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