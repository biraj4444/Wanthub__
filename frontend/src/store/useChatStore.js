import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  unreadCounts: {},
  isUsersLoading: false,
  isMessagesLoading: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
      // Get unread counts after getting users
      await get().getUnreadCounts();
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },
  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    if (!selectedUser) return;

    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      set({ messages: [...messages, res.data] });
    } catch (error) {
      console.error("Error in sendMessage:", error);
      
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

  deleteMessage: async (messageId) => {
    const { messages } = get();
    const authUser = useAuthStore.getState().authUser;
    try {
      const res = await axiosInstance.delete(`/messages/delete/${messageId}`);
      // Update local messages array to mark as deleted
      const updatedMessages = messages.map(msg => {
        if (msg._id === messageId) {
          const isSender = msg.senderId === authUser._id;
          if (isSender) {
            return { 
              ...msg, 
              isDeletedBySender: true, 
              senderDeletedAt: new Date(),
              ...(res.data.fullyDeleted && { 
                isDeleted: true, 
                text: "", 
                image: null, 
                video: null 
              })
            };
          } else {
            return { 
              ...msg, 
              isDeletedByReceiver: true, 
              receiverDeletedAt: new Date(),
              ...(res.data.fullyDeleted && { 
                isDeleted: true, 
                text: "", 
                image: null, 
                video: null 
              })
            };
          }
        }
        return msg;
      });
      set({ messages: updatedMessages });
      toast.success(`Message ${res.data.deletedBy === "sender" ? "deleted" : "removed"} successfully`);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  subscribeToMessages: () => {
    const { selectedUser } = get();
    const authUser = useAuthStore.getState().authUser;
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;

    socket.on("newMessage", (newMessage) => {
      const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
      if (!isMessageSentFromSelectedUser) return;

      set({
        messages: [...get().messages, newMessage],
      });
    });

    // Subscribe to message deletion
    socket.on("messageDeleted", ({ messageId, deletedBy, fullyDeleted }) => {
      const { messages } = get();
      const updatedMessages = messages.map(msg => {
        if (msg._id === messageId) {
          const isSender = msg.senderId === authUser._id;
          if (deletedBy === "sender") {
            return { 
              ...msg, 
              isDeletedBySender: true, 
              senderDeletedAt: new Date(),
              ...(fullyDeleted && { 
                isDeleted: true, 
                text: "", 
                image: null, 
                video: null 
              })
            };
          } else {
            return { 
              ...msg, 
              isDeletedByReceiver: true, 
              receiverDeletedAt: new Date(),
              ...(fullyDeleted && { 
                isDeleted: true, 
                text: "", 
                image: null, 
                video: null 
              })
            };
          }
        }
        return msg;
      });
      set({ messages: updatedMessages });
    });

    // Listen for messages read notifications
    socket.on("messagesRead", ({ receiverId }) => {
      if (receiverId === authUser._id) {
        // Refresh unread counts when our messages are read by someone
        get().getUnreadCounts();
      }
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newMessage");
    socket.off("messageDeleted");
    socket.off("messagesRead");
  },

  getUnreadCounts: async () => {
    try {
      const res = await axiosInstance.get("/messages/unread-counts");
      const unreadByUser = {};
      res.data.unreadByUser.forEach(item => {
        unreadByUser[item.userId] = item.count;
      });
      set({ unreadCounts: unreadByUser });
      return res.data;
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  markMessagesAsRead: async (userId) => {
    try {
      await axiosInstance.get(`/messages/${userId}/read`);
      // Update local unread counts
      set(state => ({
        unreadCounts: {
          ...state.unreadCounts,
          [userId]: 0
        }
      }));
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  setUnreadCounts: (unreadCounts) => set({ unreadCounts }),

  setSelectedUser: (selectedUser) => {
    set({ selectedUser });
    // Mark messages as read when selecting a user
    if (selectedUser) {
      get().markMessagesAsRead(selectedUser._id);
    }
  },
}));