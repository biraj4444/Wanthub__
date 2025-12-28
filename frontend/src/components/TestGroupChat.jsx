// Simple test component to isolate the issue
import { useEffect } from "react";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";

const TestGroupChat = () => {
  console.log("TestGroupChat component rendering...");
  
  const { groups, selectedGroup, getUserGroups } = useGroupStore();
  const { authUser } = useAuthStore();
  
  useEffect(() => {
    console.log("TestGroupChat useEffect called");
    getUserGroups();
  }, []);
  
  console.log("TestGroupChat state:", { 
    groupsCount: groups.length, 
    selectedGroup: selectedGroup?.name,
    authUser: authUser?.fullName 
  });

  return (
    <div className="flex-1 flex items-center justify-center bg-red-100">
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold mb-4">TEST GROUP CHAT</h1>
        <p>Groups count: {groups.length}</p>
        <p>Selected group: {selectedGroup?.name || 'None'}</p>
        <p>Auth user: {authUser?.fullName || 'None'}</p>
        <p className="mt-4 text-sm text-gray-600">
          Check browser console for detailed logs
        </p>
      </div>
    </div>
  );
};

export default TestGroupChat;