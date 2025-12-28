import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import Group from "../models/group.model.js";
import mongoose from "mongoose";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });

    // Filter messages based on deletion status
    const filteredMessages = messages.filter(message => {
      // If I'm the sender, don't show messages I deleted as sender
      if (message.senderId.toString() === myId.toString() && message.isDeletedBySender) {
        return false;
      }
      // If I'm the receiver, don't show messages I deleted as receiver
      if (message.receiverId.toString() === myId.toString() && message.isDeletedByReceiver) {
        return false;
      }
      // Also filter out legacy deleted messages
      if (message.isDeleted && message.deletedBy.toString() === myId.toString()) {
        return false;
      }
      return true;
    });

    // Mark unread messages as read (messages sent to me)
    const unreadMessageIds = messages
      .filter(message => 
        message.senderId.toString() === userToChatId.toString() && 
        message.receiverId.toString() === myId.toString() &&
        !message.isReadByReceiver
      )
      .map(message => message._id);

    if (unreadMessageIds.length > 0) {
      await Message.updateMany(
        { _id: { $in: unreadMessageIds } },
        { 
          $set: { 
            isReadByReceiver: true, 
            readAt: new Date() 
          } 
        }
      );

      // Notify the sender that messages have been read
      const senderSocketId = getReceiverSocketId(userToChatId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messagesRead", {
          receiverId: myId,
          readAt: new Date()
        });
      }
    }

    res.status(200).json(filteredMessages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    // ✅ Set longer timeout for large file uploads
    req.setTimeout(120000); // 2 minutes

    const { text, image, video, file, fileName, fileType, fileSize } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;
    let videoUrl;
    let fileUrl;

    console.log("Message data received:", { text: !!text, image: !!image, video: !!video, file: !!file, fileName });

    // Enhanced image upload - support all image types
    if (image && typeof image === 'string') {
      try {
        // Validate image size (max 50MB)
        const base64Data = image.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid image format" });
        }
        const imageSize = Buffer.from(base64Data, 'base64').length;
        if (imageSize > 50 * 1024 * 1024) {
          return res.status(400).json({ error: "Image size must be less than 50MB" });
        }
        
        const uploadResponse = await cloudinary.uploader.upload(image, {
          resource_type: "image",
          quality: "auto:good",
          folder: "chat-images"
        });
        imageUrl = uploadResponse.secure_url;
        console.log("Image uploaded successfully:", imageUrl);
      } catch (uploadError) {
        console.log("Image upload error:", uploadError.message);
        return res.status(400).json({ error: "Failed to upload image: " + uploadError.message });
      }
    }

    // Enhanced video upload with better error handling
    if (video && typeof video === 'string') {
      try {
        // Validate video size (max 100MB)
        const base64Data = video.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid video format" });
        }
        const videoSize = Buffer.from(base64Data, 'base64').length;
        if (videoSize > 100 * 1024 * 1024) {
          return res.status(400).json({ error: "Video size must be less than 100MB" });
        }
        
        const uploadResponse = await cloudinary.uploader.upload(video, {
          resource_type: "video",
          chunk_size: 6000000,
          folder: "chat-videos",
          timeout: 60000,
          eager: [{ streaming_profile: "full_hd" }]
        });
        videoUrl = uploadResponse.secure_url;
        console.log("Video uploaded successfully:", videoUrl);
      } catch (uploadError) {
        console.log("Video upload error:", uploadError.message);
        // Try uploading as raw file if video upload fails
        try {
          console.log("Trying to upload video as raw file...");
          const uploadResponse = await cloudinary.uploader.upload(video, {
            resource_type: "raw",
            folder: "chat-videos-raw",
            timeout: 60000
          });
          videoUrl = uploadResponse.secure_url;
          console.log("Video uploaded as raw file successfully:", videoUrl);
        } catch (rawUploadError) {
          console.log("Raw video upload also failed:", rawUploadError.message);
          return res.status(400).json({ error: "Failed to upload video: " + uploadError.message });
        }
      }
    }

    // File upload support (including zip files)
    if (file && fileName && typeof file === 'string') {
      try {
        // Validate file size (max 100MB for files)
        const base64Data = file.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid file format" });
        }
        const fileSizeBytes = fileSize || Buffer.from(base64Data, 'base64').length;
        if (fileSizeBytes > 100 * 1024 * 1024) {
          return res.status(400).json({ error: "File size must be less than 100MB" });
        }

        // Determine resource type based on file type
        let resourceType = "raw";
        if (fileType) {
          if (fileType.includes("image")) {
            resourceType = "image";
          } else if (fileType.includes("video")) {
            resourceType = "video";
          } else {
            resourceType = "raw"; // For zip files and other documents
          }
        }

        const uploadResponse = await cloudinary.uploader.upload(file, {
          resource_type: resourceType,
          folder: "chat-files",
          public_id: `${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}-${Date.now()}`
        });
        fileUrl = uploadResponse.secure_url;
        console.log("File uploaded successfully:", fileUrl);
      } catch (uploadError) {
        console.log("File upload error:", uploadError.message);
        return res.status(400).json({ error: "Failed to upload file: " + uploadError.message });
      }
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      video: videoUrl,
      file: fileUrl,
      fileName,
      fileType,
      fileSize
    });

    await newMessage.save();

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
      // Also notify about unread count update
      io.to(receiverSocketId).emit("unreadCountUpdate", {
        senderId: senderId,
        increment: 1
      });
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Check if user is either the sender or receiver of the message
    const isSender = message.senderId.toString() === userId.toString();
    const isReceiver = message.receiverId.toString() === userId.toString();

    if (!isSender && !isReceiver) {
      return res.status(403).json({ error: "You can only delete messages you are involved in" });
    }

    // Update deletion fields based on who is deleting
    const now = new Date();
    let deletionEvent = {
      messageId: message._id,
      deletedBy: isSender ? "sender" : "receiver",
      deletedAt: now,
    };

    if (isSender) {
      message.isDeletedBySender = true;
      message.senderDeletedAt = now;
    } else {
      message.isDeletedByReceiver = true;
      message.receiverDeletedAt = now;
    }

    // If both sender and receiver have deleted the message, completely remove content
    if (message.isDeletedBySender && message.isDeletedByReceiver) {
      message.text = "";
      message.image = null;
      message.video = null;
      message.isDeleted = true;
      message.deletedAt = now;
      message.deletedBy = userId;
      deletionEvent.fullyDeleted = true;
    }

    await message.save();

    // Emit delete event to the other participant
    const otherParticipantId = isSender ? message.receiverId : message.senderId;
    const otherParticipantSocketId = getReceiverSocketId(otherParticipantId);
    if (otherParticipantSocketId) {
      io.to(otherParticipantSocketId).emit("messageDeleted", deletionEvent);
    }

    res.status(200).json({ 
      message: "Message deleted successfully", 
      messageId: message._id,
      deletedBy: isSender ? "sender" : "receiver",
      fullyDeleted: message.isDeleted
    });
  } catch (error) {
    console.log("Error in deleteMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Group-related controllers
export const createGroup = async (req, res) => {
  try {
    const { name, description, memberIds, avatar } = req.body;
    const creatorId = req.user._id;

    let avatarUrl;

    // Handle avatar upload
    if (avatar) {
      // Validate avatar size (max 10MB)
      const avatarSize = Buffer.from(avatar.split(',')[1], 'base64').length;
      if (avatarSize > 10 * 1024 * 1024) {
        return res.status(400).json({ error: "Avatar size must be less than 10MB" });
      }
      
      const uploadResponse = await cloudinary.uploader.upload(avatar, {
        resource_type: "image",
        quality: "auto:good",
        folder: "group-avatars"
      });
      avatarUrl = uploadResponse.secure_url;
    }

    // Ensure creator is included in members and validate member IDs
    let allMemberIds = [creatorId];
    
    if (memberIds && Array.isArray(memberIds)) {
      // Validate that all member IDs exist
      const validMembers = await User.find({ _id: { $in: memberIds } });
      const validMemberIds = validMembers.map(user => user._id.toString());
      allMemberIds = [...new Set([creatorId, ...validMemberIds])];
    }

    if (allMemberIds.length < 2) {
      return res.status(400).json({ error: "Group must have at least 2 members" });
    }

    const group = new Group({
      name,
      description,
      avatar: avatarUrl,
      createdBy: creatorId,
      members: allMemberIds.map(userId => ({
        user: userId,
        role: userId === creatorId ? "admin" : "member",
      })),
    });

    await group.save();
    await group.populate("members.user", "fullName profilePic");
    await group.populate("createdBy", "fullName profilePic");

    // Notify all members about the new group
    allMemberIds.forEach(memberId => {
      if (memberId !== creatorId.toString()) {
        const memberSocketId = getReceiverSocketId(memberId);
        if (memberSocketId) {
          io.to(memberSocketId).emit("addedToGroup", {
            group: group,
            addedBy: creatorId
          });
        }
      }
    });

    res.status(201).json(group);
  } catch (error) {
    console.log("Error in createGroup controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getUserGroups = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const groups = await Group.find({
      "members.user": userId,
    })
    .populate("members.user", "-password")
    .populate("createdBy", "-password")
    .populate("lastMessage")
    .sort({ updatedAt: -1 });

    res.status(200).json(groups);
  } catch (error) {
    console.log("Error in getUserGroups controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Validate groupId parameter
    if (!groupId || !mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ error: "Invalid group ID" });
    }

    // Ensure req.user exists and has _id
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "User authentication required" });
    }

    const userId = req.user._id;

    // Check if user is a member of the group
    const group = await Group.findOne({
      _id: groupId,
      "members.user": userId,
    }).populate("members.user", "fullName profilePic");

    if (!group) {
      return res.status(403).json({ error: "You are not a member of this group" });
    }

    // Get messages for this group
    const messages = await Message.find({
      groupId: groupId,
      messageType: "group"
    })
    .populate("senderId", "fullName profilePic")
    .sort({ createdAt: 1 });

    // Filter out messages deleted by current user with comprehensive null checking
    const filteredMessages = messages.filter(message => {
      // Skip messages with null sender (deleted users)
      if (!message || !message.senderId) {
        return false;
      }

      // Check if user deleted this message
      const deletedByUser = message.deletedByGroupMembers && Array.isArray(message.deletedByGroupMembers) && message.deletedByGroupMembers.some(
        deletion => deletion && deletion.user && deletion.user.toString && deletion.user.toString() === userId.toString()
      );
      
      // Check if sender deleted their own message with proper null checking
      const senderDeleted = message.senderId && 
        message.senderId._id && 
        message.senderId._id.toString && 
        message.senderId._id.toString() === userId.toString() && 
        message.isDeletedBySender;
      
      return !deletedByUser && !senderDeleted;
    });

    // Mark group messages as read - update user's last read message
    if (filteredMessages.length > 0) {
      const latestMessage = filteredMessages[filteredMessages.length - 1];
      
      // Validate latestMessage before using its _id
      if (latestMessage && latestMessage._id) {
        try {
          await Group.updateOne(
            { 
              _id: groupId,
              "members.user": userId 
            },
            { 
              $set: { 
                "members.$.lastReadMessage": latestMessage._id,
                "members.$.unreadCount": 0
              }
            }
          );
        } catch (updateError) {
          console.error("Error updating group read status:", updateError.message);
          // Continue with response even if update fails
        }
      }

      // Notify other group members that messages have been read with null checking
      const otherMembers = group.members
        .filter(member => {
          return member && 
                 member.user && 
                 member.user._id && 
                 member.user._id.toString && 
                 member.user._id.toString() !== userId.toString();
        })
        .map(member => member.user._id.toString());

      otherMembers.forEach(memberId => {
        if (memberId) {
          const memberSocketId = getReceiverSocketId(memberId);
          if (memberSocketId) {
            try {
              io.to(memberSocketId).emit("groupMessagesRead", {
                groupId: groupId,
                userId: userId,
                readAt: new Date()
              });
            } catch (socketError) {
              console.error("Error emitting group messages read:", socketError.message);
            }
          }
        }
      });
    }

    res.status(200).json(filteredMessages);
  } catch (error) {
    console.error("Error in getGroupMessages controller: ", error.message);
    // Send more detailed error information for debugging
    if (error.message.includes("Cannot read properties of null")) {
      console.error("Null reference error details:", {
        stack: error.stack,
        message: error.message
      });
      res.status(500).json({ 
        error: "Null reference error occurred while fetching group messages",
        details: "This error has been logged for investigation"
      });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
};

export const sendGroupMessage = async (req, res) => {
  try {
    const { text, image, video, file, fileName, fileType, fileSize } = req.body;
    const { groupId } = req.params;
    const senderId = req.user._id;

    console.log("Group message data received:", { text: !!text, image: !!image, video: !!video, file: !!file, fileName });

    // Check if user is a member of the group
    const group = await Group.findOne({
      _id: groupId,
      "members.user": senderId,
    });

    if (!group) {
      return res.status(403).json({ error: "You are not a member of this group" });
    }

    let imageUrl;
    let videoUrl;
    let fileUrl;

    // Enhanced image upload - support all image types
    if (image && typeof image === 'string') {
      try {
        // Validate image size (max 50MB)
        const base64Data = image.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid image format" });
        }
        const imageSize = Buffer.from(base64Data, 'base64').length;
        if (imageSize > 50 * 1024 * 1024) {
          return res.status(400).json({ error: "Image size must be less than 50MB" });
        }
        
        const uploadResponse = await cloudinary.uploader.upload(image, {
          resource_type: "image",
          quality: "auto:good",
          folder: "group-images"
        });
        imageUrl = uploadResponse.secure_url;
        console.log("Group image uploaded successfully:", imageUrl);
      } catch (uploadError) {
        console.log("Group image upload error:", uploadError.message);
        return res.status(400).json({ error: "Failed to upload image: " + uploadError.message });
      }
    }

    // Enhanced video upload with better error handling
    if (video && typeof video === 'string') {
      try {
        // Validate video size (max 100MB)
        const base64Data = video.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid video format" });
        }
        const videoSize = Buffer.from(base64Data, 'base64').length;
        if (videoSize > 100 * 1024 * 1024) {
          return res.status(400).json({ error: "Video size must be less than 100MB" });
        }
        
        const uploadResponse = await cloudinary.uploader.upload(video, {
          resource_type: "video",
          chunk_size: 6000000,
          folder: "group-videos",
          timeout: 60000,
          eager: [{ streaming_profile: "full_hd" }]
        });
        videoUrl = uploadResponse.secure_url;
        console.log("Group video uploaded successfully:", videoUrl);
      } catch (uploadError) {
        console.log("Group video upload error:", uploadError.message);
        // Try uploading as raw file if video upload fails
        try {
          console.log("Trying to upload group video as raw file...");
          const uploadResponse = await cloudinary.uploader.upload(video, {
            resource_type: "raw",
            folder: "group-videos-raw",
            timeout: 60000
          });
          videoUrl = uploadResponse.secure_url;
          console.log("Group video uploaded as raw file successfully:", videoUrl);
        } catch (rawUploadError) {
          console.log("Raw group video upload also failed:", rawUploadError.message);
          return res.status(400).json({ error: "Failed to upload video: " + uploadError.message });
        }
      }
    }

    // File upload support (including zip files)
    if (file && fileName && typeof file === 'string') {
      try {
        // Validate file size (max 100MB for files)
        const base64Data = file.split(',')[1];
        if (!base64Data) {
          return res.status(400).json({ error: "Invalid file format" });
        }
        const fileSizeBytes = fileSize || Buffer.from(base64Data, 'base64').length;
        if (fileSizeBytes > 100 * 1024 * 1024) {
          return res.status(400).json({ error: "File size must be less than 100MB" });
        }

        // Determine resource type based on file type
        let resourceType = "raw";
        if (fileType) {
          if (fileType.includes("image")) {
            resourceType = "image";
          } else if (fileType.includes("video")) {
            resourceType = "video";
          } else {
            resourceType = "raw"; // For zip files and other documents
          }
        }

        const uploadResponse = await cloudinary.uploader.upload(file, {
          resource_type: resourceType,
          folder: "group-files",
          public_id: `${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}-${Date.now()}`
        });
        fileUrl = uploadResponse.secure_url;
        console.log("Group file uploaded successfully:", fileUrl);
      } catch (uploadError) {
        console.log("Group file upload error:", uploadError.message);
        return res.status(400).json({ error: "Failed to upload file: " + uploadError.message });
      }
    }

    const newMessage = new Message({
      senderId,
      groupId,
      text,
      image: imageUrl,
      video: videoUrl,
      file: fileUrl,
      fileName,
      fileType,
      fileSize,
      messageType: "group",
    });

    await newMessage.save();

    // Update group's last message
    await Group.findByIdAndUpdate(groupId, {
      lastMessage: newMessage._id,
      updatedAt: new Date()
    });

    // Increment unread count for all group members except sender
    await Group.updateMany(
      {
        _id: groupId,
        "members.user": { $ne: senderId }
      },
      {
        $inc: { "members.$.unreadCount": 1 }
      }
    );

    // Populate sender info
    await newMessage.populate("senderId", "fullName profilePic");

    // Get all group members to emit message
    const groupMembers = group.members.map(member => member.user.toString());
    
    // Emit message to all group members except sender
    groupMembers.forEach(memberId => {
      if (memberId !== senderId.toString()) {
        const memberSocketId = getReceiverSocketId(memberId);
        if (memberSocketId) {
          io.to(memberSocketId).emit("newGroupMessage", {
            message: newMessage,
            groupId: groupId,
            groupName: group.name
          });
          // Also emit unread count update
          io.to(memberSocketId).emit("groupUnreadCountUpdate", {
            groupId: groupId,
            increment: 1
          });
        }
      }
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendGroupMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteGroupMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    // Validate messageId parameter
    if (!messageId || !mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({ error: "Invalid message ID" });
    }

    // Validate user authentication
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "User authentication required" });
    }

    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Check if message is a group message
    if (message.messageType !== "group") {
      return res.status(400).json({ error: "Not a group message" });
    }

    // Check if user is a member of the group
    const group = await Group.findOne({
      _id: message.groupId,
      "members.user": userId,
    });

    if (!group) {
      return res.status(403).json({ error: "You are not a member of this group" });
    }

    // Check if user is the sender or an admin with null checking
    const isSender = message.senderId && 
                     message.senderId.toString && 
                     message.senderId.toString() === userId.toString();
                     
    const isAdmin = group.members && group.members.some(
      member => member && 
                member.user && 
                member.user.toString && 
                member.user.toString() === userId.toString() && 
                member.role === "admin"
    );

    if (!isSender && !isAdmin) {
      return res.status(403).json({ error: "You can only delete your own messages or be an admin" });
    }

    const now = new Date();
    let deletionEvent = {
      messageId: message._id,
      groupId: message.groupId,
      deletedBy: isSender ? "sender" : "admin",
      deletedAt: now,
    };

    if (isSender) {
      // Sender deletes their own message
      message.isDeletedBySender = true;
      message.senderDeletedAt = now;
    } else {
      // Admin deletes any message
      message.isDeleted = true;
      message.deletedAt = now;
      message.deletedBy = userId;
    }

    // Check if all members have deleted this message (for complete removal)
    if (group.members && Array.isArray(group.members)) {
      const groupMembers = group.members
        .filter(member => member && member.user && member.user.toString)
        .map(member => member.user.toString());
      
      if (message.deletedByGroupMembers) {
        message.deletedByGroupMembers.push({ user: userId, deletedAt: now });
      } else {
        message.deletedByGroupMembers = [{ user: userId, deletedAt: now }];
      }
    } else {
      // Initialize deletedByGroupMembers if it doesn't exist
      message.deletedByGroupMembers = [{ user: userId, deletedAt: now }];
    }

    await message.save();

    // Get all group members to emit deletion event with null checking
    if (group.members && Array.isArray(group.members)) {
      const allMemberIds = group.members
        .filter(member => member && member.user && member.user.toString)
        .map(member => member.user.toString());
      
      allMemberIds.forEach(memberId => {
        if (memberId && memberId !== userId.toString()) {
          const memberSocketId = getReceiverSocketId(memberId);
          if (memberSocketId) {
            try {
              io.to(memberSocketId).emit("groupMessageDeleted", deletionEvent);
            } catch (socketError) {
              console.error("Error emitting group message deleted:", socketError.message);
            }
          }
        }
      });
    }

    res.status(200).json({ 
      message: "Group message deleted successfully", 
      messageId: message._id,
      deletedBy: isSender ? "sender" : "admin"
    });
  } catch (error) {
    console.error("Error in deleteGroupMessage controller: ", error.message);
    if (error.message.includes("Cannot read properties of null")) {
      console.error("Null reference error details:", {
        stack: error.stack,
        message: error.message
      });
      res.status(500).json({ 
        error: "Null reference error occurred while deleting group message",
        details: "This error has been logged for investigation"
      });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
};

export const addGroupMember = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userIds } = req.body;
    const currentUserId = req.user._id;

    // Check if current user is an admin of the group
    const group = await Group.findOne({
      _id: groupId,
      "members.user": currentUserId,
      "members.role": "admin"
    });

    if (!group) {
      return res.status(403).json({ error: "Only admins can add members" });
    }

    // Validate user IDs and check if they're already members
    const validUserIds = [];
    for (const userId of userIds) {
      try {
        const user = await User.findById(userId);
        if (user) {
          const isAlreadyMember = group.members.some(
            member => member.user.toString() === userId.toString()
          );
          if (!isAlreadyMember) {
            validUserIds.push(userId);
          }
        }
      } catch (err) {
        // Skip invalid user IDs
        continue;
      }
    }

    if (validUserIds.length === 0) {
      return res.status(400).json({ error: "No valid users to add" });
    }

    // Add new members
    validUserIds.forEach(userId => {
      group.members.push({
        user: userId,
        role: "member",
        joinedAt: new Date()
      });
    });

    await group.save();
    await group.populate("members.user", "fullName profilePic");

    // Notify all members about new additions
    const allMemberIds = group.members.map(member => member.user.toString());
    
    allMemberIds.forEach(memberId => {
      if (memberId !== currentUserId.toString()) {
        const memberSocketId = getReceiverSocketId(memberId);
        if (memberSocketId) {
          io.to(memberSocketId).emit("groupMembersUpdated", {
            groupId: groupId,
            groupName: group.name,
            members: group.members
          });
        }
      }
    });

    res.status(200).json(group);
  } catch (error) {
    console.log("Error in addGroupMember controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const removeGroupMember = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    const currentUserId = req.user._id;

    // Check if current user is an admin of the group
    const group = await Group.findOne({
      _id: groupId,
      "members.user": currentUserId,
      "members.role": "admin"
    });

    if (!group) {
      return res.status(403).json({ error: "Only admins can remove members" });
    }

    // Don't allow removing admins unless it's the creator removing themselves
    const memberToRemove = group.members.find(
      member => member.user.toString() === userId.toString()
    );

    if (!memberToRemove) {
      return res.status(404).json({ error: "User is not a member of this group" });
    }

    if (memberToRemove.role === "admin" && group.createdBy.toString() !== currentUserId.toString()) {
      return res.status(403).json({ error: "Cannot remove other admins" });
    }

    // Remove the member
    group.members = group.members.filter(
      member => member.user.toString() !== userId.toString()
    );

    await group.save();
    await group.populate("members.user", "fullName profilePic");

    // Notify remaining members
    const remainingMemberIds = group.members.map(member => member.user.toString());
    
    remainingMemberIds.forEach(memberId => {
      const memberSocketId = getReceiverSocketId(memberId);
      if (memberSocketId) {
        io.to(memberSocketId).emit("groupMembersUpdated", {
          groupId: groupId,
          groupName: group.name,
          members: group.members,
          removedUserId: userId
        });
      }
    });

    // Notify the removed user
    const removedUserSocketId = getReceiverSocketId(userId);
    if (removedUserSocketId) {
      io.to(removedUserSocketId).emit("removedFromGroup", {
        groupId: groupId,
        groupName: group.name
      });
    }

    res.status(200).json({ message: "Member removed successfully" });
  } catch (error) {
    console.log("Error in removeGroupMember controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Unread message tracking functions
export const getUnreadCounts = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get unread direct messages
    const unreadDirectMessages = await Message.countDocuments({
      receiverId: userId,
      isReadByReceiver: false,
      isDeletedByReceiver: false
    });

    // Get unread messages per user for sidebar
    const unreadByUser = await Message.aggregate([
      {
        $match: {
          receiverId: userId,
          isReadByReceiver: false,
          isDeletedByReceiver: false
        }
      },
      {
        $group: {
          _id: "$senderId",
          count: { $sum: 1 },
          lastMessage: { $max: "$createdAt" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "sender"
        }
      },
      {
        $unwind: "$sender"
      },
      {
        $project: {
          userId: "$sender._id",
          fullName: "$sender.fullName",
          profilePic: "$sender.profilePic",
          count: 1,
          lastMessage: 1
        }
      }
    ]);

    res.status(200).json({
      totalUnread: unreadDirectMessages,
      unreadByUser
    });
  } catch (error) {
    console.log("Error in getUnreadCounts controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const markMessagesAsRead = async (req, res) => {
  try {
    const { userId: senderId } = req.params;
    const receiverId = req.user._id;

    // Mark all unread messages from this sender as read
    const result = await Message.updateMany(
      {
        senderId: senderId,
        receiverId: receiverId,
        isReadByReceiver: false
      },
      {
        $set: {
          isReadByReceiver: true,
          readAt: new Date()
        }
      }
    );

    // Notify the sender that messages have been read
    const senderSocketId = getReceiverSocketId(senderId);
    if (senderSocketId) {
      io.to(senderSocketId).emit("messagesRead", {
        receiverId: receiverId,
        readAt: new Date()
      });
    }

    res.status(200).json({
      message: "Messages marked as read",
      messagesUpdated: result.modifiedCount
    });
  } catch (error) {
    console.log("Error in markMessagesAsRead controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Group unread message tracking functions
export const getGroupUnreadCounts = async (req, res) => {
  try {
    // Validate user authentication
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "User authentication required" });
    }

    const userId = req.user._id;
    
    // Get all groups the user is a member of
    const groups = await Group.find({ 
      "members.user": userId 
    }).populate("members.user", "fullName profilePic");

    const groupUnreadCounts = [];

    for (const group of groups) {
      // Find the user's member data with null checking
      const userMember = group.members && group.members.find(member => 
        member && 
        member.user && 
        member.user._id && 
        member.user._id.toString && 
        member.user._id.toString() === userId.toString()
      );

      if (userMember) {
        // Count unread messages since last read
        let unreadCount = 0;
        if (userMember.lastReadMessage) {
          try {
            unreadCount = await Message.countDocuments({
              groupId: group._id,
              messageType: "group",
              createdAt: { $gt: userMember.lastReadMessage.createdAt },
              senderId: { $ne: userId } // Don't count own messages
            });
          } catch (countError) {
            console.error("Error counting unread messages:", countError.message);
            unreadCount = 0; // Default to 0 if count fails
          }
        } else {
          // If no last read message, count all messages except user's own
          try {
            unreadCount = await Message.countDocuments({
              groupId: group._id,
              messageType: "group",
              senderId: { $ne: userId }
            });
          } catch (countError) {
            console.error("Error counting all unread messages:", countError.message);
            unreadCount = 0; // Default to 0 if count fails
          }
        }

        // Get the last message in the group with error handling
        let lastMessage = null;
        if (group.lastMessage) {
          try {
            lastMessage = await Message.findById(group.lastMessage)
              .populate("senderId", "fullName");
          } catch (messageError) {
            console.error("Error fetching last message:", messageError.message);
            // Continue without last message
          }
        }

        groupUnreadCounts.push({
          groupId: group._id,
          groupName: group.name || "Unknown Group",
          avatar: group.avatar,
          members: group.members ? group.members.length : 0,
          unreadCount: unreadCount,
          lastMessage: lastMessage,
          lastReadMessage: userMember.lastReadMessage
        });
      }
    }

    res.status(200).json(groupUnreadCounts);
  } catch (error) {
    console.error("Error in getGroupUnreadCounts controller: ", error.message);
    if (error.message.includes("Cannot read properties of null")) {
      console.error("Null reference error details:", {
        stack: error.stack,
        message: error.message
      });
      res.status(500).json({ 
        error: "Null reference error occurred while fetching group unread counts",
        details: "This error has been logged for investigation"
      });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
};

export const markGroupMessagesAsRead = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Validate groupId parameter
    if (!groupId || !mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ error: "Invalid group ID" });
    }

    // Validate user authentication
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "User authentication required" });
    }

    const userId = req.user._id;

    // Find the group
    const group = await Group.findOne({ 
      _id: groupId,
      "members.user": userId 
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found or user not a member" });
    }

    // Get the latest message in the group
    let latestMessage = null;
    try {
      latestMessage = await Message.findOne({ 
        groupId: groupId,
        messageType: "group"
      }).sort({ createdAt: -1 });
    } catch (messageError) {
      console.error("Error fetching latest message:", messageError.message);
      // Continue without latest message
    }

    // Update the user's last read message in the group
    try {
      await Group.updateOne(
        { 
          _id: groupId,
          "members.user": userId 
        },
        { 
          $set: { 
            "members.$.lastReadMessage": latestMessage && latestMessage._id ? latestMessage._id : null,
            "members.$.unreadCount": 0
          }
        }
      );
    } catch (updateError) {
      console.error("Error updating group read status:", updateError.message);
      // Continue with response even if update fails
    }

    // Get the updated group member data with error handling
    let updatedMember = null;
    try {
      const updatedGroup = await Group.findById(groupId).populate("members.user");
      updatedMember = updatedGroup && updatedGroup.members && updatedGroup.members.find(member => 
        member && 
        member.user && 
        member.user._id && 
        member.user._id.toString && 
        member.user._id.toString() === userId.toString()
      );
    } catch (fetchError) {
      console.error("Error fetching updated group:", fetchError.message);
      // Continue with default values
    }

    // Notify other group members that messages have been read with null checking
    if (group.members && Array.isArray(group.members)) {
      const otherMembers = group.members
        .filter(member => {
          return member && 
                 member.user && 
                 member.user.toString && 
                 member.user.toString() !== userId.toString();
        })
        .map(member => member.user.toString());

      otherMembers.forEach(memberId => {
        if (memberId) {
          const memberSocketId = getReceiverSocketId(memberId);
          if (memberSocketId) {
            try {
              io.to(memberSocketId).emit("groupMessagesRead", {
                groupId: groupId,
                userId: userId,
                readAt: new Date()
              });
            } catch (socketError) {
              console.error("Error emitting group messages read:", socketError.message);
            }
          }
        }
      });
    }

    res.status(200).json({
      message: "Group messages marked as read",
      lastReadMessage: updatedMember ? updatedMember.lastReadMessage : null,
      unreadCount: 0
    });
  } catch (error) {
    console.error("Error in markGroupMessagesAsRead controller: ", error.message);
    if (error.message.includes("Cannot read properties of null")) {
      console.error("Null reference error details:", {
        stack: error.stack,
        message: error.message
      });
      res.status(500).json({ 
        error: "Null reference error occurred while marking group messages as read",
        details: "This error has been logged for investigation"
      });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
};
