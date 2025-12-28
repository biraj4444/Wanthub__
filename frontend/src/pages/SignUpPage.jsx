import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, User, Mail, Lock, UserPlus } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import AuthImagePattern from "../components/AuthImagePattern";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const { signup, isSigningUp } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("Full name is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (formData.password !== formData.confirmPassword) return toast.error("Passwords do not match");
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      signup({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
      });
    }
  };

  return (
    <div className="min-h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary flex items-center justify-center p-4 safe-area-top safe-area-bottom">
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-telegram-accent to-telegram-accent-hover rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white text-3xl font-bold">👥</span>
          </div>
          <h1 className="text-3xl font-bold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Create Account
          </h1>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Join the conversation and connect with others
          </p>
        </div>

        {/* Sign Up Form */}
        <div className="card-telegram p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name Input */}
            <div>
              <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                Full Name
              </label>
              <div className="relative">
                <User size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                <input
                  type="text"
                  className="input-telegram w-full pl-10"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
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
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength="6"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted hover:text-telegram-text-primary dark:hover:text-telegram-dark-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="mt-1 text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted">
                Must be at least 6 characters long
              </p>
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="input-telegram w-full pl-10 pr-10"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  minLength="6"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted hover:text-telegram-text-primary dark:hover:text-telegram-dark-text-primary transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                className="w-4 h-4 text-telegram-accent rounded focus:ring-telegram-accent mt-1"
                required
              />
              <label className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                I agree to the{" "}
                <Link to="/terms" className="text-telegram-accent hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-telegram-accent hover:underline">
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSigningUp}
              className="w-full btn-telegram disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSigningUp ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <UserPlus size={18} />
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
                Or sign up with
              </span>
            </div>
          </div>

          {/* Social Signup Options */}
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

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-telegram-accent hover:underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Background Pattern */}
      <AuthImagePattern
        title="Join Chat Today"
        subtitle="Experience seamless messaging with our modern chat platform"
      />
    </div>
  );
};

export default SignUpPage;