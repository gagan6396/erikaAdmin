import { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, MoreHorizontal, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

// Axios wrapper for API calls
const axiosPost = async (url, data) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return { data: await response.json() };
};

const axiosPatch = async (url, data) => {
  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return { data: await response.json() };
};

const axiosDelete = async (url, data) => {
  const response = await fetch(url, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return { data: await response.json() };
};

export default function OrdersTable() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [user, setUser] = useState()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [newDeliveryStatus, setNewDeliveryStatus] = useState('')
  const [editType, setEditType] = useState('payment')
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalOrders, setTotalOrders] = useState(0)
  const [loading, setLoading] = useState(false)
  const [ordersPerPage] = useState(10) // You can make this configurable

  const paymentStatusOptions = ['pending', 'paid', 'failed']
  const deliveryStatusOptions = ['pending', 'cancelled', 'shipped', 'delivered']

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage]);

  const fetchOrders = async (page) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/v2/order/geteveryorder', {
        page: page,
        limit: ordersPerPage
      });
      
      const data = res.data;
      setOrders(data.orders);
      setTotalPages(data.pagination.totalPages);
      setTotalOrders(data.pagination.totalOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      alert('Error fetching orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  function getStatusColor(status) {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  async function getDetails(userId) {
    try {
      const res = await axiosPost('/api/v2/user/getuserbyid', {
        userId: userId
      });
      const data = res.data;
      setUser(data.user.firstname);
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  }

  const handleView = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
    getDetails(order.user);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setNewStatus(order.paymentInfo?.status || order.paymentStatus);
    setNewDeliveryStatus(order.isDelivered);
    setEditType('payment');
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingOrder(null);
    setNewStatus('');
    setNewDeliveryStatus('');
    setEditType('payment');
  };

  const handleStatusUpdate = async () => {
    if (editingOrder && (newStatus || newDeliveryStatus)) {
      try {
        const updateData = {};
        
        if (editType === 'payment') {
          updateData.paymentStatus = newStatus;
          updateData.paymentInfo = { 
            ...editingOrder.paymentInfo, 
            status: newStatus 
          };
        } else if (editType === 'delivery') {
          updateData.isDelivered = newDeliveryStatus;
          if (newDeliveryStatus === 'delivered') {
            updateData.deliveredAt = new Date();
          }
        }
  
        const res = await axiosPatch('/api/v2/order/updatestatus', {
          orderId: editingOrder._id,
          newStatus,
          newDeliveryStatus
        });
        
        // Update the local state
        setOrders(orders.map(order => 
          order._id === editingOrder._id 
            ? { ...order, ...updateData }
            : order
        ));
        
        closeEditModal();
        alert(`${editType === 'payment' ? 'Payment' : 'Delivery'} status updated successfully!`);
      } catch (error) {
        console.error('Error updating order status:', error);
        alert('Failed to update order status. Please try again.');
      }
    }
  };

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        const res = await axiosDelete('/api/v2/order/deleteorder', {
          orderId: orderId
        });
        if (res) {
          // Refresh the current page after deletion
          fetchOrders(currentPage);
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Failed to delete order. Please try again.');
      }
    }
  };

  return (
    <div className="p-6 text-black">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="text-sm text-gray-600">
          Total Orders: {totalOrders}
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivery Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.paymentInfo?.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{order.customerInfo?.firstname || order.user}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.paymentInfo?.status || order.paymentStatus)}`}>
                        {order.paymentInfo?.status || order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.isDelivered)}`}>
                        {order.isDelivered}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">₹{order.amount}</td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(order)}
                          className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="View Order Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleEdit(order)}
                          className="p-1 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                          title="Edit Order Status"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(order._id)}
                          className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Delete Order"
                        >
                          <Trash2 size={16} />
                        </button>
                        <button
                          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded"
                          title="More Options"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing{' '}
                    <span className="font-medium">{(currentPage - 1) * ordersPerPage + 1}</span>
                    {' '}to{' '}
                    <span className="font-medium">
                      {Math.min(currentPage * ordersPerPage, totalOrders)}
                    </span>
                    {' '}of{' '}
                    <span className="font-medium">{totalOrders}</span>
                    {' '}results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                    <button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    
                    {/* Page Numbers */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNumber === currentPage
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                    
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Order Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Order Details</h2>
              <button onClick={closeModal} className="p-1 hover:bg-gray-100 rounded">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Order Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Order ID:</span>
                      <p className="font-medium">{selectedOrder.paymentInfo?.id}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Order Date:</span>
                      <p className="font-medium">
                        {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Amount:</span>
                      <p className="font-medium text-lg">₹{selectedOrder.amount}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Payment Status:</span>
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedOrder.paymentInfo?.status || selectedOrder.paymentStatus)}`}>
                        {selectedOrder.paymentInfo?.status || selectedOrder.paymentStatus}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Delivery Status:</span>
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedOrder.isDelivered)}`}>
                        {selectedOrder.isDelivered}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Customer Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">User Name:</span>
                      <p className="font-medium">{user}</p>
                    </div>
                    {selectedOrder.shippingAddress && (
                      <>
                        <div>
                          <span className="text-sm text-gray-500">Name:</span>
                          <p className="font-medium">{selectedOrder.shippingAddress.firstname} {selectedOrder.shippingAddress.lastname}</p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Phone:</span>
                          <p className="font-medium">{selectedOrder.shippingAddress.mobile_no || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Address:</span>
                          <p className="font-medium">
                            {selectedOrder.shippingAddress.address || 'N/A'}
                            {selectedOrder.shippingAddress.city && `, ${selectedOrder.shippingAddress.city}`}
                            {selectedOrder.shippingAddress.state && `, ${selectedOrder.shippingAddress.state}`}
                            {selectedOrder.shippingAddress.pincode && ` - ${selectedOrder.shippingAddress.pincode}`}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Order Items</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product ID</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Weight</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedOrder.items.map((item, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 text-sm">{item.productId}</td>
                            <td className="px-4 py-2 text-sm">{item.quantity}</td>
                            <td className="px-4 py-2 text-sm">{item.weight ? `${item.weight}g` : ''}</td>
                            <td className="px-4 py-2 text-sm">{item.variant_data ? `₹${item.variant_data.selling_price}` : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedOrder.paymentInfo && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Payment Information</h3>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedOrder.razorpayPaymentId && (
                        <div>
                          <span className="text-sm text-gray-500">Razorpay Payment ID:</span>
                          <p className="font-medium">{selectedOrder.razorpayPaymentId}</p>
                        </div>
                      )}
                      {selectedOrder.razorpayOrderId && (
                        <div>
                          <span className="text-sm text-gray-500">Razorpay Order ID:</span>
                          <p className="font-medium">{selectedOrder.razorpayOrderId}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Status Modal */}
      {isEditModalOpen && editingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Edit Order Status</h2>
              <button onClick={closeEditModal} className="p-1 hover:bg-gray-100 rounded">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Order ID: <span className="font-medium">{editingOrder.paymentInfo?.id || editingOrder._id}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status Type</label>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setEditType('payment')}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      editType === 'payment' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Payment Status
                  </button>
                  <button
                    onClick={() => setEditType('delivery')}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      editType === 'delivery' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Delivery Status
                  </button>
                </div>
              </div>

              {editType === 'payment' && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Current Payment Status: 
                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(editingOrder.paymentInfo?.status || editingOrder.paymentStatus)}`}>
                      {editingOrder.paymentInfo?.status || editingOrder.paymentStatus}
                    </span>
                  </p>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Payment Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {paymentStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editType === 'delivery' && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Current Delivery Status: 
                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(editingOrder.isDelivered)}`}>
                      {editingOrder.isDelivered}
                    </span>
                  </p>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Delivery Status</label>
                  <select
                    value={newDeliveryStatus}
                    onChange={(e) => setNewDeliveryStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {deliveryStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center space-x-2"
              >
                <Check size={16} />
                <span>Update Status</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}