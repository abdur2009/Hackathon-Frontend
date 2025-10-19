import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../lib/api';
import { MessageCircle, Plus, Settings, LogOut, User, Bot, Send, Trash2, Calendar, Edit2, Check, X, ArrowLeft, Home } from 'lucide-react';

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function ChatDashboard({ onBackToHome }: { onBackToHome?: () => void }) {
  const { user, signOut, updateProfile } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChats();
  }, []);


  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        createNewChat();
      }
      if (e.key === 'Escape' && editingChatId) {
        cancelEditingChat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingChatId]);

  const loadChats = async () => {
    try {
      setLoading(true);
      console.log('Loading chats...');
      const response = await apiService.getChats();
      console.log('Chats loaded:', response);
      console.log('Chats array:', response.chats);
      
      // Debug: Log each chat object
      if (response.chats && response.chats.length > 0) {
        console.log('First chat object:', response.chats[0]);
        console.log('All chat IDs:', response.chats.map(chat => chat.id || chat._id));
      }
      
      setChats(response.chats || []);
    } catch (error) {
      console.error('Failed to load chats:', error);
      setChats([]);
    } finally {
      setLoading(false);
    }
  };

  const createNewChat = async () => {
    try {
      const response = await apiService.createChat();
      const newChat = response.chat;
      setChats(prev => [newChat, ...prev]);
      setActiveChat(newChat);
    } catch (error) {
      console.error('Failed to create chat:', error);
    }
  };

  const selectChat = async (chatId: string) => {
    if (!chatId) {
      console.error('No chat ID provided');
      return;
    }
    
    // Don't reload if it's already the active chat
    if (activeChat?.id === chatId) {
      return;
    }
    
    try {
      setLoadingChat(true);
      setMessage(''); // Clear any typed message
      console.log('Loading chat:', chatId);
      
      // First, try to find the chat in the existing list
      const existingChat = chats.find(chat => chat && (chat.id === chatId || chat._id === chatId));
      if (existingChat) {
        console.log('Using existing chat from list:', existingChat);
        setActiveChat(existingChat);
        setLoadingChat(false);
        return;
      }
      
      // If not found, fetch from API
      const response = await apiService.getChat(chatId);
      console.log('Chat loaded from API:', response.chat);
      setActiveChat(response.chat);
    } catch (error) {
      console.error('Failed to load chat:', error);
      // Show error message to user
      alert('Failed to load chat. Please try again.');
    } finally {
      setLoadingChat(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !activeChat || sending) return;

    const chatId = activeChat.id || activeChat._id;
    if (!chatId) {
      console.error('No chat ID available for sending message');
      return;
    }

    try {
      setSending(true);
      console.log('Sending message to chat:', chatId);
      const response = await apiService.sendMessage(chatId, message);
      
      // Update the active chat with new messages
      setActiveChat(prev => prev ? {
        ...prev,
        messages: [...prev.messages, response.userMessage, response.aiMessage]
      } : null);

      // Update the chat in the list
      setChats(prev => prev.map(chat => {
        const currentChatId = chat.id || chat._id;
        return currentChatId === chatId 
          ? { ...chat, messages: [...chat.messages, response.userMessage, response.aiMessage] }
          : chat;
      }));

      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const startEditingChat = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditingTitle(currentTitle);
  };

  const cancelEditingChat = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const saveChatTitle = async (chatId: string) => {
    if (!editingTitle.trim()) {
      alert('Chat title cannot be empty');
      return;
    }

    try {
      console.log('Updating chat title:', { chatId, newTitle: editingTitle.trim() });
      
      const response = await apiService.updateChat(chatId, editingTitle.trim());
      console.log('Update response:', response);
      
      // Update the chat in the list
      setChats(prev => prev.map(chat => {
        const chatIdToCheck = chat.id || chat._id;
        if (chatIdToCheck === chatId) {
          return { ...chat, title: editingTitle.trim() };
        }
        return chat;
      }));

      // Update active chat if it's the one being edited
      if (activeChat && (activeChat.id === chatId || activeChat._id === chatId)) {
        setActiveChat(prev => prev ? { ...prev, title: editingTitle.trim() } : null);
      }

      setEditingChatId(null);
      setEditingTitle('');
      console.log('Chat title updated successfully');
    } catch (error) {
      console.error('Failed to update chat title:', error);
      console.error('Error details:', error);
      alert(`Failed to update chat title: ${error.message || 'Unknown error'}`);
    }
  };

  const deleteChat = async (chatId: string) => {
    if (!chatId) {
      console.error('No chat ID provided for deletion');
      return;
    }
    
    try {
      console.log('Deleting chat:', chatId);
      await apiService.deleteChat(chatId);
      setChats(prev => prev.filter(chat => (chat.id || chat._id) !== chatId));
      if (activeChat?.id === chatId) {
        setActiveChat(null);
      }
      console.log('Chat deleted successfully');
    } catch (error) {
      console.error('Failed to delete chat:', error);
      alert('Failed to delete chat. Please try again.');
    }
  };

  const saveGeminiApiKey = async () => {
    try {
      await updateProfile({ geminiApiKey });
      setShowSettings(false);
    } catch (error) {
      console.error('Failed to save API key:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              {onBackToHome && (
                <button
                  onClick={onBackToHome}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Back to Home"
                >
                  <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline text-sm">Back</span>
                </button>
              )}
              <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-emerald-600 rounded-xl">
                <MessageCircle className="w-4 h-4 sm:w-6 sm:h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">HealthMate AI</h1>
                {user && <p className="text-xs text-gray-600 hidden sm:block">{user.fullName}</p>}
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setShowSettings(true)}
                className="p-1.5 sm:p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Settings"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline text-sm">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 h-[calc(100vh-8rem)] sm:h-[calc(100vh-12rem)]">
          {/* Chat List Sidebar */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-md border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Chats</h2>
              <button
                onClick={createNewChat}
                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs sm:text-sm"
                title="Create new chat (Ctrl+N)"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">New Chat</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[calc(100vh-16rem)] sm:max-h-[calc(100vh-20rem)] overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-600 border-t-transparent"></div>
                </div>
              ) : chats.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No chats yet</p>
                  <p className="text-sm">Start a new conversation</p>
                </div>
              ) : (
                chats.filter(chat => chat && (chat.id || chat._id)).map((chat, index) => {
                  const chatId = chat.id || chat._id;
                  return (
                    <div
                      key={chatId}
                      onClick={() => selectChat(chatId)}
                      className={`group p-2 sm:p-3 rounded-lg cursor-pointer transition-all duration-200 border ${
                        activeChat?.id === chatId
                          ? 'bg-emerald-50 border-emerald-200 shadow-sm ring-2 ring-emerald-100'
                          : 'hover:bg-gray-50 border-transparent hover:border-gray-200 hover:shadow-sm'
                      }`}
                    >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {editingChatId === chatId ? (
                            <div className="flex items-center gap-2 flex-1">
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') {
                                    saveChatTitle(chatId);
                                  } else if (e.key === 'Escape') {
                                    cancelEditingChat();
                                  }
                                }}
                                className="flex-1 px-2 py-1 text-xs sm:text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                autoFocus
                              />
                              <button
                                onClick={() => saveChatTitle(chatId)}
                                className="p-1 text-green-600 hover:text-green-700 transition-colors"
                                title="Save"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                onClick={cancelEditingChat}
                                className="p-1 text-red-600 hover:text-red-700 transition-colors"
                                title="Cancel"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <h3 className="font-medium text-gray-900 truncate flex-1 text-sm sm:text-base">{chat.title || 'Untitled Chat'}</h3>
                              {activeChat?.id === chatId && (
                                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              )}
                              {loadingChat && activeChat?.id === chatId && (
                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-emerald-500 border-t-transparent"></div>
                              )}
                            </>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">
                          {formatDate(chat.updatedAt)}
                        </p>
                        {chat.messages && chat.messages.length > 0 && (
                          <div className="mt-1">
                            <p className="text-xs text-gray-400 truncate">
                              <span className="font-medium">
                                {chat.messages[chat.messages.length - 1].role === 'user' ? 'You: ' : 'AI: '}
                              </span>
                              {chat.messages[chat.messages.length - 1].content.substring(0, 30)}...
                            </p>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1 sm:mt-2">
                          <span className="text-xs text-gray-400">
                            {chat.messages ? chat.messages.length : 0} msg{(chat.messages ? chat.messages.length : 0) !== 1 ? 's' : ''}
                          </span>
                          {activeChat?.id === chatId && (
                            <span className="text-xs text-emerald-600 font-medium">
                              Active
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditingChat(chatId, chat.title || 'Untitled Chat');
                          }}
                          className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                          title="Rename chat"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log('Delete button clicked for chat:', chatId);
                            deleteChat(chatId);
                          }}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete chat"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-md border border-gray-200 flex flex-col min-h-0">
            {loadingChat ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-600 border-t-transparent mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading chat...</p>
                </div>
              </div>
            ) : activeChat ? (
              <>
                {/* Chat Header */}
                <div className="p-3 sm:p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{activeChat.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">
                        Created {formatDate(activeChat.createdAt)}
                        {activeChat.messages && activeChat.messages.length > 0 && (
                          <span className="ml-2 text-emerald-600">
                            • {activeChat.messages.length} msg{activeChat.messages.length !== 1 ? 's' : ''}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full hidden sm:inline">
                        Continue Chat
                      </span>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3 sm:space-y-4">
                  {!activeChat.messages || activeChat.messages.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-gray-500">
                      <Bot className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
                      <p className="text-base sm:text-lg font-medium mb-2">Start a conversation</p>
                      <p className="text-sm sm:text-base">Ask me anything about your health</p>
                    </div>
                  ) : (
                    activeChat.messages.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex gap-3 ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`flex gap-2 sm:gap-3 max-w-[85%] sm:max-w-[80%] ${
                            msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              msg.role === 'user'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {msg.role === 'user' ? (
                              <User className="w-3 h-3 sm:w-4 sm:h-4" />
                            ) : (
                              <Bot className="w-3 h-3 sm:w-4 sm:h-4" />
                            )}
                          </div>
                          <div
                            className={`px-3 sm:px-4 py-2 rounded-lg ${
                              msg.role === 'user'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="whitespace-pre-wrap text-sm sm:text-base">{msg.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                msg.role === 'user' ? 'text-emerald-100' : 'text-gray-500'
                              }`}
                            >
                              {formatDate(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  {sending && (
                    <div className="flex gap-3 justify-start">
                      <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400 border-t-transparent"></div>
                          <span>Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-3 sm:p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Ask me anything about your health..."
                      className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm sm:text-base"
                      disabled={sending}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!message.trim() || sending}
                      className="px-3 sm:px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">Select a chat to continue</h3>
                  <p className="mb-4">Choose an existing chat or create a new one</p>
                  <button
                    onClick={createNewChat}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors mx-auto"
                  >
                    <Plus className="w-4 h-4" />
                    Start New Chat
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Settings</h3>
              
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="font-medium text-emerald-800">AI Assistant Ready</span>
                  </div>
                  <p className="text-sm text-emerald-700">
                    Your AI assistant is now powered by OpenAI and ready to help with your health questions!
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSettings(false)}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
