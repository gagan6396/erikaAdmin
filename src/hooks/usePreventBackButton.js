import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const usePreventBackButton = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    // If user is authenticated and on login page, redirect to dashboard
    if (isAuthenticated && location.pathname === '/') {
      navigate('/dashboard', { replace: true });
      return;
    }

    // Only set up the popstate listener if user is authenticated
    if (!isAuthenticated) return;

    const handlePopState = () => {
      // If user tries to go back to login page, redirect to dashboard
      if (window.location.pathname === '/') {
        navigate('/dashboard', { replace: true });
      }
    };

    // Add event listener for popstate (back/forward button)
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isAuthenticated, loading, navigate, location.pathname]);
}; 