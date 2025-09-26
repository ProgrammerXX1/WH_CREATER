import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Send, Bot, User, FileText, MessageCircle, Settings, BarChart3, Upload, X, ChevronDown } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { motion, AnimatePresence } from 'motion/react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ScrollArea } from '../components/ui/scroll-area';
import { Separator } from '../components/ui/separator';
import { ScrollToBottom } from '../components/ui/scroll-to-bottom';

import { api } from '../lib/api';
import { useChatStore } from '../lib/store';
import type { Dataset, ChatMessage, ChatResponse, ChatSource } from '../types';

export function ChatPage() {
  const [inputValue, setInputValue] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const {
    messages,
    isLoading,
    selectedDataset,
    addMessage,
    setIsLoading,
    setSelectedDataset,
    clearMessages,
  } = useChatStore();

  // Scroll to bottom function
  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
          top: scrollAreaRef.current.scrollHeight,
          behavior: 'smooth'
        });
      } else {
        // Fallback to messagesEndRef
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
      setShowScrollButton(false);
    }, 50);
  };

  // Check if user has scrolled up
  const handleScroll = () => {
    if (!scrollAreaRef.current) return;
    
    const element = scrollAreaRef.current;
    const threshold = 100; // pixels from bottom
    const isNearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
    setShowScrollButton(!isNearBottom && messages.length > 3);
  };

  // Auto scroll to bottom when messages change (only if user is at bottom)
  useEffect(() => {
    // Always scroll when loading or when user hasn't scrolled up
    if (isLoading || !showScrollButton) {
      setTimeout(scrollToBottom, 100); // Small delay to ensure DOM is updated
    }
  }, [messages, isLoading, showScrollButton]);

  // Fetch datasets for selector
  const { data: datasets } = useQuery({
    queryKey: ['datasets'],
    queryFn: api.getDatasets,
  });

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: api.chat,
    onSuccess: (response: ChatResponse) => {
      addMessage({
        role: 'assistant',
        content: response.message,
        sources: response.sources,
      });
      setIsLoading(false);
    },
    onError: (error: any) => {
      setIsLoading(false);
      toast.error(error.message || 'Failed to send message');
    },
  });

  // Load test data from WhatsApp integration
  useEffect(() => {
    const testMessage = sessionStorage.getItem('chatTestMessage');
    const testDataset = sessionStorage.getItem('chatTestDataset');
    
    if (testMessage && testDataset) {
      setInputValue(testMessage);
      setSelectedDataset(testDataset);
      
      // Clear from session storage
      sessionStorage.removeItem('chatTestMessage');
      sessionStorage.removeItem('chatTestDataset');
    }
  }, [setSelectedDataset]);

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && selectedFiles.length === 0) || !selectedDataset) {
      toast.error('Please select a dataset and enter a message or select files');
      return;
    }

    let content = inputValue.trim();
    if (selectedFiles.length > 0) {
      content += `\n\n[Attached files: ${selectedFiles.map(f => f.name).join(', ')}]`;
    }

    const userMessage: ChatMessage = {
      role: 'user',
      content: content,
    };

    // Add user message to chat
    addMessage(userMessage);
    setInputValue('');
    setSelectedFiles([]);
    setIsLoading(true);

    // Prepare messages for API
    const chatMessages = [...messages, userMessage];

    // Send to API
    chatMutation.mutate({
      dataset_id: selectedDataset,
      messages: chatMessages,
      options: {
        temperature: 0.7,
        max_tokens: 1000,
        use_rag: true,
      },
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const selectedDatasetInfo = datasets?.find((d: Dataset) => d.id === selectedDataset);

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold">
            <div className="relative">
              <MessageCircle className="h-8 w-8 text-green-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            </div>
            <span className="text-gradient">AI Чат</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Умные диалоги с вашими документами
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-64">
              <Select value={selectedDataset || ''} onValueChange={setSelectedDataset}>
                <SelectTrigger>
                  <SelectValue placeholder="Select dataset" />
                </SelectTrigger>
                <SelectContent>
                  {datasets?.map((dataset: Dataset) => (
                    <SelectItem key={dataset.id} value={dataset.id}>
                      {dataset.name} ({dataset.doc_count} docs)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedDatasetInfo && (
              <div className="flex items-center gap-4 px-3 py-2 bg-green-500/5 rounded-lg border border-green-500/20">
                <div className="flex items-center gap-2 text-sm">
                  <div className="flex items-center gap-1 text-green-600">
                    <FileText className="h-4 w-4" />
                    <span className="font-medium">{selectedDatasetInfo.doc_count}</span>
                    <span className="text-muted-foreground">docs</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <div className="flex items-center gap-1 text-blue-600">
                    <div className="h-1.5 w-1.5 bg-blue-500 rounded-full" />
                    <span className="font-medium">{selectedDatasetInfo.token_count}</span>
                    <span className="text-muted-foreground">chunks</span>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  {selectedDatasetInfo.status}
                </Badge>
              </div>
            )}
          </div>
          <Button 
            variant="outline" 
            onClick={() => {
              clearMessages();
              setSelectedFiles([]);
            }}
            className="hover-lift glass-effect border-0 bg-red-500/10 hover:bg-red-500/20 text-red-600 transition-all duration-300"
          >
            Очистить чат
          </Button>
        </div>
      </motion.div>



      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        {/* Chat Area */}
        <div className="lg:col-span-3">
          <Card className="h-[calc(100vh-240px)] glass-effect border-0 backdrop-blur-lg shadow-xl relative">
            <CardHeader className="bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <MessageCircle className="h-5 w-5 text-green-500" />
                </div>
                Диалог
              </CardTitle>
            </CardHeader>
            
            {/* Messages area - scrollable */}
            <CardContent className="absolute inset-x-0 top-[80px] bottom-[140px] p-4">
              <ScrollArea 
                ref={scrollAreaRef} 
                className="h-full pr-4"
                onScroll={handleScroll}
              >
                <div className="space-y-4 min-h-[200px] pb-4">
                  {/* Selected Files Display */}
                  {selectedFiles.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg border border-blue-200/50 dark:border-blue-700/50"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Upload className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            Selected Files ({selectedFiles.length})
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFiles([])}
                          className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-100 dark:hover:bg-blue-800/20"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-white/80 dark:bg-gray-800/80 rounded-lg border border-blue-200/30 dark:border-blue-700/30">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded">
                                <FileText className="h-3 w-3 text-blue-600" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-100 truncate">
                                  {file.name}
                                </div>
                                <div className="text-xs text-blue-600 dark:text-blue-400">
                                  {(file.size / 1024).toFixed(1)} KB
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile(index)}
                              className="h-6 w-6 p-0 text-blue-600 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 flex-shrink-0 ml-2"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {messages.length === 0 && selectedFiles.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Bot className="mx-auto h-12 w-12 mb-4" />
                      <p>Start a conversation by selecting a dataset and typing a message</p>
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`flex gap-3 ${
                          message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {message.role === 'assistant' && (
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                              <Bot className="h-4 w-4 text-white" />
                            </div>
                          </div>
                        )}
                        
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-2 ${
                            message.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-card text-card-foreground border border-border shadow-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          
                          {/* Sources */}
                          {message.sources && message.sources.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-muted-foreground/20">
                              <p className="text-xs font-medium mb-2">Sources:</p>
                              <div className="space-y-2">
                                {message.sources.map((source: ChatSource, sourceIndex: number) => (
                                  <div
                                    key={sourceIndex}
                                    className="text-xs p-2 bg-muted/30 rounded border border-border"
                                  >
                                    <div className="font-medium">{source.title}</div>
                                    <p className="text-muted-foreground mt-1">
                                      {source.snippet}
                                    </p>
                                    {source.page && (
                                      <span className="text-muted-foreground">
                                        Page {source.page}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {message.role === 'user' && (
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                              <User className="h-4 w-4 text-white" />
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                  
                  {isLoading && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      </div>
                      <div className="bg-card text-card-foreground border border-border shadow-sm rounded-lg px-4 py-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Scroll to bottom button */}
              <AnimatePresence>
                {showScrollButton && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-8 right-8 z-20"
                  >
                    <Button
                      onClick={scrollToBottom}
                      size="sm"
                      className="rounded-full shadow-lg hover-lift bg-primary text-primary-foreground border-0 h-10 w-10 p-0"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>

            {/* Input Area - Absolutely positioned at bottom */}
            <div className="absolute inset-x-0 bottom-0 p-4 bg-card border-t border-border rounded-b-lg">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={
                      selectedDataset
                        ? selectedFiles.length > 0 
                          ? `Type your message... (${selectedFiles.length} files selected)`
                          : 'Type your message...'
                        : 'Select a dataset to start chatting'
                    }
                    disabled={isLoading || !selectedDataset}
                    className="min-h-[60px] max-h-[120px] resize-none pr-12"
                  />
                  {selectedFiles.length > 0 && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                        {selectedFiles.length} files
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.md"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button
                    asChild
                    variant="outline"
                    size="icon"
                    className={`h-[28px] w-[28px] transition-colors ${
                      selectedFiles.length > 0 
                        ? 'bg-blue-100 text-blue-600 border-blue-300 dark:bg-blue-900/50 dark:text-blue-400 dark:border-blue-700' 
                        : ''
                    }`}
                    disabled={isLoading || !selectedDataset}
                  >
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="h-4 w-4" />
                    </label>
                  </Button>
                  <Button
                    onClick={handleSendMessage}
                    disabled={isLoading || !selectedDataset || (!inputValue.trim() && selectedFiles.length === 0)}
                    size="icon"
                    className="h-[32px] w-[60px] hover-lift bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Chat Settings
                </CardTitle>
              </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Model</label>
                <p className="text-sm text-muted-foreground">GPT-4 with RAG</p>
              </div>
              <div>
                <label className="text-sm font-medium">Search Type</label>
                <p className="text-sm text-muted-foreground">Full-text search</p>
              </div>
              <div>
                <label className="text-sm font-medium">Temperature</label>
                <p className="text-sm text-muted-foreground">0.7</p>
              </div>
            </CardContent>
          </Card>

          <AnimatePresence>
            {selectedDatasetInfo && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Dataset Info
                    </CardTitle>
                  </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Documents:</span>
                  <span className="text-sm font-medium">{selectedDatasetInfo.doc_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Chunks:</span>
                  <span className="text-sm font-medium">{selectedDatasetInfo.token_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Status:</span>
                  <Badge variant="secondary">{selectedDatasetInfo.status}</Badge>
                </div>
              </CardContent>
            </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      
      {/* Scroll to bottom button */}
      <ScrollToBottom threshold={50} />
    </motion.div>
  );
}