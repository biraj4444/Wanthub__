import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // For direct messages
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // For group messages
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      default: null,
    },
    text: {
      type: String,
    },
    // Media files
    image: {
      type: String,
    },
    video: {
      type: String,
    },
    // Document files (including zip, pdf, etc.)
    file: {
      type: String,
    },
    fileName: {
      type: String,
    },
    fileType: {
      type: String,
    },
    fileSize: {
      type: Number,
    },
    // Message type for differentiation
    messageType: {
      type: String,
      enum: ["direct", "group"],
      default: "direct",
    },
    // Sender deletion tracking
    isDeletedBySender: {
      type: Boolean,
      default: false,
    },
    senderDeletedAt: {
      type: Date,
      default: null,
    },
    // Receiver deletion tracking (for direct messages)
    isDeletedByReceiver: {
      type: Boolean,
      default: false,
    },
    receiverDeletedAt: {
      type: Date,
      default: null,
    },
    // Group member deletion tracking
    deletedByGroupMembers: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      deletedAt: {
        type: Date,
        default: Date.now,
      }
    }],
    // Read status tracking for direct messages
    isReadByReceiver: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
    // Legacy fields for backward compatibility
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual to check if message is deleted by current user
messageSchema.virtual('isDeletedForUser').get(function() {
  return this.isDeletedBySender || this.isDeletedByReceiver || this.isDeleted;
});

// Virtual to get all attachments
messageSchema.virtual('attachments').get(function() {
  const attachments = [];
  if (this.image) attachments.push({ type: 'image', url: this.image });
  if (this.video) attachments.push({ type: 'video', url: this.video });
  if (this.file) attachments.push({ 
    type: 'file', 
    url: this.file, 
    name: this.fileName,
    fileType: this.fileType,
    size: this.fileSize 
  });
  return attachments;
});

// Indexes for efficient queries
messageSchema.index({ receiverId: 1, createdAt: -1 });
messageSchema.index({ groupId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
