import { useState } from "react";
import { Users, Calendar, Settings, X, UserMinus, Crown, UserPlus } from "lucide-react";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";

const GroupInfoModal = ({ group, isOpen, onClose }) => {
  const { removeGroupMember } = useGroupStore();
  const { authUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !group) return null;

  const isOwner = group.createdBy && group.createdBy._id === authUser._id;
  const isAdmin = group.admins && group.admins.some(admin => admin._id === authUser._id);

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    
    setIsLoading(true);
    try {
      await removeGroupMember(group._id, userId);
      toast.success("Member removed successfully");
    } catch (error) {
      toast.error(error.message || "Failed to remove member");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-base-100 rounded-xl w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-base-300">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Group Information</h2>
            <button
              onClick={onClose}
              className="btn btn-ghost btn-sm btn-circle"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Group Basic Info */}
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-base-300 flex items-center justify-center mx-auto mb-4 overflow-hidden">
              {group.avatar ? (
                <img
                  src={group.avatar}
                  alt={group.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Users size={32} className="text-base-content/50" />
              )}
            </div>
            <h3 className="text-xl font-bold mb-2">{group.name}</h3>
            {group.description && (
              <p className="text-base-content/70 text-sm">{group.description}</p>
            )}
          </div>

          {/* Group Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-base-200 rounded-lg p-3 text-center">
              <Users className="w-6 h-6 mx-auto mb-1 text-primary" />
              <div className="text-2xl font-bold">{group.members.length}</div>
              <div className="text-xs text-base-content/60">Members</div>
            </div>
            <div className="bg-base-200 rounded-lg p-3 text-center">
              <Calendar className="w-6 h-6 mx-auto mb-1 text-primary" />
              <div className="text-sm font-medium">
                {formatDate(group.createdAt)}
              </div>
              <div className="text-xs text-base-content/60">Created</div>
            </div>
          </div>

          {/* Members List */}
          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Users size={18} />
              Members ({group.members ? group.members.length : 0})
            </h4>
            <div className="space-y-2">
              {group.members && group.members.map((member) => (
                <div
                  key={member.user?._id || member._id || Math.random()}
                  className="flex items-center justify-between p-3 bg-base-200 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={member.user?.profilePic || "/avatar.png"}
                      alt={member.user?.fullName || "Unknown User"}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{member.user?.fullName || "Unknown User"}</span>
                        {member.user && group.createdBy && member.user._id === group.createdBy._id && (
                          <Crown size={16} className="text-yellow-500" title="Group Owner" />
                        )}
                        {member.role === "admin" && member.user && group.createdBy && member.user._id !== group.createdBy._id && (
                          <Settings size={14} className="text-blue-500" title="Admin" />
                        )}
                      </div>
                      <div className="text-xs text-base-content/60">
                        {member.user && member.user._id === authUser._id ? "You" : member.role || "Member"}
                      </div>
                    </div>
                  </div>

                  {/* Remove member button */}
                  {(isOwner || isAdmin) && 
                   member.user && member.user._id !== authUser._id && 
                   group.createdBy && member.user._id !== group.createdBy._id && (
                    <button
                      onClick={() => handleRemoveMember(member.user._id)}
                      disabled={isLoading}
                      className="btn btn-ghost btn-sm btn-circle text-red-500 hover:bg-red-50"
                      title="Remove member"
                    >
                      <UserMinus size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Admin Actions */}
          {(isOwner || isAdmin) && (
            <div className="border-t border-base-300 pt-4">
              <h4 className="font-medium mb-3">Admin Actions</h4>
              <div className="space-y-2">
                <button className="btn btn-outline btn-sm w-full">
                  <Settings size={16} />
                  Group Settings
                </button>
                <button className="btn btn-outline btn-sm w-full">
                  <UserPlus size={16} />
                  Add Members
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupInfoModal;