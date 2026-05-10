import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(res.data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verifyToken();
  }, [token]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="glass-panel p-10 rounded-3xl w-full max-w-md text-center shadow-xl">
        {status === 'verifying' && (
          <div>
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold">Verifying your email...</h2>
          </div>
        )}
        
        {status === 'success' && (
          <div>
            <div className="text-5xl mb-4 text-green-500">✅</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Verified!</h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link to="/login" className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all">
              Proceed to Login
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div className="text-5xl mb-4 text-red-500">❌</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Verification Failed</h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link to="/login" className="px-6 py-3 bg-gray-200 text-gray-800 font-bold rounded-xl hover:bg-gray-300 transition-all">
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
