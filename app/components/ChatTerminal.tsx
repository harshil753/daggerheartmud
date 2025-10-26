'use client';

import { useState, useRef, useEffect } from 'react';
import ImageDisplay from './ImageDisplay';
import { processResponseContent, ImageTrigger } from '../utils/imageProcessor';

interface ChatTerminalProps {
  onGameStateChange?: (gameState: any) => void;
  isGuest?: boolean;
  onLogout?: () => void;
  onConnectionChange?: (connected: boolean) => void;
  onMapUpdate?: (mapData: any) => void;
  onSessionChange?: (sessionId: string | null) => void;
}

export default function ChatTerminal({ 
  onGameStateChange, 
  isGuest = false, 
  onLogout, 
  onConnectionChange, 
  onMapUpdate,
  onSessionChange
}: ChatTerminalProps) {
  const [messages, setMessages] = useState<Array<{type: 'user' | 'ai' | 'system', content: string, timestamp: string, images?: Array<{success: boolean, imageData?: string, mimeType?: string, trigger?: ImageTrigger, error?: string}>}>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentPhase, setCurrentPhase] = useState<string>('phase1_setup');
  const [phaseTransition, setPhaseTransition] = useState<boolean>(false);

  // Ref for auto-scrolling to bottom
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Function to scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const displayImagesInSidebar = (images: Array<{success: boolean, imageData?: string, mimeType?: string, trigger?: ImageTrigger, error?: string}>) => {
    console.log('🎨 displayImagesInSidebar called with images:', images);
    const imageDisplayArea = document.getElementById('image-display-area');
    console.log('🎨 Image display area found:', !!imageDisplayArea);
    if (!imageDisplayArea) {
      console.error('❌ Image display area not found!');
      return;
    }

    // Clear existing content
    imageDisplayArea.innerHTML = '';

    images.forEach((image, index) => {
      if (image.success && image.imageData) {
        const imageContainer = document.createElement('div');
        imageContainer.className = 'generated-image';
        
        const img = document.createElement('img');
        img.src = `data:${image.mimeType || 'image/png'};base64,${image.imageData}`;
        img.alt = image.trigger?.description || 'Generated image';
        img.style.width = '100%';
        img.style.height = 'auto';
        img.style.display = 'block';
        
        const caption = document.createElement('div');
        caption.className = 'image-caption';
        caption.textContent = image.trigger?.description || 'Generated image';
        
        const typeBadge = document.createElement('div');
        typeBadge.className = 'image-type-badge';
        typeBadge.textContent = image.trigger?.type?.toUpperCase() || 'IMAGE';
        
        imageContainer.appendChild(img);
        imageContainer.appendChild(caption);
        imageContainer.appendChild(typeBadge);
        imageDisplayArea.appendChild(imageContainer);
      } else if (image.error) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'image-error';
        errorContainer.style.padding = '1rem';
        errorContainer.style.background = '#2a2a2a';
        errorContainer.style.border = '1px solid #444';
        errorContainer.style.borderRadius = '6px';
        errorContainer.style.marginBottom = '1rem';
        errorContainer.style.color = '#ff6b6b';
        errorContainer.innerHTML = `
          <div style="font-weight: 600; margin-bottom: 0.5rem;">❌ Image Generation Failed</div>
          <div style="font-size: 0.875rem;">${image.error}</div>
        `;
        imageDisplayArea.appendChild(errorContainer);
      }
    });

    // If no images were successfully generated, show placeholder
    if (images.every(img => !img.success)) {
      imageDisplayArea.innerHTML = `
        <div class="image-placeholder">
          <div class="placeholder-content">
            <div class="placeholder-icon">⚠️</div>
            <div class="placeholder-text">Image generation failed</div>
          </div>
        </div>
      `;
    }
  };

  // Auto-scroll when messages change or loading state changes
  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { type: 'user' as const, content: input, timestamp: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    // Immediate scroll when user sends message
    setTimeout(() => scrollToBottom(), 100);

    try {
      console.log('Sending message with sessionId:', sessionId);
      const response = await fetch('/api/test-ai-studio/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input,
          sessionId: sessionId 
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Process response for image triggers
        const { displayContent, triggers } = processResponseContent(data.response);
        
        // Generate images if triggers are found
        let images: Array<{success: boolean, imageData?: string, mimeType?: string, trigger?: ImageTrigger, error?: string}> = [];
        
        if (triggers.length > 0) {
          console.log(`🎨 Found ${triggers.length} image generation triggers:`, triggers);
          
          // Call backend to generate images using LLM
          try {
            console.log('🎨 Calling image generation API...');
            const imageResponse = await fetch('/api/test-ai-studio/generate-images-llm', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                triggers: triggers,
                sessionId: sessionId 
              })
            });
            
            console.log('🎨 Image generation API response status:', imageResponse.status);
            const imageData = await imageResponse.json();
            console.log('🎨 Image generation API response:', imageData);
            
            if (imageData.success) {
              images = imageData.images;
              console.log(`🎨 Successfully generated ${images.length} images:`, images);
            } else {
              console.error('❌ Image generation failed:', imageData.message);
            }
          } catch (error) {
            console.error('Error generating images with LLM:', error);
            if (error instanceof SyntaxError && error.message.includes('JSON.parse')) {
              console.error('❌ JSON parsing error - API returned non-JSON response');
              console.error('Response might be HTML or plain text instead of JSON');
            }
          }
        } else {
          console.log('🎨 No image triggers found in response');
        }
        
        const aiMessage = { 
          type: 'ai' as const, 
          content: displayContent, 
          timestamp: new Date().toLocaleTimeString(),
          images: images
        };

        // Display images in the image display area
        if (images && images.length > 0) {
          displayImagesInSidebar(images);
        }
        setMessages(prev => [...prev, aiMessage]);
        
        // Store session ID for future requests
        if (data.sessionId) {
          setSessionId(data.sessionId);
          onSessionChange?.(data.sessionId);
        }
        
        // Handle phase transition
        if (data.phaseTransition && data.newPhase) {
          setCurrentPhase(data.newPhase);
          setPhaseTransition(true);
          console.log('🔄 Phase transition detected:', data.newPhase);
          
          // Show transition notification
          const transitionMessage = {
            type: 'system' as const,
            content: `🎯 Character creation complete! Transitioning to adventure phase...`,
            timestamp: new Date().toLocaleTimeString()
          };
          setMessages(prev => [...prev, transitionMessage]);
        }
        
        // Update current phase if provided
        if (data.currentPhase) {
          setCurrentPhase(data.currentPhase);
        }
        
        // Immediate scroll when AI responds
        setTimeout(() => scrollToBottom(), 100);
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message');
    } finally {
      setLoading(false);
      // Final scroll when loading completes
      setTimeout(() => scrollToBottom(), 100);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setFileContent(content);
        setInput(content);
      };
      reader.readAsText(file);
    }
  };

  const clearFile = () => {
    setUploadedFile(null);
    setFileContent('');
    setInput('');
  };

  // Get phase display info
  const getPhaseInfo = () => {
    switch (currentPhase) {
      case 'phase1_setup':
        return { name: 'Setup Phase', description: 'Campaign & Character Creation', color: 'blue' };
      case 'phase2_adventure':
        return { name: 'Adventure Phase', description: 'Gameplay & Exploration', color: 'green' };
      default:
        return { name: 'Unknown Phase', description: '', color: 'gray' };
    }
  };

  const phaseInfo = getPhaseInfo();

  const resetSession = () => {
    setSessionId(null);
    onSessionChange?.(null);
    setMessages([]);
    setInput('');
    setUploadedFile(null);
    setFileContent('');
  };

  return (
    <div className="terminal-container" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="terminal" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto bg-gray-900 p-4 rounded mb-4 font-mono text-sm" style={{ minHeight: '200px' }}>
          {messages.length === 0 ? (
            <div className="text-gray-500 text-center py-8">
              Type "start" to begin testing with the AI Studio approach...
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} className={`mb-3 ${
                msg.type === 'user' ? 'text-blue-400' : 
                msg.type === 'system' ? 'text-yellow-400' : 
                'text-green-400'
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold">
                    {msg.type === 'user' ? '👤 You' : 
                     msg.type === 'system' ? '⚡ System' : 
                     '🤖 AI'}
                  </span>
                  <span className="text-xs text-gray-500">{msg.timestamp}</span>
                </div>
                <div className="whitespace-pre-wrap">{msg.content}</div>
                
                {/* Display images if present */}
                {msg.images && msg.images.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.images.map((image, imageIndex) => (
                      image.success && image.imageData && image.mimeType && image.trigger ? (
                        <ImageDisplay
                          key={imageIndex}
                          imageData={image.imageData}
                          mimeType={image.mimeType}
                          trigger={image.trigger}
                          className="max-w-md"
                        />
                      ) : (
                        <div key={imageIndex} className="bg-gray-800 border border-red-600 rounded p-2 text-red-400 text-sm">
                          ❌ Failed to generate image: {image.error || 'Unknown error'}
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="text-yellow-400">🤖 AI is thinking...</div>
          )}
          {/* Auto-scroll target */}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex space-x-2" style={{ flexShrink: 0 }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={fileContent ? "File content loaded - edit if needed..." : "Type your message here... (Press Enter to send)"}
            className="flex-1 p-3 bg-gray-700 rounded border border-gray-600 resize-none"
            rows={3}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
        {fileContent && (
          <div className="mt-2 text-xs text-gray-400">
            💡 File content loaded. You can edit the text above before sending.
          </div>
        )}

        {/* Session Status */}
        {sessionId && (
          <div className="mt-4 p-2 bg-green-900 rounded text-xs text-green-300" style={{ flexShrink: 0 }}>
            ✅ Active session: {sessionId.substring(0, 20)}...
            <button
              onClick={resetSession}
              className="ml-2 px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-xs"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
