import { useEffect, useState } from "react";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";
import GroupChatContainer from "./GroupChatContainer";
import ErrorBoundary from "./ErrorBoundary";

const GroupChatWrapper = (props) => {
  const { selectedGroup, error: groupError } = useGroupStore();
  const { authUser } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Give time for data to load
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Show loading state during initialization
  if (isInitializing) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg mb-4"></div>
          <p className="text-base-content/60">Loading group chat...</p>
        </div>
      </div>
    );
  }

  // Show error state if there's a group error
  if (groupError) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="mb-4">
            <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">⚠️</span>
            </div>
          </div>
          <h3 className="text-lg font-medium mb-2">Group Chat Error</h3>
          <p className="text-sm text-base-content/60 mb-4">
            {groupError}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-sm"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // Show empty state if no group is selected
  if (!selectedGroup) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-base-content/60">Select a group to start chatting</p>
        </div>
      </div>
    );
  }

  // Show the actual group chat with error boundary
  return (
    <ErrorBoundary>
      <GroupChatContainer {...props} />
    </ErrorBoundary>
  );
};

export default GroupChatWrapper;