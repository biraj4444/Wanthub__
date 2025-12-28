import { useEffect, useRef, useState } from "react";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";
import GroupChatHeader from "./GroupChatHeader";
import GroupMessageInput from "./GroupMessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import VideoPlayer from "./VideoPlayer";
import MessageSearch from "./MessageSearch";
import MessageReactions from "./MessageReactions";
import { formatMessageTime } from "../lib/utils";
import { Trash2, File, Search } from "lucide-react";
import toast from "react-hot-toast";
import { debugLog, safeGet, validateGroup, validateMessage } from "../utils/debug";

const GroupChatContainer = () => {
  debugLog("GroupChatContainer", "Rendering...");
  
  try {
    const {
      selectedGroup,
      groupMessages,
      isGroupMessagesLoading,
      getGroupMessages,
      sendGroupMessage,
      deleteGroupMessage,
      subscribeToGroupMessages,
      unsubscribeFromGroupMessages,
      setSocket,
      typingUsers,
      addMessageReaction,
    } = useGroupStore();
    
    const { authUser, socket } = useAuthStore();
    const messageEndRef = useRef(null);
    const [showSearch, setShowSearch] = useState(false);

    // Validate group before proceeding
    if (!selectedGroup || !selectedGroup._id) {
      debugLog("GroupChatContainer", "No valid group selected");
      return (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="loading loading-spinner loading-md mb-4"></div>
            <p className="text-base-content/60">Loading group information...</p>
          </div>
        </div>
      );
    }

    debugLog("GroupChatContainer", "State", { 
      selectedGroup: safeGet(selectedGroup, 'name'), 
      authUser: !!authUser, 
      socket: !!socket 
    });

  useEffect(() => {
    if (socket) {
      setSocket(socket);
      // Join the group room immediately when socket is available and group is selected
      if (selectedGroup && selectedGroup._id) {
        socket.emit("joinGroup", selectedGroup._id);
      }
    }
  }, [socket, selectedGroup?._id]);

  useEffect(() => {
    if (selectedGroup && selectedGroup._id && socket) {
      getGroupMessages(selectedGroup._id);
      // Subscribe to messages after a small delay to ensure socket is ready
      const timeoutId = setTimeout(() => {
        subscribeToGroupMessages();
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
        unsubscribeFromGroupMessages();
        // Leave the group room when component unmounts or group changes
        if (socket) {
          socket.emit("leaveGroup", selectedGroup._id);
        }
      };
    }
  }, [selectedGroup?._id, getGroupMessages, socket]);

  useEffect(() => {
    if (messageEndRef.current && groupMessages && groupMessages.length > 0) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [groupMessages]);

  const handleSendMessage = async (messageData) => {
    try {
      await sendGroupMessage(messageData);
    } catch (error) {
      console.error("Send message error:", error);
      toast.error(error.message || "Failed to send message");
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await deleteGroupMessage(messageId);
    } catch (error) {
      console.error("Delete message error:", error);
      toast.error(error.message || "Failed to delete message");
    }
  };

  const handleAddReaction = async (messageId, emoji) => {
    try {
      await addMessageReaction(messageId, emoji);
    } catch (error) {
      console.error("Add reaction error:", error);
      toast.error(error.message || "Failed to add reaction");
    }
  };

  if (isGroupMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto">
        <GroupChatHeader onOpenSearch={() => setShowSearch(true)} />
        <MessageSkeleton />
        <GroupMessageInput onSendMessage={handleSendMessage} />
      </div>
    );
  }

  if (!selectedGroup || !selectedGroup._id) {
    debugLog("GroupChatContainer", "No selectedGroup, returning null");
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-base-content/60">Select a group to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <GroupChatHeader onOpenSearch={() => setShowSearch(true)} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Typing indicator */}
        {selectedGroup && typingUsers && typingUsers[selectedGroup._id] && typingUsers[selectedGroup._id].length > 0 && (
          <div className="flex items-center gap-2 text-sm text-base-content/60 px-2 py-1">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-base-content/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-base-content/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-base-content/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
            <span>
              {typingUsers[selectedGroup._id].length === 1 
                ? `${typingUsers[selectedGroup._id][0] === authUser._id ? 'You are' : 'Someone is'} typing...`
                : `${typingUsers[selectedGroup._id].length} people are typing...`
              }
            </span>
          </div>
        )}

        {groupMessages && groupMessages.map((message, index) => {
          // Ensure message and senderId exist
          if (!message || !message._id) {
            console.warn("Invalid message:", message);
            return null;
          }

          const senderId = message.senderId;
          if (!senderId || !senderId._id) {
            console.warn("Message without valid senderId:", message);
            return null;
          }

          return (
          <div
            key={message._id}
            data-message-id={message._id}
            className={`chat ${senderId._id === authUser._id ? "chat-end" : "chat-start"}`}
            ref={index === groupMessages.length - 1 ? messageEndRef : null}
          >
            <div className="chat-image avatar">
              <div className="size-10 rounded-full border">
                <img
                  src={
                    senderId.profilePic || "/avatar.png"
                  }
                  alt="profile pic"
                />
              </div>
            </div>
            <div className="chat-header mb-1">
              <span className="text-sm font-medium mr-2">
                {senderId.fullName || 'Unknown User'}
              </span>
              <time className="text-xs opacity-50">
                {formatMessageTime(message.createdAt)}
              </time>
            </div>
            <div className="chat-bubble flex flex-col relative group">
              {/* Delete button */}
              <button
                onClick={() => handleDeleteMessage(message._id)}
                className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                title="Delete message"
              >
                <Trash2 size={14} />
              </button>

              {/* Image message */}
              {message.image && (
                <img
                  src={message.image}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => window.open(message.image, "_blank")}
                />
              )}
              
              {/* Video message */}
              {message.video && (
                <div className="mb-2">
                  <VideoPlayer 
                    src={message.video} 
                    className="max-w-[300px] max-h-[200px]"
                  />
                </div>
              )}

              {/* File message */}
              {message.file && (
                <div className="mb-2 flex items-center gap-2 p-2 bg-base-200 rounded-lg hover:bg-base-300 transition-colors cursor-pointer"
                     onClick={() => window.open(message.file, "_blank")}>
                  <File className="text-orange-500" size={20} />
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate max-w-[150px]">
                      {message.fileName || 'Unknown file'}
                    </span>
                    <span className="text-xs text-base-content/60">
                      {message.fileSize ? `${(message.fileSize / 1024 / 1024).toFixed(1)} MB` : 'Unknown size'}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Text message with URL links */}
              {message.text && (
                <p 
                  dangerouslySetInnerHTML={{
                    __html: message.text.replace(
                      /(https?:\/\/[^\s]+)/g,
                      '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-500 hover:underline break-all">$1</a>'
                    )
                  }}
                />
              )}
              
              {/* Message Reactions */}
              <MessageReactions 
                messageId={message._id}
                onAddReaction={handleAddReaction}
                existingReactions={message.reactions || []}
              />
            </div>
          </div>
          );
        })}

        {(!groupMessages || groupMessages.length === 0) && (
          <div className="text-center text-base-content/50 py-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}
      </div>

      <GroupMessageInput onSendMessage={handleSendMessage} />
      
      {/* Message Search Modal */}
      <MessageSearch 
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        isGroup={true}
      />
    </div>
    );
  } catch (error) {
    console.error("GroupChatContainer error:", error);
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="mb-4">
            <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-medium mb-2">Unable to load group chat</h3>
          <p className="text-sm text-base-content/60 mb-4">{error.message || "Something went wrong"}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }
};

export default GroupChatContainer;