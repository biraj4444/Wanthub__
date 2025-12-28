import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { 
  Moon, 
  Sun, 
  Settings, 
  User, 
  LogOut, 
  Menu, 
  X,
  Bell,
  Search
} from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { authUser, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  const toggleTheme = () => {
    setTheme(theme === "telegram" ? "telegram-dark" : "telegram");
  };

  // Don't show navbar on auth pages
  const hideNavbarOnRoutes = ["/login", "/signup"];
  const currentPath = window.location.pathname;
  const shouldHideNavbar = hideNavbarOnRoutes.includes(currentPath);

  if (shouldHideNavbar || !authUser) {
    return null;
  }

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="hidden lg:block bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary border-b border-telegram-border dark:border-telegram-dark-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-telegram-accent to-telegram-accent-hover rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">💬</span>
                </div>
                <span className="font-bold text-xl text-telegram-text-primary dark:text-telegram-dark-text-primary">
                  Chat
                </span>
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center gap-6">
              <Link
                to="/"
                className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary hover:text-telegram-accent dark:hover:text-telegram-dark-accent transition-colors"
              >
                Home
              </Link>
              <Link
                to="/profile"
                className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary hover:text-telegram-accent dark:hover:text-telegram-dark-accent transition-colors"
              >
                Profile
              </Link>
              <Link
                to="/settings"
                className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary hover:text-telegram-accent dark:hover:text-telegram-dark-accent transition-colors"
              >
                Settings
              </Link>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              {/* Search Button */}
              <button className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                <Search size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
              </button>

              {/* Notifications */}
              <button className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors relative">
                <Bell size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                title="Toggle theme"
              >
                {theme === "telegram" ? (
                  <Moon size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                ) : (
                  <Sun size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                )}
              </button>

              {/* User Menu */}
              <div className="relative group">
                <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                  <img
                    src={authUser.profilePic || "/avatar.png"}
                    alt={authUser.fullName}
                    className="w-8 h-8 rounded-full object-cover border-2 border-telegram-border dark:border-telegram-dark-border"
                  />
                  <span className="text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary hidden md:block">
                    {authUser.fullName}
                  </span>
                </button>

                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-48 bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary border border-telegram-border dark:border-telegram-dark-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-telegram-text-primary dark:text-telegram-dark-text-primary hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-telegram-text-primary dark:text-telegram-dark-text-primary hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                  >
                    <Settings size={16} />
                    Settings
                  </Link>
                  <hr className="my-1 border-telegram-border dark:border-telegram-dark-border" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full text-left"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navbar */}
      <nav className="lg:hidden bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary border-b border-telegram-border dark:border-telegram-dark-border sticky top-0 z-40">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-telegram-accent to-telegram-accent-hover rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">💬</span>
              </div>
              <span className="font-bold text-xl text-telegram-text-primary dark:text-telegram-dark-text-primary">
                Chat
              </span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
            >
              {isMobileMenuOpen ? (
                <X size={24} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
              ) : (
                <Menu size={24} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="border-t border-telegram-border dark:border-telegram-dark-border">
            <div className="px-4 py-3 space-y-3">
              {/* User Info */}
              <div className="flex items-center gap-3 pb-3 border-b border-telegram-border dark:border-telegram-dark-border">
                <img
                  src={authUser.profilePic || "/avatar.png"}
                  alt={authUser.fullName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                    {authUser.fullName}
                  </p>
                  <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                    {authUser.email}
                  </p>
                </div>
              </div>

              {/* Navigation Links */}
              <Link
                to="/"
                className="block px-3 py-2 rounded-lg text-telegram-text-primary dark:text-telegram-dark-text-primary hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/profile"
                className="block px-3 py-2 rounded-lg text-telegram-text-primary dark:text-telegram-dark-text-primary hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Profile
              </Link>
              <Link
                to="/settings"
                className="block px-3 py-2 rounded-lg text-telegram-text-primary dark:text-telegram-dark-text-primary hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Settings
              </Link>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-telegram-border dark:border-telegram-dark-border">
                <button className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                  <Search size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                </button>
                <button className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors relative">
                  <Bell size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors"
                >
                  {theme === "telegram" ? (
                    <Moon size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                  ) : (
                    <Sun size={18} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                  )}
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ml-auto"
                >
                  <LogOut size={18} className="text-red-500" />
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;