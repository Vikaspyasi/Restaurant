import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard/Dashboard';
import Tables from './pages/Tables/Tables';
import OrderLine from './pages/OrderLine/OrderLine';
import MenuManagement from './pages/MenuManagement/MenuManagement';

function App() {
  return (
    <Router>
      <div className="app">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tables" element={<Tables />} />
            <Route path="/order-line" element={<OrderLine />} />
            <Route path="/menu" element={<MenuManagement />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
