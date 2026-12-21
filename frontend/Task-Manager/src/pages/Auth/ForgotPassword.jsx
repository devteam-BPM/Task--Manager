import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/layouts/AuthLayout.jsx';
import Input from '../../components/Inputs/Input.jsx';
import { validateEmail } from '../../utils/helper.js';
import { API_Paths } from '../../utils/apiPaths.js';
import axiosInstance from '../../utils/axiosInstance.js';
import toast from 'react-hot-toast';
import { LuArrowLeft, LuKeyRound, LuMail, LuCheck } from 'react-icons/lu';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Request OTP, 2: Enter OTP & New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);

  const navigate = useNavigate();

  // Handle countdown timer for resending OTP
  useEffect(() => {
    let interval = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Step 1: Send OTP to user's email
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await axiosInstance.post(API_Paths.AUTH.FORGOT_PASSWORD, {
        email: email.trim(),
      });

      toast.success(response.data.message || 'OTP sent successfully to your email');
      setStep(2);
      setResendTimer(60); // 60s cooldown
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send OTP. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password with OTP
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!otp || otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP sent to your email');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await axiosInstance.post(API_Paths.AUTH.RESET_PASSWORD, {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });

      toast.success(response.data.message || 'Password reset successfully!');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to reset password. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className='lg:w-[70%] h-3/4 md:h-full flex flex-col justify-center'>
        <Link
          to="/login"
          className='inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary mb-4 transition-colors w-fit'
        >
          <LuArrowLeft className='text-sm' />
          Back to Login
        </Link>

        {step === 1 ? (
          <div>
            <div className='w-12 h-12 bg-blue-50 text-primary rounded-xl flex items-center justify-center mb-4'>
              <LuMail className='text-2xl' />
            </div>
            <h3 className='text-xl font-semibold text-black'>Forgot Password?</h3>
            <p className='text-xs text-slate-600 mt-[5px] mb-6'>
              No worries! Enter your registered email address and we'll send a 6-digit verification code to reset your password.
            </p>

            <form onSubmit={handleSendOtp}>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                label='Registered Email Address'
                placeholder='you@example.com'
                type='email'
              />

              {error && <p className='text-red-500 text-xs pb-2.5'>{error}</p>}

              <button
                type='submit'
                disabled={loading}
                className='btn-primary flex items-center justify-center gap-2'
              >
                {loading ? 'Sending OTP...' : 'Send Verification OTP'}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div className='w-12 h-12 bg-blue-50 text-primary rounded-xl flex items-center justify-center mb-4'>
              <LuKeyRound className='text-2xl' />
            </div>
            <h3 className='text-xl font-semibold text-black'>Reset Password</h3>
            <p className='text-xs text-slate-600 mt-[5px] mb-2'>
              Enter the 6-digit code sent to <strong className='text-slate-800'>{email}</strong> and choose a new password.
            </p>
            <button
              type='button'
              onClick={() => { setStep(1); setError(null); }}
              className='text-[11px] text-primary hover:underline mb-5 inline-block'
            >
              Change Email
            </button>

            <form onSubmit={handleResetPassword}>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                label='6-Digit Verification Code'
                placeholder='123456'
                type='text'
              />

              <Input
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                label='New Password'
                placeholder='Min 6 characters'
                type='password'
              />

              <Input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                label='Confirm New Password'
                placeholder='Re-enter new password'
                type='password'
              />

              {error && <p className='text-red-500 text-xs pb-2.5'>{error}</p>}

              <button
                type='submit'
                disabled={loading}
                className='btn-primary flex items-center justify-center gap-2'
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <div className='flex items-center justify-between mt-4 text-xs text-slate-600'>
                <span>Didn't receive the email?</span>
                {resendTimer > 0 ? (
                  <span className='text-slate-400'>Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type='button'
                    onClick={handleSendOtp}
                    disabled={loading}
                    className='text-primary font-medium hover:underline cursor-pointer'
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
