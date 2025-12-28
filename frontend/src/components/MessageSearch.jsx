import { useState, useEffect } from "react";
import { Search, X, Clock, ArrowRight } from "lucide-react";
import { useGroupStore } from "../store/useGroupStore";
import { useChatStore } from "../store/useChatStore";

const MessageSearch = ({ isOpen, onClose, isGroup = false }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const { selectedGroup, groupMessages } = useGroupStore();
  const { selectedUser, messages } = useChatStore();

  const messagesToSearch = isGroup ? (groupMessages || []) : (messages || []);

  useEffect(() => {
    if (searchQuery && searchQuery.trim()) {
      performSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, messagesToSearch]);

  const performSearch = () => {
    setIsSearching(true);
    
    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();
      const results = messagesToSearch.filter(message => 
        message.text && message.text.toLowerCase().includes(query)
      ).map(message => ({
        ...message,
        highlightedText: highlightSearchTerm(message.text, query)
      }));
      
      setSearchResults(results);
      setIsSearching(false);
    }, 300);
  };

  const highlightSearchTerm = (text, term) => {
    if (!text || !term) return text;
    const regex = new RegExp(`(${term})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-300 px-1 rounded">$1</mark>');
  };

  const scrollToMessage = (messageId) => {
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (messageElement) {
      messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      messageElement.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
      setTimeout(() => {
        messageElement.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
      }, 2000);
    }
    onClose();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-base-100 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-base-300">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Search Messages</h2>
            <button
              onClick={onClose}
              className="btn btn-ghost btn-sm btn-circle"
            >
              <X size={18} />
            </button>
          </div>
          
          {/* Search Input */}
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-base-content/40" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in messages..."
              className="w-full pl-10 pr-4 py-2 bg-base-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
            />
            {isSearching && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </div>

        {/* Search Results */}
        <div className="flex-1 overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="p-4 space-y-3">
              <p className="text-sm text-base-content/60">
                Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
              </p>
              {searchResults.map((message) => (
                <div
                  key={message._id}
                  className="bg-base-200 rounded-lg p-3 hover:bg-base-300 transition-colors cursor-pointer"
                  onClick={() => scrollToMessage(message._id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <img
                        src={message.senderId?.profilePic || "/avatar.png"}
                        alt={message.senderId?.fullName}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">
                            {message.senderId?.fullName || 'Unknown'}
                          </span>
                          <span className="text-xs text-base-content/40 flex items-center gap-1">
                            <Clock size={10} />
                            {formatDate(message.createdAt)}
                          </span>
                        </div>
                        <p 
                          className="text-sm text-base-content/80 line-clamp-2"
                          dangerouslySetInnerHTML={{ __html: message.highlightedText }}
                        />
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-base-content/40 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          ) : searchQuery.trim() ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search size={48} className="text-base-content/20 mb-4" />
              <h3 className="font-medium mb-2">No results found</h3>
              <p className="text-sm text-base-content/60 max-w-md">
                Try searching with different keywords or check your spelling
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search size={48} className="text-base-content/20 mb-4" />
              <h3 className="font-medium mb-2">Search messages</h3>
              <p className="text-sm text-base-content/60 max-w-md">
                Type keywords to search through {isGroup ? 'group' : 'chat'} messages
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageSearch;