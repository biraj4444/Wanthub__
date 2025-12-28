// Test component imports and store functionality
import { useGroupStore } from './store/useGroupStore';
import { useChatStore } from './store/useChatStore';
import { useAuthStore } from './store/useAuthStore';

console.log('Testing store imports...');

try {
  const groupStore = useGroupStore.getState();
  console.log('GroupStore:', Object.keys(groupStore));
} catch (error) {
  console.error('GroupStore error:', error);
}

try {
  const chatStore = useChatStore.getState();
  console.log('ChatStore:', Object.keys(chatStore));
} catch (error) {
  console.error('ChatStore error:', error);
}

try {
  const authStore = useAuthStore.getState();
  console.log('AuthStore:', Object.keys(authStore));
} catch (error) {
  console.error('AuthStore error:', error);
}