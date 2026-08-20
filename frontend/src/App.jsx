import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider, useChat } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';

import { Navbar } from './components/common/Navbar';
import { Toast } from './components/common/Toast';
import { Sidebar } from './components/chat/Sidebar';
import { ChatArea } from './components/chat/ChatArea';
import { DocumentUploader } from './components/chat/DocumentUploader';
import { VoiceInput } from './components/chat/VoiceInput';
import { VoiceAssistantModal } from './components/chat/VoiceAssistantModal';
import { ImageGeneratorModal } from './components/media/ImageGeneratorModal';
import { VideoGeneratorModal } from './components/media/VideoGeneratorModal';
import { RenameModal } from './components/chat/RenameModal';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { AuthModal } from './components/auth/AuthModal';

const AppContent = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [isImageStudioOpen, setIsImageStudioOpen] = useState(false);
  const [isVideoStudioOpen, setIsVideoStudioOpen] = useState(false);

  const { activeView, sendMessage } = useChat();

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-chatgpt-main text-gray-900 dark:text-gray-100">
      {/* Top Header Navbar */}
      <Navbar
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
        onOpenImageStudio={() => setIsImageStudioOpen(true)}
        onOpenVideoStudio={() => setIsVideoStudioOpen(true)}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Drawer */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* View Switcher: Chat Area vs Analytics Dashboard */}
        {activeView === 'chat' ? (
          <ChatArea
            onOpenUpload={() => setIsUploadOpen(true)}
            onOpenVoice={() => setIsVoiceOpen(true)}
            onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
            onOpenImageStudio={() => setIsImageStudioOpen(true)}
            onOpenVideoStudio={() => setIsVideoStudioOpen(true)}
          />
        ) : (
          <AnalyticsDashboard />
        )}
      </div>

      {/* Modals & Overlays */}
      <DocumentUploader
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />

      <VoiceInput
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onTranscript={(text) => sendMessage(text)}
      />

      <VoiceAssistantModal
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
      />

      <ImageGeneratorModal
        isOpen={isImageStudioOpen}
        onClose={() => setIsImageStudioOpen(false)}
      />

      <VideoGeneratorModal
        isOpen={isVideoStudioOpen}
        onClose={() => setIsVideoStudioOpen(false)}
      />

      <RenameModal />
      <AuthModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ChatProvider>
          <AppContent />
        </ChatProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
