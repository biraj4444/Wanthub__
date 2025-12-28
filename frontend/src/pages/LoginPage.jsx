import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, User, Lock } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import AuthImagePattern from "../components/AuthImagePattern";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="min-h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary flex items-center justify-center p-4 safe-area-top safe-area-bottom">
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-telegram-accent to-telegram-accent-hover rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white text-3xl font-bold">💬</span>
          </div>
          <h1 className="text-3xl font-bold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Welcome Back
          </h1>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Sign in to continue to your conversations
          </p>
        </div>

        {/* Login Form */}
        <div className="card-telegram p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                Email Address
              </label>
              <div className="relative">
                <User size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                <input
                  type="email"
                  className="input-telegram w-full pl-10"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input-telegram w-full pl-10 pr-10"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted hover:text-telegram-text-primary dark:hover:text-telegram-dark-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-telegram-accent rounded focus:ring-telegram-accent"
                />
                <span className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                  Remember me
                </span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-telegram-accent hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full btn-telegram disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-telegram-border dark:border-telegram-dark-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary text-telegram-text-muted dark:text-telegram-dark-text-muted">
                Or continue with
              </span>
            </div>
          </div>

          {/* Social Login Options */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="btn-telegram-secondary flex items-center justify-center gap-2"
            >
              <div className="w-5 h-5 bg-blue-600 rounded"></div>
              Google
            </button>
            <button
              type="button"
              className="btn-telegram-secondary flex items-center justify-center gap-2"
            >
              <div className="w-5 h-5 bg-gray-800 rounded"></div>
              GitHub
            </button>
          </div>
        </div>

        {/* Sign Up Link */}
        <div className="text-center mt-6">
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-telegram-accent hover:underline font-medium"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* Background Pattern */}
      <AuthImagePattern
        title="Welcome back to Chat"
        subtitle="Connect with friends and family seamlessly"
      />
    </div>
  );
};

export default LoginPage;