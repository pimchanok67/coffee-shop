import React, { useState } from 'react';
import { CoffeeLabProvider, useCoffeeLab } from './context/CoffeeLabContext';
import { Navbar } from './components/Navbar';
import { StorefrontView } from './components/StorefrontView';
import { PosView } from './components/PosView';
import { AdminView } from './components/AdminView';
import { LoginView } from './components/LoginView';

function CoffeeLabShell() {
  const { currentUser } = useCoffeeLab();
  const [activeView, setActiveView] = useState('storefront'); // 'storefront' | 'pos' | 'admin' | 'login'
  const [pendingView, setPendingView] = useState('pos');
  const [cartOpen, setCartOpen] = useState(false);

  const handleNavigate = (targetView) => {
    if (targetView === 'pos') {
      if (!currentUser) {
        setPendingView('pos');
        setActiveView('login');
        return;
      }
    }
    if (targetView === 'admin') {
      if (!currentUser || currentUser.role !== 'admin') {
        setPendingView('admin');
        setActiveView('login');
        return;
      }
    }
    setActiveView(targetView);
  };

  const handleLoginSuccess = (user) => {
    if (pendingView === 'admin' && user.role === 'admin') {
      setActiveView('admin');
    } else if (pendingView === 'admin' && user.role !== 'admin') {
      setActiveView('pos');
    } else {
      setActiveView(pendingView || 'pos');
    }
  };

  const renderContent = () => {
    if (activeView === 'login') {
      return (
        <LoginView
          requiredRole={pendingView}
          onSuccess={handleLoginSuccess}
        />
      );
    }
    if (activeView === 'pos') {
      if (!currentUser) {
        return <LoginView requiredRole="pos" onSuccess={handleLoginSuccess} />;
      }
      return <PosView />;
    }
    if (activeView === 'admin') {
      if (!currentUser || currentUser.role !== 'admin') {
        return <LoginView requiredRole="admin" onSuccess={handleLoginSuccess} />;
      }
      return <AdminView />;
    }
    return <StorefrontView cartOpen={cartOpen} setCartOpen={setCartOpen} />;
  };

  return (
    <div className="app-shell">
      <Navbar
        activeView={activeView}
        onChangeView={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />
      <main className="main-container">{renderContent()}</main>
    </div>
  );
}

export default function App() {
  return (
    <CoffeeLabProvider>
      <CoffeeLabShell />
    </CoffeeLabProvider>
  );
}
