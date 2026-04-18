import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Pieces from './pages/Pieces';
import Editor from './pages/Editor';
import Settings from './pages/Settings';
import About from './pages/About';
import { isLoggedIn } from './services/storage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (!isLoggedIn()) return <Navigate to="/login" replace state={{ from: loc }} />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={isLoggedIn() ? '/pieces' : '/login'} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/pieces" element={<RequireAuth><Pieces /></RequireAuth>} />
      <Route path="/editor/:id" element={<RequireAuth><Editor /></RequireAuth>} />
      <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
      <Route path="/about" element={<RequireAuth><About /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/pieces" replace />} />
    </Routes>
  );
}
