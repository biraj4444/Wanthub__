import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { 
  getMessages, 
  getUsersForSidebar, 
  sendMessage, 
  deleteMessage,
  createGroup,
  getUserGroups,
  getGroupMessages,
  sendGroupMessage,
  deleteGroupMessage,
  addGroupMember,
  removeGroupMember,
  getUnreadCounts,
  markMessagesAsRead,
  getGroupUnreadCounts,
  markGroupMessagesAsRead
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/groups", protectRoute, getUserGroups);
router.get("/unread-counts", protectRoute, getUnreadCounts);
router.get("/groups/unread-counts", protectRoute, getGroupUnreadCounts);
router.get("/:id", protectRoute, getMessages);
router.get("/:id/read", protectRoute, markMessagesAsRead);
router.get("/groups/:groupId/messages", protectRoute, getGroupMessages);
router.get("/groups/:groupId/read", protectRoute, markGroupMessagesAsRead);

router.post("/send/:id", protectRoute, sendMessage);
router.post("/groups/create", protectRoute, createGroup);
router.post("/group/:groupId/send", protectRoute, sendGroupMessage);

router.delete("/delete/:messageId", protectRoute, deleteMessage);
router.delete("/group/:messageId/delete", protectRoute, deleteGroupMessage);

router.post("/group/:groupId/add-members", protectRoute, addGroupMember);
router.delete("/group/:groupId/member/:userId", protectRoute, removeGroupMember);

export default router;
