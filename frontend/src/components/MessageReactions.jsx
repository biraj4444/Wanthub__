import { useState } from "react";
import { Smile, Heart, ThumbsUp, Laugh, AlertCircle, X } from "lucide-react";

const MessageReactions = ({ messageId, onAddReaction, existingReactions = [] }) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const reactions = [
    { emoji: '❤️', icon: Heart, label: 'Love' },
    { emoji: '👍', icon: ThumbsUp, label: 'Like' },
    { emoji: '😄', icon: Laugh, label: 'Laugh' },
    { emoji: '😮', icon: AlertCircle, label: 'Wow' },
  ];

  const handleReaction = (emoji) => {
    onAddReaction(messageId, emoji);
    setShowEmojiPicker(false);
  };

  const getReactionCount = (emoji) => {
    const reaction = existingReactions.find(r => r.emoji === emoji);
    return reaction ? reaction.count : 0;
  };

  const hasUserReacted = (emoji) => {
    const reaction = existingReactions.find(r => r.emoji === emoji);
    return reaction ? reaction.hasUserReacted : false;
  };

  const totalReactions = existingReactions.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="relative">
      {/* Reactions Display */}
      {totalReactions > 0 && (
        <div className="flex items-center gap-1 mt-1 flex-wrap">
          {reactions.map(({ emoji }) => {
            const count = getReactionCount(emoji);
            if (count === 0) return null;
            
            return (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors ${
                  hasUserReacted(emoji)
                    ? 'bg-primary/20 text-primary border border-primary/30'
                    : 'bg-base-200 hover:bg-base-300'
                }`}
                title={`${count} ${count === 1 ? 'person' : 'people'} reacted with ${emoji}`}
              >
                <span>{emoji}</span>
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Reaction Button */}
      <button
        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        className="btn btn-ghost btn-xs btn-circle text-base-content/40 hover:text-base-content mt-1"
        title="Add reaction"
      >
        <Smile size={14} />
      </button>

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 mb-2 bg-base-100 rounded-lg shadow-lg border border-base-300 p-2 z-50">
          <div className="flex items-center gap-1 mb-2">
            <button
              onClick={() => setShowEmojiPicker(false)}
              className="btn btn-ghost btn-xs btn-circle ml-auto"
            >
              <X size={12} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {reactions.map(({ emoji, label }) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="w-8 h-8 hover:bg-base-200 rounded flex items-center justify-center text-lg transition-colors"
                title={label}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageReactions;