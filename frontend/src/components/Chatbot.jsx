import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'Hello! I\'m MediTB Assistant. How can I help you today?',
      typing: true
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const botResponses = {
    'hello': 'Hello! How can I assist you with TB detection today?',
    'hi': 'Hi there! I\'m here to help you understand tuberculosis detection.',
    'what is tb': 'Tuberculosis (TB) is a contagious infection that usually attacks the lungs. It can also spread to other parts of the body like the brain and spine.',
    'tuberculosis': 'Tuberculosis (TB) is a contagious infection that usually attacks the lungs. It can also spread to other parts of the body like the brain and spine.',
    'how to upload': 'To upload an X-ray for TB detection:\n1. Go to the Scan page\n2. Click on the upload area or drag and drop your chest X-ray image\n3. Fill in patient details\n4. Click "Analyze Scan" button\n5. Wait for the AI to process and provide results',
    'upload': 'To upload an X-ray for TB detection:\n1. Go to the Scan page\n2. Click on the upload area or drag and drop your chest X-ray image\n3. Fill in patient details\n4. Click "Analyze Scan" button\n5. Wait for the AI to process and provide results',
    'scan': 'To perform a TB scan:\n1. Navigate to the Scan page from the dashboard\n2. Upload a chest X-ray image\n3. Provide patient information\n4. The AI will analyze the image and provide a prediction with confidence percentage',
    'result': 'After scanning, the system provides:\n• Prediction result (TB Likely / Unlikely TB)\n• Confidence percentage\n• X-ray TB probability\n• Symptom probability\n• Final TB probability\n• Heatmap visualization',
    'results': 'After scanning, the system provides:\n• Prediction result (TB Likely / Unlikely TB)\n• Confidence percentage\n• X-ray TB probability\n• Symptom probability\n• Final TB probability\n• Heatmap visualization',
    'symptoms': 'Common TB symptoms include:\n• Persistent cough (more than 3 weeks)\n• Fever\n• Night sweats\n• Weight loss\n• Fatigue\n• Chest pain\n• Coughing up blood',
    'treatment': 'TB is treatable with antibiotics. The standard treatment involves taking several antibiotics for 6-9 months. It\'s important to complete the full course of treatment.',
    'prevention': 'TB prevention methods include:\n• BCG vaccination\n• Good ventilation\n• Proper hygiene\n• Early detection and treatment\n• Wearing masks in high-risk areas',
    'accuracy': 'Our AI model uses deep learning to analyze chest X-rays with high accuracy. However, final diagnosis should always be confirmed by a medical professional.',
    'help': 'I can help you with:\n• Understanding TB\n• How to upload scans\n• Explaining results\n• TB symptoms and treatment\n• Prevention methods\n\nJust ask me a question!',
    'default': 'I understand you\'re asking about TB detection. Could you please be more specific? You can ask about:\n• What is TB\n• How to upload scans\n• Understanding results\n• Symptoms\n• Treatment'
  };

  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    for (const [key, value] of Object.entries(botResponses)) {
      if (lowerMessage.includes(key)) {
        return value;
      }
    }
    
    return botResponses.default;
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputText
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        text: getBotResponse(inputText),
        typing: true
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chatbot-container">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className="chatbot-window"
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-primary to-primary-dark text-white">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">MediTB Assistant</h3>
                  <p className="text-xs text-white/80">Online • Always ready to help</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-primary to-primary-dark text-white rounded-br-md'
                        : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type === 'bot' && (
                        <Bot className="w-4 h-4 mt-1 text-primary flex-shrink-0" />
                      )}
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm border border-gray-100">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className="p-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`w-14 h-14 bg-gradient-to-r from-primary to-primary-dark text-white rounded-full shadow-lg shadow-primary/40 flex items-center justify-center ${
          isOpen ? 'hidden' : 'flex'
        }`}
      >
        <MessageCircle className="w-6 h-6" />
      </motion.button>
    </div>
  );
};

export default Chatbot;

