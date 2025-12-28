import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";
import { useAuthStore } from "../store/useAuthStore";
import { 
  Send, 
  Bell, 
  Shield, 
  Palette, 
  Volume2, 
  Globe, 
  Smartphone, 
  Monitor,
  Moon,
  Sun,
  Check,
  Settings as SettingsIcon
} from "lucide-react";
import { useState } from "react";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  { id: 2, content: "I'm doing great! Just working on some new features.", isSent: true },
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();
  const { authUser } = useAuthStore();
  const [activeSection, setActiveSection] = useState("appearance");

  const telegramThemes = [
    { name: "telegram", label: "Telegram Light", icon: Sun },
    { name: "telegram-dark", label: "Telegram Dark", icon: Moon },
  ];

  const settingsSections = [
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy & Security", icon: Shield },
    { id: "sound", label: "Sound", icon: Volume2 },
    { id: "language", label: "Language", icon: Globe },
    { id: "devices", label: "Devices", icon: Smartphone },
  ];

  return (
    <div className="min-h-screen bg-telegram-bg-primary dark:bg-telegram-dark-bg-primary pt-20 safe-area-top">
      <div className="max-w-7xl mx-auto p-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-2">
            Settings
          </h1>
          <p className="text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
            Manage your app preferences and account settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card-telegram p-2">
              <nav className="space-y-1">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        activeSection === section.id
                          ? "bg-telegram-accent text-white"
                          : "hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary text-telegram-text-primary dark:text-telegram-dark-text-primary"
                      }`}
                    >
                      <Icon size={18} />
                      <span className="font-medium">{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Appearance Section */}
            {activeSection === "appearance" && (
              <div className="space-y-6">
                {/* Theme Selection */}
                <div className="card-telegram p-6">
                  <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                    Theme
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {telegramThemes.map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.name}
                          onClick={() => setTheme(t.name)}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            theme === t.name
                              ? "border-telegram-accent bg-telegram-accent/10 dark:bg-telegram-dark-accent/20"
                              : "border-telegram-border dark:border-telegram-dark-border hover:border-telegram-text-muted dark:hover:border-telegram-dark-text-muted"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Icon size={24} className={
                                theme === t.name 
                                  ? "text-telegram-accent dark:text-telegram-dark-accent" 
                                  : "text-telegram-text-secondary dark:text-telegram-dark-text-secondary"
                              } />
                              {theme === t.name && (
                                <Check size={16} className="absolute -bottom-1 -right-1 text-telegram-accent dark:text-telegram-dark-accent" />
                              )}
                            </div>
                            <div className="text-left">
                              <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                                {t.label}
                              </p>
                              <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                                {t.name === "telegram" ? "Light and clean interface" : "Easy on the eyes"}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Chat Preview */}
                <div className="card-telegram p-6">
                  <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                    Chat Preview
                  </h3>
                  
                  <div className="max-w-2xl mx-auto">
                    <div className="card-telegram overflow-hidden" data-theme={theme}>
                      {/* Chat Header */}
                      <div className="chat-header">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-telegram-accent flex items-center justify-center text-white font-medium">
                            J
                          </div>
                          <div>
                            <h3 className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">John Doe</h3>
                            <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">Online</p>
                          </div>
                        </div>
                      </div>

                      {/* Chat Messages */}
                      <div className="p-4 space-y-3 min-h-[200px] max-h-[300px] overflow-y-auto bg-telegram-bg-chat dark:bg-telegram-dark-bg-chat">
                        {PREVIEW_MESSAGES.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.isSent ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[80%] message-bubble ${
                                message.isSent ? "message-sent" : "message-received"
                              }`}
                            >
                              <p className="text-telegram-text-primary dark:text-telegram-dark-text-primary text-sm">
                                {message.content}
                              </p>
                              <p className="text-xs text-telegram-text-muted dark:text-telegram-dark-text-muted mt-1.5">
                                12:00 PM
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Chat Input */}
                      <div className="message-input-container">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            className="input-telegram flex-1"
                            placeholder="Type a message..."
                            value="This is a preview"
                            readOnly
                          />
                          <button className="btn-telegram">
                            <Send size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Section */}
            {activeSection === "notifications" && (
              <div className="card-telegram p-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                  Notification Settings
                </h3>
                
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Message Notifications
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Get notified when you receive new messages
                        </p>
                      </div>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-telegram-accent rounded" defaultChecked />
                  </label>

                  <label className="flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Group Notifications
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Notifications for group messages and mentions
                        </p>
                      </div>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-telegram-accent rounded" defaultChecked />
                  </label>

                  <label className="flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Sound Effects
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Play sound for notifications
                        </p>
                      </div>
                    </div>
                    <input type="checkbox" className="w-5 h-5 text-telegram-accent rounded" />
                  </label>
                </div>
              </div>
            )}

            {/* Privacy Section */}
            {activeSection === "privacy" && (
              <div className="card-telegram p-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                  Privacy & Security
                </h3>
                
                <div className="space-y-4">
                  <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                    <div className="flex items-center gap-3">
                      <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div className="text-left">
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Two-Factor Authentication
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                    </div>
                    <span className="text-telegram-accent dark:text-telegram-dark-accent font-medium">Enable</span>
                  </button>

                  <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                    <div className="flex items-center gap-3">
                      <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div className="text-left">
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Blocked Users
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Manage users you've blocked
                        </p>
                      </div>
                    </div>
                    <span className="text-telegram-text-muted dark:text-telegram-dark-text-muted">Manage</span>
                  </button>

                  <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-telegram-bg-secondary dark:hover:bg-telegram-dark-bg-secondary transition-colors">
                    <div className="flex items-center gap-3">
                      <Shield size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div className="text-left">
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Privacy Settings
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Control who can see your information
                        </p>
                      </div>
                    </div>
                    <span className="text-telegram-text-muted dark:text-telegram-dark-text-muted">Configure</span>
                  </button>
                </div>
              </div>
            )}

            {/* Sound Section */}
            {activeSection === "sound" && (
              <div className="card-telegram p-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                  Sound Settings
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary">
                    <div className="flex items-center gap-3">
                      <Volume2 size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Message Sound
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Sound played when receiving messages
                        </p>
                      </div>
                    </div>
                    <select className="input-telegram">
                      <option>Default</option>
                      <option>Classic</option>
                      <option>Modern</option>
                      <option>None</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary">
                    <div className="flex items-center gap-3">
                      <Volume2 size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Volume Level
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Adjust notification volume
                        </p>
                      </div>
                    </div>
                    <input type="range" min="0" max="100" defaultValue="50" className="w-32" />
                  </div>
                </div>
              </div>
            )}

            {/* Language Section */}
            {activeSection === "language" && (
              <div className="card-telegram p-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                  Language & Region
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary">
                    <div className="flex items-center gap-3">
                      <Globe size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Language
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Choose your preferred language
                        </p>
                      </div>
                    </div>
                    <select className="input-telegram">
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>German</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Devices Section */}
            {activeSection === "devices" && (
              <div className="card-telegram p-6">
                <h3 className="text-lg font-semibold text-telegram-text-primary dark:text-telegram-dark-text-primary mb-6">
                  Active Devices
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-telegram-bg-secondary dark:bg-telegram-dark-bg-secondary">
                    <div className="flex items-center gap-3">
                      <Monitor size={20} className="text-telegram-accent dark:text-telegram-dark-accent" />
                      <div>
                        <p className="font-medium text-telegram-text-primary dark:text-telegram-dark-text-primary">
                          Desktop App
                        </p>
                        <p className="text-sm text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                          Chrome on Windows • Active now
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full text-xs font-medium">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      Current
                    </span>
                  </div>

                  <button className="w-full p-4 rounded-lg border-2 border-dashed border-telegram-border dark:border-telegram-dark-border hover:border-telegram-accent dark:hover:border-telegram-dark-accent transition-colors">
                    <div className="flex items-center justify-center gap-2 text-telegram-text-secondary dark:text-telegram-dark-text-secondary">
                      <Smartphone size={20} />
                      <span>Add another device</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;