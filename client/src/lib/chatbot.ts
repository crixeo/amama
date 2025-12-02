/**
 * Chatbot utility library for handling message formatting and communication
 * Implements the "Weird Manus Install" method via iframe postMessage
 */

// Define types for message variables
interface MessageVariables {
  [key: string]: string;
}

/**
 * Replaces variables in a message template with actual values
 */
export function replaceMessageVariables(template: string, variables: MessageVariables): string {
  let result = template;
  
  // Replace standard variables like {{SENDER_NAME}}
  Object.entries(variables).forEach(([key, value]) => {
    // Handle both {{KEY}} and {{key}} formats
    const upperKey = key.toUpperCase();
    const regex = new RegExp(`{{${upperKey}}}`, 'g');
    result = result.replace(regex, value);
    
    // Also try exact match for case-sensitive keys if needed
    const exactRegex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(exactRegex, value);
  });
  
  return result;
}

/**
 * Sends a message to the Botpress chatbot via iframe postMessage
 */
export async function sendMessageToChatbot(
  message: string, 
  npcName?: string, 
  npcRole?: string
): Promise<string> {
  console.log('Sending message to chatbot via iframe:', { message, npcName, npcRole });
  
  // 1. Find the Botpress Iframe
  // Note: This grabs the first iframe, assuming it's the Botpress one
  const botpressIframe = document.querySelector('iframe') as HTMLIFrameElement;
  
  if (botpressIframe && botpressIframe.contentWindow) {
    // Method 1: PostMessage API (Fire and forget)
    botpressIframe.contentWindow.postMessage({
      type: 'sendMessage',
      message: message
    }, '*');
    
    // Method 2: Direct Botpress API (Try to access internal API if available)
    setTimeout(() => {
      try {
        const iframeWindow = botpressIframe.contentWindow as any;
        if (iframeWindow.botpress && iframeWindow.botpress.sendMessage) {
          iframeWindow.botpress.sendMessage(message);
        } else if (iframeWindow.botpressWebChat && iframeWindow.botpressWebChat.sendMessage) {
          iframeWindow.botpressWebChat.sendMessage(message);
        }
      } catch (e) {
        // Ignore cross-origin errors if any
      }
    }, 500);
    
    return "Message sent to secure channel.";
  } else {
    console.error('Botpress chatbot iframe not found');
    return "Error: Secure channel not available (Iframe not found).";
  }
}
