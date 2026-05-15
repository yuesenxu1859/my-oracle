import { useState } from 'react';

export default function AuthModal({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [usernameValid, setUsernameValid] = useState(null);
  const [passwordValid, setPasswordValid] = useState(null);

  const validateUsername = (value) => {
    if (!value) {
      setUsernameValid(null);
      return;
    }
    if (value.length > 8) {
      setUsernameValid({ valid: false, message: '用户名不能超过8个字符' });
    } else if (!/^[\u4e00-\u9fa5a-zA-Z0-9]+$/.test(value)) {
      setUsernameValid({ valid: false, message: '用户名只能包含中文、英文和数字' });
    } else {
      setUsernameValid({ valid: true, message: '用户名格式正确' });
    }
  };

  const validatePassword = (value) => {
    if (!value) {
      setPasswordValid(null);
      return;
    }
    if (value.length < 8 || value.length > 12) {
      setPasswordValid({ valid: false, message: '密码长度必须在8-12位之间' });
    } else if (!/^(?=.*[a-z])(?=.*[0-9])[a-z0-9]{8,12}$/.test(value)) {
      setPasswordValid({ valid: false, message: '密码必须包含小写字母和数字' });
    } else {
      setPasswordValid({ valid: true, message: '密码格式正确' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isLogin) {
      if (!usernameValid?.valid || !passwordValid?.valid) {
        setError('请检查输入格式');
        setLoading(false);
        return;
      }
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '请求失败');
      
      if (isLogin) {
        const meRes = await fetch('/api/auth/me', { credentials: 'include' });
        const user = await meRes.json();
        onLoginSuccess(user);
      } else {
        setIsLogin(true);
        setPassword('');
        setUsernameValid(null);
        setPasswordValid(null);
        setError('注册成功，请登录');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-sky-50"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl"></div>

      {/* 玻璃卡片 */}
      <div 
        className="auth-card relative z-10 w-full max-w-md mx-4 p-8 rounded-2xl shadow-xl"
      >
        {/* Logo 和标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-sky-500 mb-4 shadow-lg">
            <span className="text-3xl">🔮</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">QUANTUM ORACLE</h1>
          <p className="text-slate-500 text-sm tracking-wider">量子易经 · 占卜未来</p>
        </div>

        {/* 宣传文案 */}
        <div className="mb-6 p-4 rounded-xl bg-blue-50/60 border border-blue-100">
          <p className="text-slate-600 text-xs text-center leading-relaxed">
            融合量子随机性与古老易经智慧，<br/>
            以数字卦开启你的命运之门
          </p>
        </div>

        {/* 登录/注册表单 */}
        <h2 className="text-xl font-semibold text-slate-800 text-center mb-6">
          {isLogin ? '登录' : '注册'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="用户名"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (!isLogin) validateUsername(e.target.value);
              }}
              className={`w-full px-4 py-3 rounded-xl bg-white/80 border text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition ${
                usernameValid?.valid === false ? 'border-red-300 focus:ring-red-300' : 
                usernameValid?.valid === true ? 'border-green-300 focus:ring-green-300' : 
                'border-slate-200 focus:ring-blue-400'
              }`}
              required
            />
          </div>
          {usernameValid && (
            <p className={`text-xs ${usernameValid.valid ? 'text-green-500' : 'text-red-500'}`}>
              {usernameValid.message}
            </p>
          )}
          
          <div className="relative">
            <input
              type="password"
              placeholder="密码"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (!isLogin) validatePassword(e.target.value);
              }}
              className={`w-full px-4 py-3 rounded-xl bg-white/80 border text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition ${
                passwordValid?.valid === false ? 'border-red-300 focus:ring-red-300' : 
                passwordValid?.valid === true ? 'border-green-300 focus:ring-green-300' : 
                'border-slate-200 focus:ring-blue-400'
              }`}
              required
            />
          </div>
          {passwordValid && (
            <p className={`text-xs ${passwordValid.valid ? 'text-green-500' : 'text-red-500'}`}>
              {passwordValid.message}
            </p>
          )}
          
          {error && (
            <p className="text-red-500 text-sm text-center bg-red-50 py-2 rounded-lg">
              ⚠️ {error}
            </p>
          )}
          
          {!isLogin && (
            <p className="text-slate-400 text-xs text-center">
              用户名≤8字符（支持中文），密码8-12位（小写字母+数字）
            </p>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-700 transition disabled:opacity-50 shadow-lg"
          >
            {loading ? '处理中...' : (isLogin ? '登录' : '注册')}
          </button>
        </form>

        {/* 切换链接 */}
        <p className="text-center text-slate-500 text-sm mt-6">
          {isLogin ? '没有账号？' : '已有账号？'}
          <button
            onClick={() => { 
              setIsLogin(!isLogin); 
              setError('');
              setUsernameValid(null);
              setPasswordValid(null);
            }}
            className="ml-1 text-blue-600 hover:text-blue-700 hover:underline transition"
          >
            {isLogin ? '立即注册' : '去登录'}
          </button>
        </p>

        {/* 底部装饰文字 */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          <p className="text-center text-slate-400 text-xs">
            采集量子真空涨落 · 生成真随机数
          </p>
        </div>
      </div>
    </div>
  );
}
