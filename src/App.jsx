import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NotFound from './pages/NotFound.jsx';

const IS_STATIC_SITE = import.meta.env.VITE_STATIC_MODE === 'true';

export default function App() {
  const location = useLocation();
  const isAdmin = !IS_STATIC_SITE && location.pathname.startsWith('/admin');
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [location.pathname]);

  return <>{!isAdmin && <Navbar/>}<Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/project/:slug" element={<ProjectPage/>}/>
    {!IS_STATIC_SITE && <>
      <Route path="/admin/login" element={<AdminLogin/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/admin" element={<Dashboard/>}/>
    </>}
    <Route path="*" element={<NotFound/>}/>
  </Routes></>;
}
