import { useState } from "react";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";
import { Users, Settings, MoreVertical, Info, Search } from "lucide-react";
import GroupInfoModal from "./GroupInfoModal";

const GroupChatHeader = ({ onOpenSearch }) => {
  const { selectedGroup } = useGroupStore();
  const { onlineUsers } = useAuthStore();
  const [showMembers, setShowMembers] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);

  // Add null check at the beginning
  if (!selectedGroup || !selectedGroup._id) {
    console.log("GroupChatHeader: No valid selectedGroup, returning null");
    return (
      <div className="bg-base-100 px-4 py-3 border-b border-base-300">
        <div className="flex items-center justify-center">
          <div className="loading loading-spinner loading-sm"></div>
          <span className="ml-2 text-sm text-base-content/60">Loading group...</span>
        </div>
      </div>
    );
  }

  // Add safety checks for members array
  const memberCount = selectedGroup.members ? selectedGroup.members.length : 0;
  const onlineMemberCount = selectedGroup.members ? 
    selectedGroup.members.filter(
      member => member.user && onlineUsers.includes(member.user._id)
    ).length : 0;

  return (
    <div className="bg-base-100 px-4 py-3 border-b border-base-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Group Avatar */}
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-base-300 flex items-center justify-center overflow-hidden">
              {selectedGroup.avatar ? (
                <img 
                  src={selectedGroup.avatar} 
                  alt={selectedGroup.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Users size={24} className="text-base-content/50" />
              )}
            </div>
          </div>

          {/* Group Info */}
          <div>
            <h2 className="font-semibold">{selectedGroup.name}</h2>
            <p className="text-sm text-base-content/70">
              {onlineMemberCount} online, {memberCount} members
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMembers(!showMembers)}
            className="btn btn-ghost btn-sm btn-circle"
            title={`${showMembers ? 'Hide' : 'Show'} members`}
          >
            <Users size={18} />
          </button>
          
          <button 
            onClick={() => setShowGroupInfo(true)}
            className="btn btn-ghost btn-sm btn-circle" 
            title="Group information"
          >
            <Info size={18} />
          </button>
          
          <button 
            onClick={onOpenSearch}
            className="btn btn-ghost btn-sm btn-circle" 
            title="Search messages"
          >
            <Search size={18} />
          </button>
          
          <button className="btn btn-ghost btn-sm btn-circle" title="Group settings">
            <Settings size={18} />
          </button>
          
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-sm btn-circle">
              <MoreVertical size={18} />
            </div>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52">
              <li><a onClick={() => setShowGroupInfo(true)}>Group Info</a></li>
              <li><a onClick={onOpenSearch}>Search Messages</a></li>
              <li><a>Mute Notifications</a></li>
              <li><a>Export Chat</a></li>
              <li><a className="text-error">Leave Group</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Members List */}
      {showMembers && selectedGroup.members && (
        <div className="mt-4 p-3 bg-base-200 rounded-lg">
          <h3 className="text-sm font-semibold mb-2">Group Members</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {selectedGroup.members.map((member) => (
              <div key={member.user?._id || member._id || Math.random()} className="flex items-center gap-2">
                <div className="relative">
                  <img
                    src={member.user?.profilePic || "/avatar.png"}
                    alt={member.user?.fullName || "Unknown User"}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  {member.user && onlineUsers.includes(member.user._id) && (
                    <span className="absolute bottom-0 right-0 size-2 bg-green-500 rounded-full ring-1 ring-zinc-900" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{member.user?.fullName || "Unknown User"}</p>
                  <p className="text-xs text-base-content/50">
                    {member.role === "admin" ? "Admin" : "Member"}
                    {member.user && onlineUsers.includes(member.user._id) ? " • Online" : " • Offline"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group Info Modal */}
      <GroupInfoModal 
        group={selectedGroup}
        isOpen={showGroupInfo}
        onClose={() => setShowGroupInfo(false)}
      />
    </div>
  );
};

export default GroupChatHeader;