interface ChatbotTemplateProps {
  botId: string;
  clientId: string;
  isContained?: boolean; // true = embedded in div, false = fullscreen
}

export function ChatbotTemplate({ botId, clientId, isContained = true }: ChatbotTemplateProps) {
  const iframeSrcDoc = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            height: 100vh;
            width: 100vw;
          }
          #bp-web-widget {
            height: 100% !important;
            width: 100% !important;
          }
        </style>
      </head>
      <body>
        <script src="https://cdn.botpress.cloud/webchat/v2.2/inject.js"></script>
        <script>
          window.botpress.init({
            botId: "${botId}",
            clientId: "${clientId}",
            embedded: true,  // KEY: embeds instead of floating bubble
            configuration: {
              version: 'v2',
              composerPlaceholder: 'Enter your command',
              botName: 'GEORGE 1.0',
              botAvatar: 'https://files.bpcontent.cloud/2025/09/01/03/20250901033236-WXVISI97.png',
              botDescription: 'Autonomous AI-Powered Military Defense System',
              color: '#3276EA',
              variant: 'solid',
              headerVariant: 'glass',
              themeMode: 'light',
              fontFamily: 'inter',
              radius: 4,
              feedbackEnabled: false,
              footer: '[⚡ by Crix22.com](https://crix22.com)',
              allowFileUpload: true,
            }
          });

          // Auto-open the chat window
          setTimeout(() => {
            if (window.botpress && window.botpress.open) {
              window.botpress.open();
            }
          }, 400);

          // Listen for messages from parent window
          window.addEventListener('message', (event) => {
            if (event.data?.type === 'sendMessage') {
              if (window.botpress && window.botpress.sendPayload) {
                window.botpress.sendPayload({ text: event.data.message });
              }
            }
          });

          // Send messages to parent window (for routing)
          // This would require Botpress webhook integration
        </script>
      </body>
    </html>
  `;

  return (
    <iframe
      srcDoc={iframeSrcDoc}
      style={{
        width: '100%',
        height: '100%',
        border: 'none',
        borderRadius: isContained ? '8px' : '0',
      }}
      title="GEORGE Chatbot"
    />
  );
}
