import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import GroupCreateModal from "./GroupCreateModal";
import { Users, UserPlus, Hash, Circle, Search, MoreVertical, Phone, Video } from "lucide-react";

const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading, unreadCounts } = useChatStore();
  const { 
    getUserGroups, 
    groups, 
    selectedGroup, 
    setSelectedGroup, 
    isGroupsLoading,
    createGroup,
    getUnreadCount,
    groupUnreadCounts
  } = useGroupStore();

  const { onlineUsers, authUser } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [activeTab, setActiveTab] = useState("chats");
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getUsers();
    getUserGroups();
  }, [getUsers, getUserGroups]);

  const filteredUsers = showOnlineOnly
    ? users.filter((user) => onlineUsers.includes(user._id))
    : users.filter((user) => 
        user.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const unreadTotal = Object.values(unreadCounts).reduce((sum, count) => sum + count, 0) +
                      Object.values(groupUnreadCounts).reduce((sum, count) => sum + count, 0);

  if (isUsersLoading || isGroupsLoading) {
    return (
      <div className="h-full sidebar-telegram flex flex-col bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary">
        <div className="border-b border-telegram-border dark:border-telegram-dark-border w-full p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 skeleton-telegram rounded-full"></div>
            <div className="hidden lg:block flex-1">
              <div className="w-24 h-4 skeleton-telegram rounded mb-2"></div>
              <div className="w-16 h-3 skeleton-telegram rounded"></div>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto w-full py-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-full p-3 flex items-center gap-3">
              <div className="w-12 h-12 skeleton-telegram rounded-full"></div>
              <div className="hidden lg:block flex-1">
                <div className="w-24 h-4 skeleton-telegram rounded mb-2"></div>
                <div className="w-16 h-3 skeleton-telegram rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <aside className="h-full sidebar-telegram flex flex-col transition-all duration-200 bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary w-full lg:w-80">
        {/* Sidebar Header */}
        <div className="chat-header flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* User Avatar */}
              <div className="relative">
                <img
                  src={authUser?.profilePic || "/avatar.png"}
                  alt={authUser?.fullName}
                  className="w-10 h-10 avatar-telegram"
                />
                {onlineUsers.includes(authUser?._id) && (
                  <span className="online-indicator absolute bottom-0 right-0"></span>
                )}
              </div>
              
              {/* User Info - Desktop only */}
              <div className="hidden lg:block">
                <div className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary truncate max-w-[150px]">
                  {authUser?.fullName}
                </div>
                <div className="text-xs text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                  {onlineUsers.includes(authUser?._id) ? "Online" : "Offline"}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1">
              {/* Mobile menu button */}
              <button 
                className="lg:hidden p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                title="Menu"
                style={{ touchAction: 'manipulation' }}
              >
                <MoreVertical size={20} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
              </button>
              
              {/* Desktop action buttons */}
              <div className="hidden lg:flex items-center gap-1">
                <button 
                  className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                  title="New Chat"
                  style={{ touchAction: 'manipulation' }}
                >
                  <Users size={20} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-3">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-telegram-text-muted dark:text-telegram-dark-text-muted" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 input-telegram text-sm"
                style={{ touchAction: 'manipulation' }}
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-3 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("chats")}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all touch-target ${
                activeTab === "chats" 
                  ? "bg-telegram-accent dark:bg-telegram-dark-accent text-white shadow-sm" 
                  : "text-telegram-text-secondary dark:text-telegram-dark-text-secondary hover:text-telegram-text-primary dark:hover:text-telegram-dark-text-primary"
              }`}
              style={{ touchAction: 'manipulation' }}
            >
              <span className="flex items-center justify-center gap-2">
                <Users size={16} />
                <span className="hidden sm:inline">Chats</span>
                {unreadTotal > 0 && (
                  <span className="unread-badge bg-red-500 text-white text-xs font-medium rounded-full min-w-5 h-5 flex items-center justify-center px-1.5">
                    {unreadTotal > 99 ? '99+' : unreadTotal}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("groups")}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all touch-target ${
                activeTab === "groups" 
                  ? "bg-telegram-accent dark:bg-telegram-dark-accent text-white shadow-sm" 
                  : "text-telegram-text-secondary dark:text-telegram-dark-text-secondary hover:text-telegram-text-primary dark:hover:text-telegram-dark-text-primary"
              }`}
              style={{ touchAction: 'manipulation' }}
            >
              <span className="flex items-center justify-center gap-2">
                <Hash size={16} />
                <span className="hidden sm:inline">Groups</span>
                {activeTab === "groups" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCreateGroup(true);
                    }}
                    className="ml-1 p-0.5 hover:bg-white/20 rounded touch-target"
                    title="Create group"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <UserPlus size={14} />
                  </button>
                )}
              </span>
            </button>
          </div>
          
          {/* Online filter toggle for chats */}
          {activeTab === "chats" && (
            <div className="mt-3 hidden lg:flex items-center justify-between">
              <label className="cursor-pointer flex items-center gap-2 text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary touch-target">
                <input
                  type="checkbox"
                  checked={showOnlineOnly}
                  onChange={(e) => setShowOnlineOnly(e.target.checked)}
                  className="w-4 h-4 text-telegram-accent rounded focus:ring-telegram-accent"
                  style={{ touchAction: 'manipulation' }}
                />
                <span>Online only</span>
              </label>
              <span className="text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted">
                {onlineUsers.length - 1} online
              </span>
            </div>
          )}
        </div>

        {/* Chat/Group List */}
        <div className="flex-1 overflow-y-auto w-full smooth-scroll">
          {activeTab === "chats" ? (
            <>
              {filteredUsers.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <div className="w-16 h-16 mx-auto mb-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-full flex items-center justify-center">
                    <Users size={24} className="text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                  </div>
                  <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                    {searchQuery ? "No users found" : "No chats available"}
                  </p>
                  {!searchQuery && (
                    <button
                      onClick={() => setShowOnlineOnly(false)}
                      className="mt-2 text-sm text-telegram-accent hover:underline touch-target"
                    >
                      Show all users
                    </button>
                  )}
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={user._id}
                    onClick={() => {
                      setSelectedUser(user);
                      setSelectedGroup(null);
                    }}
                    className={`w-full chat-item animate-slide-in-left touch-target ${
                      selectedUser?._id === user._id ? "chat-item-active" : ""
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    <div className="flex items-center gap-3 w-full p-3">
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <img
                          src={user.profilePic || "/avatar.png"}
                          alt={user.fullName}
                          className="w-12 h-12 avatar-telegram"
                        />
                        {onlineUsers.includes(user._id) && (
                          <span className="online-indicator absolute bottom-0 right-0"></span>
                        )}
                        {unreadCounts[user._id] > 0 && (
                          <span className="absolute -top-1 -right-1 unread-badge bg-red-500 text-white text-xs font-medium rounded-full min-w-5 h-5 flex items-center justify-center px-1.5">
                            {unreadCounts[user._id] > 9 ? '9+' : unreadCounts[user._id]}
                          </span>
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary truncate">
                            {user.fullName}
                          </div>
                          <div className="text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted">
                            {onlineUsers.includes(user._id) ? "Online" : "Offline"}
                          </div>
                        </div>
                        <div className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary truncate mt-1 hidden lg:block">
                          {unreadCounts[user._id] > 0 && (
                            <span className="flex items-center gap-1 text-telegram-accent dark:text-telegram-dark-accent font-medium">
                              <Circle size={8} fill="currentColor" />
                              {unreadCounts[user._id]} new message{unreadCounts[user._id] > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </>
          ) : (
            <>
              {groups.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <div className="w-16 h-16 mx-auto mb-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-full flex items-center justify-center">
                    <Hash size={24} className="text-telegram-text-muted dark:text-telegram-dark-text-muted" />
                  </div>
                  <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary mb-4">
                    No groups yet
                  </p>
                  <button
                    onClick={() => setShowCreateGroup(true)}
                    className="btn-telegram touch-target"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <UserPlus size={16} />
                    Create Group
                  </button>
                </div>
              ) : (
                groups.map((group) => (
                  <button
                    key={group._id}
                    onClick={() => {
                      if (group && group._id) {
                        setSelectedGroup(group);
                        setSelectedUser(null);
                      }
                    }}
                    className={`w-full chat-item animate-slide-in-left touch-target ${
                      selectedGroup?._id === group._id ? "chat-item-active" : ""
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    <div className="flex items-center gap-3 w-full p-3">
                      {/* Group Avatar */}
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-telegram-accent to-telegram-accent-hover flex items-center justify-center overflow-hidden">
                          {group.avatar ? (
                            <img
                              src={group.avatar}
                              alt={group.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Hash size={20} className="text-white" />
                          )}
                        </div>
                        {groupUnreadCounts[group._id] > 0 && (
                          <span className="absolute -top-1 -right-1 unread-badge bg-red-500 text-white text-xs font-medium rounded-full min-w-5 h-5 flex items-center justify-center px-1.5">
                            {groupUnreadCounts[group._id] > 9 ? '9+' : groupUnreadCounts[group._id]}
                          </span>
                        )}
                      </div>

                      {/* Group Info */}
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary truncate">
                            {group.name}
                          </div>
                          <div className="text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted">
                            {group.members?.length || 0} members
                          </div>
                        </div>
                        <div className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary truncate mt-1 hidden lg:block">
                          {groupUnreadCounts[group._id] > 0 && (
                            <span className="flex items-center gap-1 text-green-500 font-medium">
                              <Circle size={8} fill="currentColor" />
                              {groupUnreadCounts[group._id]} new message{groupUnreadCounts[group._id] > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </>
          )}
        </div>
      </aside>

      <GroupCreateModal 
        isOpen={showCreateGroup} 
        onClose={() => setShowCreateGroup(false)} 
      />
    </>
  );
};

export default Sidebar;