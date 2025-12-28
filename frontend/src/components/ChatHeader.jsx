import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { MoreVertical, Phone, Video, Search, Info, ArrowLeft } from "lucide-react";

const ChatHeader = () => {
  const { selectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  if (!selectedUser) return null;

  const isOnline = onlineUsers.includes(selectedUser._id);

  return (
    <div className="chat-header flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Mobile Back Button */}
          <button 
            className="lg:hidden p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            onClick={() => {
              useChatStore.getState().setSelectedUser(null);
            }}
            title="Back"
            style={{ touchAction: 'manipulation' }}
          >
            <ArrowLeft size={20} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
          </button>

          {/* User Avatar */}
          <div className="relative">
            <img
              src={selectedUser.profilePic || "/avatar.png"}
              alt={selectedUser.fullName}
              className="w-10 h-10 avatar-telegram"
            />
            {isOnline && (
              <span className="online-indicator absolute bottom-0 right-0"></span>
            )}
          </div>

          {/* User Info */}
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary truncate">
              {selectedUser.fullName}
            </h2>
            <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary truncate">
              {isOnline ? (
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-telegram-online rounded-full"></span>
                  Online
                </span>
              ) : (
                "Offline"
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          {/* Voice Call */}
          <button
            className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Voice call"
            style={{ touchAction: 'manipulation' }}
          >
            <Phone size={20} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          
          {/* Video Call */}
          <button
            className="p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Video call"
            style={{ touchAction: 'manipulation' }}
          >
            <Video size={20} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          
          {/* Search - Desktop only */}
          <button
            className="hidden sm:flex p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Search messages"
            style={{ touchAction: 'manipulation' }}
          >
            <Search size={20} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          
          {/* Info - Desktop only */}
          <button
            className="hidden sm:flex p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Contact info"
            style={{ touchAction: 'manipulation' }}
          >
            <Info size={20} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          
          {/* Mobile menu button */}
          <button 
            className="sm:hidden p-2 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="More options"
            style={{ touchAction: 'manipulation' }}
          >
            <MoreVertical size={20} className="text-telegram-text-primary dark:text-telegram-dark-text-primary" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;