import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Mail, User, Calendar, Shield, Edit2, Save, X } from "lucide-react";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: authUser?.fullName || "",
    email: authUser?.email || "",
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  const handleEditProfile = async () => {
    try {
      await updateProfile(editForm);
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleCancelEdit = () => {
    setEditForm({
      fullName: authUser?.fullName || "",
      email: authUser?.email || "",
    });
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary pt-20 safe-area-top">
      <div className="max-w-4xl mx-auto p-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Profile Settings
          </h1>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Manage your profile information and account settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card-telegram p-6 text-center">
              {/* Avatar */}
              <div className="relative inline-block mb-4">
                <div className="relative group">
                  <img
                    src={selectedImg || authUser?.profilePic || "/avatar.png"}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover border-4 border-telegram-accent shadow-xl"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className={`absolute bottom-0 right-0 bg-telegram-accent hover:bg-telegram-accent-hover p-3 rounded-full cursor-pointer transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                      isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
                    }`}
                  >
                    {isUpdatingProfile ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Camera className="w-5 h-5 text-white" />
                    )}
                    <input
                      type="file"
                      id="avatar-upload"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isUpdatingProfile}
                    />
                  </label>
                </div>
              </div>

              {/* User Info */}
              <h2 className="text-xl font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-1">
                {authUser?.fullName}
              </h2>
              <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary mb-4">
                {authUser?.email}
              </p>

              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Active Account
              </div>
            </div>

            {/* Quick Stats */}
            <div className="card-telegram p-6 mt-6">
              <h3 className="font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-4">
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                    Account Type
                  </span>
                  <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary font-medium">
                    Premium
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                    Storage Used
                  </span>
                  <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary font-medium">
                    2.3 GB
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                    Last Active
                  </span>
                  <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary font-medium">
                    Just now
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="card-telegram p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary">
                  Personal Information
                </h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-telegram-secondary flex items-center gap-2"
                  >
                    <Edit2 size={16} />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCancelEdit}
                      className="btn-telegram-secondary flex items-center gap-2"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                    <button
                      onClick={handleEditProfile}
                      disabled={isUpdatingProfile}
                      className="btn-telegram flex items-center gap-2 disabled:opacity-50"
                    >
                      {isUpdatingProfile ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      Save
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                      className="input-telegram w-full"
                    />
                  ) : (
                    <div className="flex items-center gap-3 p-3 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg">
                      <User size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        {authUser?.fullName}
                      </span>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
                    Email Address
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="input-telegram w-full"
                    />
                  ) : (
                    <div className="flex items-center gap-3 p-3 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg">
                      <Mail size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        {authUser?.email}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="card-telegram p-6">
              <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                Account Information
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg">
                  <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                    <div>
                      <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        Member Since
                      </p>
                      <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                        When you joined the platform
                      </p>
                    </div>
                  </div>
                  <span className="text-telegram-text-primary dark:text-telegram-dark-text-primary font-medium">
                    {formatDate(authUser?.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                    <div>
                      <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        Account Status
                      </p>
                      <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                        Your current account status
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full text-sm font-medium">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="card-telegram p-6">
              <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                Security Settings
              </h3>
              
              <div className="space-y-4">
                <button className="w-full flex items-center justify-between p-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg hover:bg-telegram-bg-tertiary dark:hover:bg-telegram-dark-bg-tertiary transition-colors">
                  <div className="flex items-center gap-3">
                    <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                    <div className="text-left">
                      <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        Change Password
                      </p>
                      <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                        Update your account password
                      </p>
                    </div>
                  </div>
                  <span className="text-telegram-text-muted dark:text-telegram-dark-text-muted">→</span>
                </button>

                <button className="w-full flex items-center justify-between p-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg hover:bg-telegram-bg-tertiary dark:hover:bg-telegram-dark-bg-tertiary transition-colors">
                  <div className="flex items-center gap-3">
                    <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                    <div className="text-left">
                      <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                        Two-Factor Authentication
                      </p>
                      <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                        Add an extra layer of security
                      </p>
                    </div>
                  </div>
                  <span className="text-telegram-text-muted dark:text-telegram-dark-text-muted">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;