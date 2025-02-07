'use client';
import { register } from 'module';
import useAuth from '../hooks/useAuth'; 
import { useRouter } from 'next/navigation'; 

const Register = () => {
  
  const { user, register } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    const response = await register();

    if (response.success) {
      router.push('/home');
    } else {
      alert('Login failed');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-semibold mb-6">Register</h1>
        <button onClick={handleRegister} className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-4">
          Register
        </button>
        <p className="text-center">
          Already have an account?{' '}
          <a href="/login" className="text-blue-500">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
