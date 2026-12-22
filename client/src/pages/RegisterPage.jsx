import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/formatters';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch('password');

  const onSubmit = async ({ name, email, password: pwd }) => {
    setServerError('');
    try {
      const user = await registerUser({ name, email, password: pwd });
      toast.success(`Account created! Welcome, ${user.name}.`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not create account.'));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="surface-card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <Logo showTagline />
          </div>
          <h1 className="font-heading text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
            Save favourite cars, publish reviews, and store comparisons.
          </p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#EF4444]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium mb-1.5">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              className="input-field"
              placeholder="Aarav Sharma"
              {...register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' },
              })}
            />
            {errors.name && <p className="text-xs text-[#EF4444] mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium mb-1.5">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              className="input-field"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
            {errors.email && <p className="text-xs text-[#EF4444] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium mb-1.5">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              className="input-field"
              placeholder="Min 8 chars, letter + number"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Minimum 8 characters required' },
                validate: {
                  hasLetter: (v) => /[A-Za-z]/.test(v) || 'Include at least one letter',
                  hasNumber: (v) => /\d/.test(v) || 'Include at least one number',
                },
              })}
            />
            {errors.password && (
              <p className="text-xs text-[#EF4444] mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-medium mb-1.5">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              className="input-field"
              placeholder="Re-enter password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (v) => v === password || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-[#EF4444] mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
            <UserPlus className="h-4 w-4" />
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 dark:text-[#94A3B8] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#2563EB] dark:text-[#38BDF8] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
