import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShoppingBag,
  LayoutDashboard,
  Package,
  Ticket,
  Menu,
  Share2,
  X,
  LogOut,
  FileText,
  Component
} from 'lucide-react';

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      console.log('Attempting logout from sidebar...');
      
      // Use the working logout endpoint
      const res = await axios.get('/api/v1/admin/adminLogout', {
        withCredentials: true
      });
      
      console.log('Logout response:', res);

      if (res.data.success === true) {
        // Clear any local storage
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        
        // Update AuthContext state
        logout();
        
        // Navigate to login page
        navigate('/', { replace: true });
      }
    } catch (error) {
      console.error('Logout error:', error);
      
      // Even if logout fails, clear state and redirect
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');
      
      // Update AuthContext state
      logout();
      
      // Navigate to login page
      navigate('/', { replace: true });
    }
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  const links = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/dashboard' },
    { name: 'Products', icon: <ShoppingBag size={20} />, href: '/products' },
    { name: 'Orders', icon: <Package size={20} />, href: '/orders' },
    { name: 'Categories', icon: <Package size={20} />, href: '/categories' },
    { name: 'Blogs', icon: <FileText size={20} />, href: '/blogs' },
    { name: 'Coupons', icon: <Ticket size={20} />, href: '/coupon' },
    { name: 'Referral Discount', icon: <Share2 size={20} />, href: '/referrals' },
    { name: 'Add Combo', icon: <Component size={20} />, href: '/combo' },
    // { name: 'Users', icon: <Users size={20} />, href: '/users' },
  ];

  return (
    <>
      {/* Mobile Toggle */}
      <div className=" md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleSidebar}
          className="bg-white p-2 rounded shadow-md"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
       className={`fixed top-0 left-0 h-full  overflow-y-auto md:h-[90vh]  w-64 bg-white border-r shadow-lg z-40 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:block`}
      >
        <div className="p-6 h-full flex flex-col">
         
          <nav className="flex flex-col gap-4">
            {links.map((link) => (
              <NavLink
              key={link.name}
              to={link.href}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-md transition ${
                  isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              {link.icon}
              <span>{link.name}</span>
            </NavLink>
            ))}
          </nav>

          {/* Logout Button */}
          <div onClick={handleLogout} className="mt-auto pt-10">
            <a
              href="#"
              className="flex items-center gap-3 text-red-600 hover:text-red-800 px-4 py-2 rounded-md cursor-pointer"
            >
              <LogOut size={20} />
              Logout
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;