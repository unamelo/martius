import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from "./contexts/AuthContext";

import AuthPage from "./pages/AuthPage";
import Main from "./pages/Main";
import ProtectedRoute from "./components/ProtectedRoute";
import UserProFileForm from "./components/career-advisor/UserProFileForm";
import './index.css'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      
      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Main />} />
        <Route path="/profile" element={<UserProFileForm />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
          <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;