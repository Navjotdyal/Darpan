import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './components/Dashboard';
import Layout from './components/Layout';
import PDFUpload from './components/PDFUpload';
import ReportGenerator from './components/ReportGenerator';
import './index.css';

// Placeholder components
const Placeholder = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-full text-textMuted">
    <h1 className="text-3xl font-bold mb-4 text-white">{title}</h1>
    <p>This view is under construction.</p>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('token');
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Main Application Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/ingest" element={<ProtectedRoute><PDFUpload onUploadSuccess={() => {}} /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><ReportGenerator /></ProtectedRoute>} />
        <Route path="/forecast" element={<ProtectedRoute><Placeholder title="ML Emission Projections" /></ProtectedRoute>} />
        <Route path="/plants" element={<ProtectedRoute><Placeholder title="Plant Management" /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute><Placeholder title="Alert Management" /></ProtectedRoute>} />
        <Route path="/insights" element={<ProtectedRoute><Placeholder title="AI Insights" /></ProtectedRoute>} />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
