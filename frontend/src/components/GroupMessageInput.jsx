import { useState, useRef, useEffect } from "react";
import { Image, Send, X, Video, File, Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import { useGroupStore } from "../store/useGroupStore";
import { useAuthStore } from "../store/useAuthStore";

const GroupMessageInput = ({ onSendMessage }) => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  
  const { selectedGroup, startGroupTyping, stopGroupTyping, typingUsers } = useGroupStore();
  const { authUser } = useAuthStore();
  
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const fileDocInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Enhanced image format support
    const validImageTypes = [
      "image/jpeg", "image/jpg", "image/png", "image/gif", 
      "image/webp", "image/heic", "image/svg+xml", "image/bmp", "image/tiff"
    ];
    
    if (!validImageTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, GIF, WebP, HEIC, SVG, BMP, TIFF)");
      return;
    }

    // Check file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Image size must be less than 50MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setVideoPreview(null); // Clear video preview if any
      setFilePreview(null); // Clear file preview if any
    };
    reader.readAsDataURL(file);
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Enhanced video format support
    const validVideoTypes = [
      "video/mp4", "video/webm", "video/quicktime", "video/avi", 
      "video/x-msvideo", "video/3gpp", "video/x-matroska", "video/mov"
    ];
    
    if (!validVideoTypes.includes(file.type)) {
      toast.error("Please select a valid video file (MP4, WebM, MOV, AVI, 3GP, MKV)");
      return;
    }

    // Check file size (100MB limit)
    if (file.size > 100 * 1024 * 1024) {
      toast.error("Video size must be less than 100MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setVideoPreview(reader.result);
      setImagePreview(null); // Clear image preview if any
      setFilePreview(null); // Clear file preview if any
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Enhanced file format support including zip files
    const validFileTypes = [
      "application/zip", "application/x-zip-compressed", "application/x-rar-compressed",
      "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain", "text/csv", "application/json", "application/xml"
    ];
    
    if (!validFileTypes.includes(file.type)) {
      toast.error("Please select a valid file (ZIP, PDF, DOC, XLS, PPT, TXT, CSV, JSON, XML)");
      return;
    }

    // Check file size (100MB limit)
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File size must be less than 100MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview({
        data: reader.result,
        name: file.name,
        type: file.type,
        size: file.size
      });
      setImagePreview(null); // Clear image preview if any
      setVideoPreview(null); // Clear video preview if any
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const removeVideo = () => {
    setVideoPreview(null);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const removeFile = () => {
    setFilePreview(null);
    if (fileDocInputRef.current) fileDocInputRef.current.value = "";
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes('zip') || fileType.includes('rar')) return <File className="text-orange-500" size={20} />;
    if (fileType.includes('pdf')) return <File className="text-red-500" size={20} />;
    if (fileType.includes('word') || fileType.includes('document')) return <File className="text-blue-500" size={20} />;
    if (fileType.includes('excel') || fileType.includes('sheet')) return <File className="text-green-500" size={20} />;
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return <File className="text-orange-600" size={20} />;
    return <File className="text-gray-500" size={20} />;
  };

  // Handle typing indicators
  const handleInputChange = (e) => {
    const newText = e.target.value;
    setText(newText);

    if (selectedGroup && selectedGroup._id) {
      // Start typing indicator
      startGroupTyping(selectedGroup._id);

      // Clear existing timeout
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      // Set new timeout to stop typing indicator after 1 second of inactivity
      const newTimeout = setTimeout(() => {
        stopGroupTyping(selectedGroup._id);
      }, 1000);

      setTypingTimeout(newTimeout);
    }
  };

  // Clean up typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      if (selectedGroup && selectedGroup._id) {
        stopGroupTyping(selectedGroup._id);
      }
    };
  }, [typingTimeout, selectedGroup]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!text.trim() && !imagePreview && !videoPreview && !filePreview) {
      toast.error("Please enter a message or attach a file");
      return;
    }

    // ✅ Show loading toast
    const loadingToast = toast.loading("Sending message...");
    setIsUploading(true);
    
    try {
      // Detect and format URLs in text
      let processedText = text.trim();
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      processedText = processedText.replace(urlRegex, (url) => {
        return url; // Backend and frontend will handle link rendering
      });
      
      const messageData = {
        text: processedText,
        image: imagePreview,
        video: videoPreview,
      };

      // Add file data if present
      if (filePreview) {
        messageData.file = filePreview.data;
        messageData.fileName = filePreview.name;
        messageData.fileType = filePreview.type;
        messageData.fileSize = filePreview.size;
      }

      console.log("Sending group message with data:", {
        hasText: !!messageData.text,
        hasImage: !!messageData.image,
        hasVideo: !!messageData.video,
        hasFile: !!messageData.file,
        fileName: messageData.fileName
      });

      await onSendMessage(messageData);

      // ✅ Dismiss loading and show success
      toast.dismiss(loadingToast);
      toast.success("Message sent successfully!");

      // Reset form
      setText("");
      setImagePreview(null);
      setVideoPreview(null);
      setFilePreview(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      if (videoInputRef.current) videoInputRef.current.value = "";
      if (fileDocInputRef.current) fileDocInputRef.current.value = "";
    } catch (error) {
      console.error("Failed to send group message:", error);
      
      // ✅ Better error messages
      if (error.response?.status === 413 || error.message?.includes('Too Large')) {
        toast.error("File is too large. Please try a smaller file.");
      } else if (error.response?.status === 400) {
        toast.error(error.response?.data?.error || "Invalid file format.");
      } else if (error.message?.includes('Network')) {
        toast.error("Network error. Please check your connection.");
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } finally {
      setIsUploading(false);
      toast.dismiss(loadingToast);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-4 py-3 bg-base-100 border-t border-base-300">
      {/* Preview attachments */}
      {(imagePreview || videoPreview || filePreview) && (
        <div className="mb-3 flex flex-wrap gap-2">
          {imagePreview && (
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-1 -right-1 btn btn-xs btn-circle btn-error"
              >
                <X size={10} />
              </button>
            </div>
          )}
          {videoPreview && (
            <div className="relative inline-block">
              <div className="w-20 h-20 bg-base-300 rounded-lg flex items-center justify-center">
                <Video size={24} className="text-base-content/50" />
              </div>
              <button
                type="button"
                onClick={removeVideo}
                className="absolute -top-1 -right-1 btn btn-xs btn-circle btn-error"
              >
                <X size={10} />
              </button>
            </div>
          )}
          {filePreview && (
            <div className="relative inline-block flex items-center gap-2 p-2 bg-base-200 rounded-lg max-w-[200px]">
              {getFileIcon(filePreview.type)}
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium truncate">
                  {filePreview.name}
                </span>
                <span className="text-xs text-base-content/60">
                  {formatFileSize(filePreview.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="btn btn-xs btn-circle btn-error"
              >
                <X size={10} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 bg-base-200 rounded-lg px-3 py-2">
            <input
              type="text"
              value={text}
              onChange={handleInputChange}
              placeholder="Type a message..."
              className="flex-1 bg-transparent outline-none text-sm"
              disabled={isUploading}
            />
            
            <div className="flex gap-1">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="group-image-input"
              />
              <label
                htmlFor="group-image-input"
                className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-base-content"
                title="Send image"
              >
                <Image size={18} />
              </label>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
                id="group-video-input"
              />
              <label
                htmlFor="group-video-input"
                className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-base-content"
                title="Send video"
              >
                <Video size={18} />
              </label>

              <input
                ref={fileDocInputRef}
                type="file"
                accept=".zip,.rar,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json,.xml"
                onChange={handleFileChange}
                className="hidden"
                id="group-file-input"
              />
              <label
                htmlFor="group-file-input"
                className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-base-content"
                title="Send file (ZIP, PDF, DOC, etc.)"
              >
                <Paperclip size={18} />
              </label>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-sm btn-circle"
          disabled={isUploading || (!text.trim() && !imagePreview && !videoPreview && !filePreview)}
        >
          {isUploading ? (
            <span className="loading loading-spinner loading-xs"></span>
          ) : (
            <Send size={18} />
          )}
        </button>
      </div>
    </form>
  );
};

export default GroupMessageInput;