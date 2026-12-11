import React, { useState } from 'react';
import { STAFF_USERS } from '../data';

export function LoginPage({ currentUser, needAdmin, onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = STAFF_USERS.find(
      (u) => u.username === username.trim() && u.password === password
    );
    if (!found) {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      return;
    }
    onLogin(found);
  };

  return (
    <div className="login-wrap">
      <form className="panel login-box" onSubmit={handleSubmit}>
        <h2>เข้าสู่ระบบพนักงาน</h2>

        {currentUser && needAdmin && currentUser.role !== 'admin' && (
          <div className="notice warn">หน้า Admin ต้องเข้าสู่ระบบด้วยบัญชี Admin</div>
        )}
        {error && <div className="notice err">{error}</div>}

        <input
          placeholder="Username (admin / barista)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn w-full">
          เข้าสู่ระบบ
        </button>

        <div className="hint-box">
          <small>บัญชีทดสอบ:</small>
          <button
            type="button"
            className="btn-outline sm"
            onClick={() => {
              setUsername('admin');
              setPassword('password123');
            }}
          >
            กรอก Admin (admin / password123)
          </button>
          <button
            type="button"
            className="btn-outline sm"
            onClick={() => {
              setUsername('barista');
              setPassword('coffee123');
            }}
          >
            กรอก Barista (barista / coffee123)
          </button>
        </div>
      </form>
    </div>
  );
}
