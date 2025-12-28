import { useState, useRef, useEffect } from "react";
import { useGroupStore } from "../store/useGroupStore";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { X, Users, Image as ImageIcon, Plus } from "lucide-react";
import toast from "react-hot-toast";

const GroupCreateModal = ({ isOpen, onClose }) => {
  console.log("GroupCreateModal rendering with isOpen:", isOpen);
  
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [groupAvatar, setGroupAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef(null);

  try {
    const { users } = useChatStore();
    const { createGroup } = useGroupStore();
    const { authUser } = useAuthStore();
    const { setSelectedUser } = useChatStore();
    
    console.log("GroupCreateModal stores loaded:", { usersCount: users?.length, authUser: !!authUser });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setGroupName("");
    setGroupDescription("");
    setSelectedMembers([]);
    setGroupAvatar(null);
    setAvatarPreview(null);
    setIsCreating(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Avatar size must be less than 10MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
        setGroupAvatar(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMemberToggle = (userId) => {
    setSelectedMembers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    
    if (!groupName.trim()) {
      toast.error("Group name is required");
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error("Please select at least one member");
      return;
    }

    setIsCreating(true);
    
    try {
      console.log("Creating group with data:", {
        name: groupName.trim(),
        description: groupDescription.trim(),
        memberIds: selectedMembers,
        avatar: groupAvatar ? "Avatar present" : "No avatar"
      });

      const newGroup = await createGroup({
        name: groupName.trim(),
        description: groupDescription.trim(),
        memberIds: selectedMembers,
        avatar: groupAvatar
      });

      console.log("Group created successfully:", newGroup);

      // Clear any selected user to prevent conflicts
      setSelectedUser(null);
      
      // Reset form and close modal
      resetForm();
      onClose();
      
      toast.success("Group created successfully!");
    } catch (error) {
      console.error("Error creating group:", error);
      setIsCreating(false);
      toast.error(error.message || "Failed to create group");
    }
  };

  const removeAvatar = () => {
    setGroupAvatar(null);
    setAvatarPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (!isCreating) {
      resetForm();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-base-100 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-base-300">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Users size={20} />
            Create New Group
          </h2>
          <button
            onClick={handleClose}
            disabled={isCreating}
            className="btn btn-sm btn-circle btn-ghost"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleCreateGroup} className="p-4 space-y-4">
          {/* Group Avatar */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-base-300 flex items-center justify-center overflow-hidden">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Group avatar" className="w-full h-full object-cover" />
                ) : (
                  <Users size={24} className="text-base-content/50" />
                )}
              </div>
              {avatarPreview && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  className="absolute -top-1 -right-1 btn btn-xs btn-circle btn-error"
                >
                  <X size={10} />
                </button>
              )}
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
                id="avatar-input"
              />
              <label
                htmlFor="avatar-input"
                className="btn btn-sm btn-outline flex items-center gap-2"
              >
                <ImageIcon size={14} />
                Add Avatar
              </label>
            </div>
          </div>

          {/* Group Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Group Name *</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name"
              className="input input-bordered w-full"
              maxLength={50}
            />
          </div>

          {/* Group Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="What's this group about?"
              className="textarea textarea-bordered w-full"
              rows={3}
              maxLength={200}
            />
          </div>

          {/* Select Members */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Select Members * ({selectedMembers.length} selected)
            </label>
            <div className="max-h-40 overflow-y-auto border border-base-300 rounded-lg p-2">
              {users.length === 0 ? (
                <p className="text-center text-base-content/50 py-4">No users available</p>
              ) : (
                users.map((user) => (
                  <label
                    key={user._id}
                    className="flex items-center gap-3 p-2 hover:bg-base-200 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(user._id)}
                      onChange={() => handleMemberToggle(user._id)}
                      className="checkbox checkbox-sm"
                    />
                    <img
                      src={user.profilePic || "/avatar.png"}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="flex-1">{user.fullName}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isCreating}
              className="btn btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="btn btn-primary flex-1 flex items-center gap-2"
            >
              {isCreating ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Create Group
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
    );
  } catch (error) {
    console.error("GroupCreateModal error:", error);
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-base-100 rounded-lg w-full max-w-md p-4">
          <div className="text-center">
            <p className="text-red-500">Error loading create group modal</p>
            <p className="text-sm text-base-content/60 mt-2">{error.message}</p>
            <button onClick={onClose} className="btn btn-primary mt-4">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default GroupCreateModal;