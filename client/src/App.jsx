import React from 'react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AppRoutes } from './routes/AppRoutes';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { SidebarProvider } from './context/SidebarContext';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <SidebarProvider>
          <div className="app-container">
            <Navbar />
            <div className="main-content">
              <AppRoutes />
            </div>
            <Footer />
          </div>
        </SidebarProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
