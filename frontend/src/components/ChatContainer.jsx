import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import VideoPlayer from "./VideoPlayer";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";
import { Trash2, File, Reply, Forward, Copy } from "lucide-react";
import toast from "react-hot-toast";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
    deleteMessage,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    getMessages(selectedUser._id);
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleDeleteMessage = async (messageId) => {
    try {
      await deleteMessage(messageId);
      toast.success("Message deleted");
    } catch (error) {
      toast.error("Failed to delete message");
    }
  };

  const handleCopyMessage = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Message copied");
  };

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-telegram-bg-chat dark:bg-telegram-dark-bg-chat">
        <ChatHeader />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <MessageSkeleton />
        </div>
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-telegram-bg-chat dark:bg-telegram-dark-bg-chat h-full">
      <ChatHeader />

      {/* Messages Area - Fixed container with proper overflow handling */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-3 smooth-scroll"
        style={{ 
          scrollbarWidth: 'thin',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8 min-h-[300px]">
            <div className="w-20 h-20 mx-auto mb-4 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
              <img
                src={selectedUser.profilePic || "/avatar.png"}
                alt={selectedUser.fullName}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <h3 className="text-lg font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
              {selectedUser.fullName}
            </h3>
            <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary text-sm">
              Start a conversation with {selectedUser.fullName}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message, index) => (
              <div
                key={message._id}
                className={`flex ${message.senderId === authUser._id ? "justify-end" : "justify-start"} animate-message-slide w-full`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-end gap-2 max-w-[85%] sm:max-w-[75%] lg:max-w-[70%] group min-w-0">
                  {/* Avatar for received messages - Desktop only */}
                  {message.senderId !== authUser._id && (
                    <div className="hidden lg:flex flex-shrink-0 mb-1">
                      <img
                        src={selectedUser.profilePic || "/avatar.png"}
                        alt={selectedUser.fullName}
                        className="w-8 h-8 avatar-telegram"
                      />
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="relative min-w-0 flex-1">
                    {/* Message Actions - Desktop only */}
                    <div className={`hidden lg:flex absolute ${message.senderId === authUser._id ? "right-0" : "left-0"} -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary rounded-lg p-1 shadow-lg z-10`}>
                      <button
                        onClick={() => handleCopyMessage(message.text)}
                        className="p-1.5 rounded hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                        title="Copy"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Copy size={14} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                      </button>
                      <button
                        className="p-1.5 rounded hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                        title="Reply"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Reply size={14} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                      </button>
                      <button
                        className="p-1.5 rounded hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                        title="Forward"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Forward size={14} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
                      </button>
                      {!message.isDeleted && !message.isDeletedBySender && !message.isDeletedByReceiver && (
                        <button
                          onClick={() => handleDeleteMessage(message._id)}
                          className="p-1.5 rounded hover:bg-red-500 hover:text-white transition-colors touch-target"
                          title={message.senderId === authUser._id ? "Delete your message" : "Delete this message"}
                          style={{ touchAction: 'manipulation' }}
                        >
                          <Trash2 size={14} className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary group-hover:text-red-500" />
                        </button>
                      )}
                    </div>

                    {/* Mobile Long Press Actions */}
                    <div className={`lg:hidden absolute ${message.senderId === authUser._id ? "right-0" : "left-0"} top-0 opacity-0 group-active:opacity-100 transition-opacity bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary rounded-lg p-1 shadow-lg z-10`}>
                      <button
                        className="p-2 rounded hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
                        title="Options"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <svg className="w-4 h-4 text-telegram-text-secondary dark:text-telegram-dark-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </button>
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`message-bubble ${
                        message.senderId === authUser._id 
                          ? "message-sent" 
                          : "message-received"
                      } break-words overflow-wrap-anywhere`}
                    >
                      {/* Deleted message indicator */}
                      {(message.isDeleted || message.isDeletedBySender || message.isDeletedByReceiver) ? (
                        <div className="italic text-telegram-text-muted dark:text-telegram-dark-text-muted text-sm">
                          <p>
                            {message.senderId === authUser._id 
                              ? "You deleted this message" 
                              : message.isDeletedBySender 
                                ? "Sender deleted this message"
                                : "You deleted this message"
                            }
                          </p>
                          {(message.deletedAt || message.senderDeletedAt || message.receiverDeletedAt) && (
                            <time className="text-xs opacity-70">
                              Deleted at {formatMessageTime(
                                message.deletedAt || message.senderDeletedAt || message.receiverDeletedAt
                              )}
                            </time>
                          )}
                        </div>
                      ) : (
                        <>
                          {/* Image message */}
                          {message.image && (
                            <div className="mb-2 rounded-lg overflow-hidden">
                              <img
                                src={message.image}
                                alt="Attachment"
                                className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity transform hover:scale-105"
                                onClick={() => window.open(message.image, "_blank")}
                                style={{ maxHeight: '200px' }}
                              />
                            </div>
                          )}
                          
                          {/* Video message */}
                          {message.video && (
                            <div className="mb-2 rounded-lg overflow-hidden">
                              <VideoPlayer 
                                src={message.video} 
                                className="max-w-[250px] max-h-[180px] sm:max-w-[300px] sm:max-h-[200px] rounded-lg"
                              />
                            </div>
                          )}

                          {/* File message */}
                          {message.file && (
                            <div 
                              className="mb-2 flex items-center gap-3 p-3 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg hover:bg-telegram-bg-tertiary dark:hover:bg-telegram-dark-bg-tertiary transition-colors cursor-pointer"
                              onClick={() => window.open(message.file, "_blank")}
                            >
                              <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
                                  <File className="text-white" size={20} />
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary truncate">
                                  {message.fileName || 'Unknown file'}
                                </p>
                                <p className="text-xs text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                                  {message.fileSize ? `${(message.fileSize / 1024 / 1024).toFixed(1)} MB` : 'Unknown size'}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {/* Text message with URL links */}
                          {message.text && (
                            <p 
                              className="text-telegram-text-primary dark:text-telegram-dark-text-primary break-words overflow-wrap-anywhere whitespace-normal"
                              dangerouslySetInnerHTML={{
                                __html: message.text.replace(
                                  /(https?:\/\/[^\s]+)/g,
                                  '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-500 hover:underline break-all">$1</a>'
                                )
                              }}
                            />
                          )}

                          {/* Message timestamp */}
                          <div className={`flex items-center justify-end gap-2 mt-1 text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted ${message.senderId === authUser._id ? 'flex-row-reverse' : 'flex-row'}`}>
                            <time>{formatMessageTime(message.createdAt)}</time>
                            {message.senderId === authUser._id && (
                              <span className="text-blue-500">✓✓</span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Avatar for sent messages (hidden, but maintains layout) */}
                  {message.senderId === authUser._id && (
                    <div className="hidden lg:w-8 lg:flex-shrink-0"></div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messageEndRef} />
          </div>
        )}
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatContainer;
