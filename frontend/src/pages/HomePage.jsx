import { useChatStore } from "../store/useChatStore";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";
import GroupChatContainer from "../components/GroupChatContainer";
import GroupChatWrapper from "../components/GroupChatWrapper";
import ErrorBoundary from "../components/ErrorBoundary";

const HomePage = () => {
  console.log("HomePage rendering...");

  try {
    const { selectedUser } = useChatStore();
    const { selectedGroup } = useGroupStore();
    const { authUser } = useAuthStore();

    console.log("HomePage state:", { selectedUser: selectedUser?.fullName, selectedGroup: selectedGroup?.name, authUser: authUser?.fullName });
    
    // If authUser is not available, show loading
    if (!authUser) {
      return (
        <div className="h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-telegram-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">Loading user data...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary overflow-hidden">
        {/* Mobile Layout */}
        <div className="lg:hidden h-full flex flex-col">
          {/* Mobile Header */}
          {!selectedUser && !selectedGroup && (
            <div className="bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary border-b border-telegram-border dark:border-telegram-dark-border px-4 py-3 flex-shrink-0">
              <h1 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary">
                Chat
              </h1>
            </div>
          )}

          {/* Mobile Content */}
          <div className="flex-1 flex overflow-hidden">
            {selectedUser || selectedGroup ? (
              // Show chat when selected
              <div className="w-full flex flex-col">
                <ErrorBoundary>
                  {selectedGroup ? (
                    <GroupChatWrapper />
                  ) : (
                    <ChatContainer />
                  )}
                </ErrorBoundary>
              </div>
            ) : (
              // Show sidebar when no chat selected
              <div className="w-full">
                <Sidebar />
                <NoChatSelected />
              </div>
            )}
          </div>

          {/* Mobile Back Button Overlay */}
          {(selectedUser || selectedGroup) && (
            <button
              onClick={() => {
                if (selectedUser) {
                  useChatStore.getState().setSelectedUser(null);
                }
                if (selectedGroup) {
                  useGroupStore.getState().setSelectedGroup(null);
                }
              }}
              className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-telegram-accent text-white rounded-full flex items-center justify-center shadow-lg touch-target"
              style={{ touchAction: 'manipulation' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:flex h-full">
          <div className="flex h-full w-full max-w-screen-2xl mx-auto">
            {/* Desktop Sidebar - Fixed Width */}
            <div className="w-80 flex-shrink-0">
              <Sidebar />
            </div>
            
            {/* Desktop Chat Area - Flexible Width */}
            <div className="flex-1 flex bg-telegram-bg-chat dark:bg-telegram-dark-bg-chat min-w-0">
              {selectedGroup ? (
                <GroupChatWrapper />
              ) : selectedUser ? (
                <ErrorBoundary>
                  <ChatContainer />
                </ErrorBoundary>
              ) : (
                <NoChatSelected />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("HomePage error:", error);
    return (
      <div className="h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Error Loading App
          </h2>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary mb-4">
            {error.message || "Something went wrong while loading the application."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn-telegram"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
};

export default HomePage;