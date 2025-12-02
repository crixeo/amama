import { useEffect, useState } from 'react';
import { ChatbotTemplate } from './ChatbotTemplate';

export function BotpressChat() {
  const [showChatbot, setShowChatbot] = useState(false);

  useEffect(() => {
    // Keyboard shortcut: Alt + Ctrl + C
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.ctrlKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setShowChatbot((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className={`fixed bottom-4 right-4 w-96 h-[600px] z-50 shadow-2xl rounded-lg overflow-hidden bg-white transition-opacity duration-300 ${
      showChatbot ? 'opacity-100' : 'opacity-0 pointer-events-none'
    }`}>
      <ChatbotTemplate
        botId="e8a6850d-3c26-4320-9f77-47d41178dec1"
        clientId="45a68cb0-560a-43b6-b072-50498bbce623"
        isContained={true}
      />
    </div>
  );
}
