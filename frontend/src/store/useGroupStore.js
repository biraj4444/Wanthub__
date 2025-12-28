import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";

export const useGroupStore = create((set, get) => ({
  groups: [],
  selectedGroup: null,
  groupMessages: [],
  isGroupsLoading: false,
  isGroupMessagesLoading: false,
  socket: null,
  groupUnreadCounts: {}, // { groupId: count }
  lastReadMessages: {}, // { groupId: messageId }
  typingUsers: {}, // { groupId: [userIds] }
  error: null, // Track errors

  // Get user's groups
  getUserGroups: async () => {
    set({ isGroupsLoading: true });
    try {
      const res = await axiosInstance.get("/messages/groups");
      set({ groups: res.data });
      // Get group unread counts after getting groups
      await get().getGroupUnreadCounts();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch groups");
    } finally {
      set({ isGroupsLoading: false });
    }
  },

  // Get group unread counts
  getGroupUnreadCounts: async () => {
    try {
      const res = await axiosInstance.get("/messages/groups/unread-counts");
      const unreadCounts = {};
      res.data.forEach(group => {
        unreadCounts[group.groupId] = group.unreadCount;
      });
      set({ groupUnreadCounts: unreadCounts });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch group unread counts");
    }
  },

  // Create a new group
  createGroup: async (groupData) => {
    try {
      const res = await axiosInstance.post("/messages/groups/create", groupData);
      set({ groups: [...get().groups, res.data] });
      toast.success("Group created successfully");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create group");
      throw error;
    }
  },

  // Select a group
  setSelectedGroup: (group) => {
    set({ selectedGroup: group, groupMessages: [] });
    if (group) {
      get().getGroupMessages(group._id);
      // Mark group messages as read when selecting a group
      get().markGroupMessagesAsRead(group._id);
    }
  },

  // Get group messages
  getGroupMessages: async (groupId) => {
    if (!groupId) {
      console.error("getGroupMessages: No groupId provided");
      return;
    }

    set({ isGroupMessagesLoading: true, error: null });
    try {
      console.log("Fetching group messages for:", groupId);
      const res = await axiosInstance.get(`/messages/groups/${groupId}/messages`);
      console.log("Group messages received:", res.data);
      set({ groupMessages: res.data || [], error: null });
    } catch (error) {
      console.error("Error fetching group messages:", error);
      const errorMessage = error.response?.data?.message || "Failed to fetch group messages";
      toast.error(errorMessage);
      set({ groupMessages: [], error: errorMessage }); // Ensure messages is never null
    } finally {
      set({ isGroupMessagesLoading: false });
    }
  },

  // Send group message
  sendGroupMessage: async (messageData) => {
    const { selectedGroup, groupMessages } = get();
    if (!selectedGroup) return;

    try {
      const res = await axiosInstance.post(`/messages/group/${selectedGroup._id}/send`, messageData);
      set({ groupMessages: [...groupMessages, res.data] });
      return res.data;
    } catch (error) {
      console.error("Error in sendGroupMessage:", error);
      
      // ✅ Re-throw error with better info
      if (error.response?.status === 413) {
        throw new Error("File too large");
      } else if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      } else if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  },

  // Delete group message
  deleteGroupMessage: async (messageId) => {
    const { groupMessages } = get();
    try {
      await axiosInstance.delete(`/messages/group/${messageId}/delete`);
      const updatedMessages = groupMessages.filter(msg => msg._id !== messageId);
      set({ groupMessages: updatedMessages });
      toast.success("Message deleted successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete message");
    }
  },

  // Add members to group
  addGroupMembers: async (groupId, userIds) => {
    const { groups } = get();
    try {
      const res = await axiosInstance.post(`/messages/group/${groupId}/add-members`, { userIds });
      const updatedGroups = groups.map(group => 
        group._id === groupId ? res.data : group
      );
      set({ groups: updatedGroups });
      toast.success("Members added successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add members");
    }
  },

  // Remove member from group
  removeGroupMember: async (groupId, userId) => {
    const { groups, selectedGroup } = get();
    try {
      await axiosInstance.delete(`/messages/group/${groupId}/member/${userId}`);
      
      // Update groups list
      const updatedGroups = groups.map(group => 
        group._id === groupId 
          ? { ...group, members: group.members.filter(m => m.user._id !== userId) }
          : group
      );
      set({ groups: updatedGroups });

      // Update selected group if it's the current one
      if (selectedGroup && selectedGroup._id === groupId) {
        const updatedSelectedGroup = {
          ...selectedGroup,
          members: selectedGroup.members.filter(m => m.user._id !== userId)
        };
        set({ selectedGroup: updatedSelectedGroup });
      }

      toast.success("Member removed successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove member");
    }
  },

  // Handle real-time group message updates
  subscribeToGroupMessages: () => {
    const { selectedGroup } = get();
    if (!selectedGroup || !selectedGroup._id) {
      console.log("Cannot subscribe to group messages - no valid group selected");
      return;
    }

    console.log("Subscribing to group messages for group:", selectedGroup._id);

    // Get socket from the group store's own state
    const { socket } = get();
    if (!socket) {
      console.log("Socket not available, skipping subscription");
      return;
    }

    // Join the group room for real-time updates
    socket.emit("joinGroup", selectedGroup._id);

    // Clear any existing listeners to avoid duplicates
    socket.off("newGroupMessage");
    socket.off("groupMessageDeleted");
    socket.off("groupMembersUpdated");

    socket.on("newGroupMessage", (data) => {
      console.log("Received new group message:", data);
      if (data.groupId === selectedGroup._id) {
        set(state => ({
          groupMessages: [...(state.groupMessages || []), data.message]
        }));
        // Mark as read if user is in the group
        get().markGroupMessagesAsRead(data.groupId);
      } else {
        // Increment unread count for other groups
        set(state => ({
          groupUnreadCounts: {
            ...state.groupUnreadCounts,
            [data.groupId]: (state.groupUnreadCounts[data.groupId] || 0) + 1
          }
        }));
      }
    });

    socket.on("groupMessageDeleted", ({ messageId }) => {
      console.log("Group message deleted:", messageId);
      set(state => ({
        groupMessages: state.groupMessages.filter(msg => msg._id !== messageId)
      }));
    });

    socket.on("groupMembersUpdated", (data) => {
      console.log("Group members updated:", data);
      if (data.groupId === selectedGroup._id) {
        set(state => ({
          selectedGroup: state.selectedGroup ? { ...state.selectedGroup, members: data.members } : null
        }));
      }
    });

    socket.on("groupUserTyping", ({ userId, isTyping, groupId }) => {
      if (groupId === selectedGroup?._id) {
        set(state => {
          const currentTypingUsers = state.typingUsers[groupId] || [];
          if (isTyping) {
            return {
              typingUsers: {
                ...state.typingUsers,
                [groupId]: [...currentTypingUsers.filter(id => id !== userId), userId]
              }
            };
          } else {
            return {
              typingUsers: {
                ...state.typingUsers,
                [groupId]: currentTypingUsers.filter(id => id !== userId)
              }
            };
          }
        });
      }
    });

    socket.on("groupMessageReaction", ({ messageId, emoji, userId }) => {
      set(state => ({
        groupMessages: state.groupMessages.map(msg => {
          if (msg._id === messageId) {
            const existingReactions = msg.reactions || [];
            const reactionIndex = existingReactions.findIndex(r => r.emoji === emoji);
            
            let newReactions;
            if (reactionIndex >= 0) {
              // Update existing reaction
              newReactions = existingReactions.map((r, index) => 
                index === reactionIndex 
                  ? { ...r, count: r.count + 1, hasUserReacted: true }
                  : r
              );
            } else {
              // Add new reaction
              newReactions = [...existingReactions, { emoji, count: 1, hasUserReacted: true }];
            }
            
            return { ...msg, reactions: newReactions };
          }
          return msg;
        })
      }));
    });
  },

  unsubscribeFromGroupMessages: () => {
    // Get socket from auth store
    const { socket } = get();
    if (socket) {
      socket.off("newGroupMessage");
      socket.off("groupMessageDeleted");
      socket.off("groupMembersUpdated");
    }
  },

  // Mark group messages as read
  markGroupMessagesAsRead: async (groupId) => {
    try {
      await axiosInstance.get(`/messages/groups/${groupId}/read`);
      // Update local unread counts
      set(state => ({
        groupUnreadCounts: {
          ...state.groupUnreadCounts,
          [groupId]: 0
        }
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mark group messages as read");
    }
  },

  // Get unread count for a group
  getUnreadCount: (groupId) => {
    const { groupUnreadCounts } = get();
    return (groupUnreadCounts && groupUnreadCounts[groupId]) ? groupUnreadCounts[groupId] : 0;
  },

  // Set group unread counts (for real-time updates)
  setGroupUnreadCounts: (groupUnreadCounts) => set({ groupUnreadCounts }),

  // Handle typing indicators
  startGroupTyping: (groupId) => {
    const { socket } = get();
    if (socket) {
      socket.emit("groupTyping", { groupId, isTyping: true });
    }
  },

  stopGroupTyping: (groupId) => {
    const { socket } = get();
    if (socket) {
      socket.emit("groupTyping", { groupId, isTyping: false });
    }
  },

  // Add reaction to message
  addMessageReaction: async (messageId, emoji) => {
    try {
      const res = await axiosInstance.post(`/messages/group/${messageId}/react`, { emoji });
      
      // Update local messages with new reaction
      set(state => ({
        groupMessages: state.groupMessages.map(msg =>
          msg._id === messageId ? { ...msg, reactions: res.data.reactions } : msg
        )
      }));

      // Emit reaction to other users
      const { socket, selectedGroup } = get();
      if (socket && selectedGroup) {
        socket.emit("groupMessageReaction", {
          messageId,
          emoji,
          groupId: selectedGroup._id
        });
      }
    } catch (error) {
      console.error("Error adding reaction:", error);
      toast.error(error.response?.data?.message || "Failed to add reaction");
    }
  },

  // Set socket instance
  setSocket: (socket) => set({ socket }),
}));