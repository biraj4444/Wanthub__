import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Smile, Mic, Image as ImageIcon, File, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const textareaRef = useRef(null);
  
  const { sendMessage } = useChatStore();
  const { selectedUser } = useChatStore();
  const { authUser } = useAuthStore();

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview && !selectedFile) return;

    try {
      setIsUploading(true);
      
      // Detect and format URLs in text
      let processedText = text.trim();
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      processedText = processedText.replace(urlRegex, (url) => {
        return url; // Backend and frontend will handle link rendering
      });
      
      let messageData = {
        text: processedText,
      };

      // Handle image
      if (imagePreview) {
        // In a real app, you'd upload the image first
        messageData.image = imagePreview;
      }

      // Handle file
      if (selectedFile) {
        messageData.file = selectedFile.data;
        messageData.fileName = selectedFile.name;
        messageData.fileType = selectedFile.type;
        messageData.fileSize = selectedFile.size;
      }

      await sendMessage(messageData);
      
      // Reset form
      setText("");
      setImagePreview(null);
      setSelectedFile(null);
      
      // Reset file inputs
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (imageInputRef.current) imageInputRef.current.value = "";
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      
    } catch (error) {
      toast.error("Failed to send message");
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size should be less than 10MB");
        return;
      }
      
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedFile({
          data: e.target.result,
          name: file.name,
          type: file.type,
          size: file.size
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleInputChange = (e) => {
    setText(e.target.value);
    
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + 'px';
    }
  };

  if (!selectedUser) return null;

  return (
    <div className="message-input-container flex-shrink-0 bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary border-t border-telegram-border dark:border-telegram-dark-border">
      {/* Preview Section */}
      {(imagePreview || selectedFile) && (
        <div className="px-4 py-2 border-b border-telegram-border dark:border-telegram-dark-border">
          <div className="flex flex-wrap gap-2 max-w-full overflow-x-auto">
            {imagePreview && (
              <div className="relative group flex-shrink-0">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-telegram-border dark:border-telegram-dark-border flex-shrink-0"
                />
                <button
                  onClick={removeImage}
                  className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity touch-target"
                  style={{ touchAction: 'manipulation' }}
                >
                  <X size={12} className="sm:w-3 sm:h-3" />
                </button>
              </div>
            )}
            {selectedFile && (
              <div className="relative group flex-shrink-0 max-w-[200px]">
                <div className="flex items-center gap-2 bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-lg p-2 border border-telegram-border dark:border-telegram-dark-border">
                  <File size={16} className="text-orange-500 flex-shrink-0" />
                  <span className="text-xs sm:text-sm text-telegram-text-primary dark:text-telegram-dark-text-primary truncate min-w-0">
                    {selectedFile.name}
                  </span>
                  <button
                    onClick={removeFile}
                    className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 touch-target"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <X size={10} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-2 p-3 sm:p-4">
        {/* Attachment Button */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 sm:p-3 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Attach file"
            style={{ touchAction: 'manipulation' }}
          >
            <Paperclip size={18} className="sm:w-5 sm:h-5 text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            className="hidden"
            accept="*/*"
          />
        </div>

        {/* Image Upload Button */}
        <div className="relative flex-shrink-0 hidden sm:block">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="p-2.5 sm:p-3 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target"
            title="Send image"
            style={{ touchAction: 'manipulation' }}
          >
            <ImageIcon size={18} className="sm:w-5 sm:h-5 text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
          </button>
          <input
            ref={imageInputRef}
            type="file"
            onChange={handleImageUpload}
            className="hidden"
            accept="image/*"
          />
        </div>

        {/* Text Input */}
        <div className="flex-1 relative min-w-0">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="w-full input-telegram resize-none min-h-[44px] max-h-32 py-3 px-4 pr-12 text-base sm:text-sm"
            rows={1}
            style={{ 
              scrollbarWidth: 'thin',
              touchAction: 'manipulation',
              fontSize: '16px' // Prevents zoom on iOS
            }}
            disabled={isUploading}
          />
          
          {/* Character count for very long messages */}
          {text.length > 500 && (
            <div className="absolute bottom-1 right-1 text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted hidden sm:block">
              {text.length}/4000
            </div>
          )}
        </div>

        {/* Emoji Button */}
        <button
          type="button"
          className="p-2.5 sm:p-3 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors touch-target hidden sm:flex"
          title="Add emoji"
          style={{ touchAction: 'manipulation' }}
        >
          <Smile size={18} className="sm:w-5 sm:h-5 text-telegram-text-secondary dark:text-telegram-dark-text-secondary" />
        </button>

        {/* Voice Record / Send Button */}
        {text.trim() || imagePreview || selectedFile ? (
          <button
            onClick={handleSendMessage}
            disabled={isUploading}
            className={`p-2.5 sm:p-3 rounded-lg transition-all touch-target flex-shrink-0 ${
              isUploading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-telegram-accent hover:bg-telegram-accent-hover text-white shadow-lg hover:shadow-xl transform hover:scale-105"
            }`}
            title="Send message"
            style={{ touchAction: 'manipulation' }}
          >
            {isUploading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send size={18} className="sm:w-5 sm:h-5" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onMouseDown={() => setIsRecording(true)}
            onMouseUp={() => setIsRecording(false)}
            onMouseLeave={() => setIsRecording(false)}
            onTouchStart={() => setIsRecording(true)}
            onTouchEnd={() => setIsRecording(false)}
            className={`p-2.5 sm:p-3 rounded-lg transition-all touch-target flex-shrink-0 ${
              isRecording
                ? "bg-red-500 text-white animate-pulse"
                : "hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary"
            }`}
            title="Record voice message"
            style={{ touchAction: 'manipulation' }}
          >
            <Mic size={18} className="sm:w-5 sm:h-5" />
          </button>
        )}
      </div>

      {/* Recording Indicator */}
      {isRecording && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-pulse z-50">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">Recording...</span>
        </div>
      )}
    </div>
  );
};

export default MessageInput;