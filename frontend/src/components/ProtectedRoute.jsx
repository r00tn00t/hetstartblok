import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function ProtectedRoute({ children, rollen }) {
  const { user, token, loading } = useAuth();
  if (loading) return <p className="melding">Laden...</p>;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (rollen && !rollen.includes(user.rol)) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute;
