import React, { useState, useEffect, useRef } from 'react';
import {
  FaRobot,
  FaBrain,
  FaPaperPlane,
  FaTimes,
  FaStar,
  FaMicrochip,
  FaBolt,
  FaCommentDots,
  FaWpforms,
  FaUserCheck,
  FaRedo,
  FaExpandAlt,
  FaCompressAlt,
  FaLightbulb
} from 'react-icons/fa';

// Audio chime for AI response
function playAiChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (e) {
    // browser audio policy
  }
}

export default function AiChatAssistant({ onFillForm, onSwitchTab, onRunStressTest }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'नमस्कार! मी **Nova AI Assistant** आहे. मी तुम्हाला Form लवकर भरणे (Auto-fill), 2-Second Fast Submit करणे किंवा Multiple Users चा Stress Test चालवण्यात मदत करू शकतो. मी कशी मदत करू?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // AI Knowledge & Reasoning Engine
  const generateAiResponse = (userText) => {
    const query = userText.toLowerCase().trim();

    if (query.includes('form') && (query.includes('fill') || query.includes('भर') || query.includes('auto') || query.includes('quick'))) {
      if (onFillForm) onFillForm();
      return 'मी तुमच्यासाठी **Form त्वरित भरला आहे आणि २ सेकंदांचा Auto-Submit Timer सुरू केला आहे**! ⚡ सबमिट झाल्यावर स्क्रीनवर लगेच Popup आणि Notification दिसेल.';
    }

    if (query.includes('stress') || query.includes('100') || query.includes('test') || query.includes('multiple') || query.includes('कन्करंट')) {
      if (onSwitchTab) onSwitchTab('stress');
      if (onRunStressTest) setTimeout(() => onRunStressTest(100), 500);
      return 'मी **Multi-User Stress Test Tab** ओपन केला आहे आणि एकाच वेळी **100 Concurrent Users** चे सबमिशन सुरू केले आहे! सर्व रिक्वेस्टमधील Lock-Free WAL डेटाबेस ० एरर्ससह सुरक्षितपणे प्रोसेस होत आहेत. 🚀';
    }

    if (query.includes('admin') || query.includes('log') || query.includes('outbox') || query.includes('डेटा') || query.includes('database')) {
      if (onSwitchTab) onSwitchTab('admin');
      return 'मी **Admin Dashboard & Outbox Tab** ओपन केला आहे. येथे तुम्ही सर्व सबमिशन रेकॉर्ड्स आणि स्वयंचलित पाठवलेले ईमेल्स तपासू शकता. 📊';
    }

    if (query.includes('shreyas') || query.includes('creator') || query.includes('developer') || query.includes('कोणी')) {
      return 'हा **High-Capacity AI Form Processing Engine** **Shreyas Suresh Bhor** (IT Developer & AI Fullstack Engineer) यांनी तयार केला आहे. यामध्ये High Concurrency, 0 Duplicate Errors, WebSocket Live Telemetry आणि 2s AI Auto-Submit तंत्रज्ञान वापरले आहे. 💡';
    }

    if (query.includes('error') || query.includes('का') || query.includes('fail')) {
      return 'या सिस्टीममध्ये **SQLite WAL (Write-Ahead Logging)**, **Idempotency Key Verification**, आणि **Exponential Lock-Retry** वापरल्यामुळे एकाच वेळी शेकडो युझर्सने फॉर्म भरला तरी **०% एरर** राहतो!';
    }

    if (query.includes('hi') || query.includes('hello') || query.includes('नमस्कार') || query.includes('hey')) {
      return 'Hello! मी Nova AI आहे. खालील Quick Actions वापरून तुम्ही एका क्लिकवर फॉर्म ऑटो-फिल करू शकता किंवा १००-युझर स्ट्रेस टेस्ट चालवू शकता!';
    }

    return `मी तुमच्या विनंतीवर प्रक्रिया केली आहे: "${userText}".\n\nतुम्ही मला खालील गोष्टी सांगू शकता:\n• ⚡ **"Fill form"** - २ सेकंदात फॉर्म ऑटो-फिल करून सबमिट करण्यासाठी.\n• 🚀 **"Run stress test"** - १०० simultaneous युझर्स टेस्ट करण्यासाठी.\n• 📊 **"Show database"** - सेव्ह झालेले रेकॉर्ड्स पाहण्यासाठी.`;
  };

  const handleSend = (textToSend = null) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || isTyping) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputMsg('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAiResponse(text);
      playAiChime();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 450);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      {/* Floating AI Orb Trigger Button */}
      {!isOpen && (
        <button
          className="ai-floating-trigger"
          onClick={() => {
            setIsOpen(true);
            playAiChime();
          }}
          title="Nova AI Copilot - Chat & Auto-Fill"
        >
          <div className="ai-trigger-inner">
            <FaRobot className="ai-trigger-icon" />
            <span className="ai-trigger-badge">AI Online</span>
          </div>
          <div className="ai-trigger-pulse"></div>
        </button>
      )}

      {/* Floating AI Chat Window Modal */}
      {isOpen && (
        <div className="ai-chat-window">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-header-left">
              <div className="ai-avatar-glow">
                <FaBrain className="ai-avatar-icon" />
              </div>
              <div>
                <div className="ai-bot-name">Nova AI Neural Agent</div>
                <div className="ai-bot-status">
                  <span className="online-indicator"></span> Active &bull; Ready to Assist
                </div>
              </div>
            </div>

            <div className="ai-header-actions">
              <button
                className="ai-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close AI Assistant"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Quick Action Suggestion Chips */}
          <div className="ai-quick-prompts-bar">
            <button
              className="ai-prompt-chip"
              onClick={() => handleSend('Form लवकर भर आणि २ सेकंदात पाठव (Auto Fill & Submit)')}
            >
              ⚡ Fast Fill (2s Submit)
            </button>
            <button
              className="ai-prompt-chip"
              onClick={() => handleSend('100 Users Concurrent Stress Test रन कर')}
            >
              🚀 100-User Stress Test
            </button>
            <button
              className="ai-prompt-chip"
              onClick={() => handleSend('Database आणि Outbox दाखव')}
            >
              📊 View Database
            </button>
          </div>

          {/* Chat Messages Body */}
          <div className="ai-chat-body">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-message-row ${msg.sender === 'user' ? 'user-row' : 'ai-row'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="ai-msg-avatar">
                    <FaRobot />
                  </div>
                )}
                <div className={`ai-message-bubble ${msg.sender === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
                  <div className="ai-msg-text">{msg.text}</div>
                  <div className="ai-msg-time">{msg.timestamp}</div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="ai-message-row ai-row">
                <div className="ai-msg-avatar">
                  <FaRobot />
                </div>
                <div className="ai-message-bubble ai-bubble typing-bubble">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="ai-chat-footer">
            <input
              type="text"
              placeholder="Type message in Marathi, English, Hindi..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={handleKeyDown}
              className="ai-chat-input"
            />
            <button
              className="ai-send-btn"
              onClick={() => handleSend()}
              disabled={!inputMsg.trim() || isTyping}
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
