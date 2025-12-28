import { MessageCircle, Users, Shield, Zap } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const NoChatSelected = () => {
  const { authUser } = useAuthStore();

  const features = [
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: "Real-time Messaging",
      description: "Connect instantly with friends and family"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Group Chats",
      description: "Create and join groups for team collaboration"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Private",
      description: "Your conversations are encrypted and secure"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast",
      description: "Experience smooth and responsive messaging"
    }
  ];

  return (
    <div className="flex-1 flex items-center justify-center bg-telegram-bg-chat dark:bg-telegram-dark-bg-chat">
      <div className="text-center max-w-lg mx-auto p-8">
        {/* Welcome Message */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-telegram-accent to-telegram-accent-hover rounded-3xl flex items-center justify-center shadow-xl">
            <MessageCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-3">
            Welcome to Chat, {authUser?.fullName}! 👋
          </h1>
          <p className="text-lg text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Select a conversation from the sidebar to start messaging
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="card-telegram p-4 text-left hover:shadow-telegram-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-telegram-accent/10 dark:bg-telegram-dark-accent/20 rounded-lg flex items-center justify-center text-telegram-accent dark:text-telegram-dark-accent">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary">
                  {feature.title}
                </h3>
              </div>
              <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Ready to Start Chatting?
          </h2>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary mb-4">
            Choose a contact from the sidebar to begin your conversation
          </p>
          <div className="flex items-center justify-center gap-2 text-telegram-text-muted dark:text-telegram-dark-text-muted">
            <div className="animate-bounce">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="text-sm">Select a chat to get started</span>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-8 text-left">
          <h3 className="font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-3">
            Quick Tips:
          </h3>
          <ul className="space-y-2 text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            <li className="flex items-start gap-2">
              <span className="text-telegram-accent dark:text-telegram-dark-accent mt-0.5">•</span>
              Click on any contact in the sidebar to start chatting
            </li>
            <li className="flex items-start gap-2">
              <span className="text-telegram-accent dark:text-telegram-dark-accent mt-0.5">•</span>
              Switch between "Chats" and "Groups" tabs to access different conversations
            </li>
            <li className="flex items-start gap-2">
              <span className="text-telegram-accent dark:text-telegram-dark-accent mt-0.5">•</span>
              Create new groups by clicking the "+" button in the Groups tab
            </li>
            <li className="flex items-start gap-2">
              <span className="text-telegram-accent dark:text-telegram-dark-accent mt-0.5">•</span>
              Share images, files, and voice messages in your conversations
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;