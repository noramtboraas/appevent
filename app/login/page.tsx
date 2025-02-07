'use client';

import { useRouter } from 'next/navigation'; 
import useAuth from '../hooks/useAuth';

const Login = () => {

  const { user, login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    const response = await login();

    if (response.success) {
      router.push('/home');
    } else {
      alert('Login failed');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-semibold mb-6">Login</h1>
        <button onClick={handleLogin} className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-4">
          Login
        </button>
        <p className="text-center">
          Don't have an account?{' '}
          <a href="/register" className="text-blue-500">Register here</a>
        </p>
      </div>
    </div>
  );
};

export default Login;

