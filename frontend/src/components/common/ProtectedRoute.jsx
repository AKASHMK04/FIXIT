import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen label="Verifying your session..." />;
  }

  if (!user) {
    const loginPath =
      allowedRoles?.includes('professional')
        ? '/login/professional'
        : allowedRoles?.includes('admin')
        ? '/login/admin'
        : '/login/customer';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeByRole = {
      customer: '/customer/dashboard',
      professional: '/professional/dashboard',
      admin: '/admin/verification',
    };
    return <Navigate to={homeByRole[user.role] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
