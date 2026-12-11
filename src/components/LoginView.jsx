import React, { useState } from 'react';
import { Coffee, Lock, User, Eye, EyeOff, ArrowRight, ShieldAlert } from 'lucide-react';
import { useCoffeeLab } from '../context/CoffeeLabContext';
import { STAFF_ACCOUNTS } from '../data/initialData';

export function LoginView({ onSuccess, requiredRole }) {
  const { login, currentUser } = useCoffeeLab();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(username, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (onSuccess) onSuccess(result.user);
  };

  const handleDemoFill = (account) => {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Coffee size={26} />
          </div>
          <h2>Coffee Lab Staff Portal</h2>
          <p>
            เข้าสู่ระบบเพื่อใช้งานหน้า POS จัดการออเดอร์หน้าร้าน และระบบหลังบ้าน Admin
          </p>
        </div>

        {currentUser && requiredRole === 'admin' && currentUser.role !== 'admin' && (
          <div className="alert-banner warning">
            <ShieldAlert size={18} />
            <span>
              บัญชี <strong>{currentUser.name}</strong> ไม่มีสิทธิ์เข้าถึงหน้าหลังบ้าน Admin
              กรุณาเข้าสู่ระบบด้วยบัญชี <strong>Admin</strong>
            </span>
          </div>
        )}

        {error && (
          <div className="alert-banner error">
            <span>{error}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="option-group">
            <label htmlFor="login-username">ชื่อผู้ใช้ (Username)</label>
            <div className="input-with-icon">
              <User size={16} />
              <input
                id="login-username"
                type="text"
                placeholder="กรอกชื่อผู้ใช้ เช่น admin หรือ barista"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="option-group">
            <label htmlFor="login-password">รหัสผ่าน (Password)</label>
            <div className="input-with-icon">
              <Lock size={16} />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="สลับการแสดงรหัสผ่าน"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            <span>เข้าสู่ระบบ</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="demo-accounts-box">
          <p className="demo-title">บัญชีทดสอบ (คลิกเพื่อกรอกอัตโนมัติ):</p>
          <div className="demo-buttons">
            {STAFF_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                className="demo-account-btn"
                onClick={() => handleDemoFill(acc)}
              >
                <div>
                  <strong>{acc.role === 'admin' ? 'Admin' : 'Barista'}</strong>
                  <span>
                    {acc.username} / {acc.password}
                  </span>
                </div>
                <small>{acc.role === 'admin' ? 'POS + หลังบ้าน' : 'POS เท่านั้น'}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
