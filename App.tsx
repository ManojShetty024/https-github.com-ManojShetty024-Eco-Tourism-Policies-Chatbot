import React, { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import ChatScreen from './components/ChatScreen';

const App: React.FC = () => {
  const [screen, setScreen] = useState<'welcome' | 'chat'>('welcome');

  const startChat = () => {
    setScreen('chat');
  };

  const backgroundUrl = "https://tse1.mm.bing.net/th/id/OIP.QfobH0Sw20xMERk0wDv-6AHaEP?pid=Api&P=0&h=220";

  if (screen === 'welcome') {
    return (
      <main 
        className="h-screen w-screen bg-cover bg-center text-white flex items-center justify-center p-4"
        style={{ backgroundImage: `url('${backgroundUrl}')` }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <WelcomeScreen onStart={startChat} />
        </div>
      </main>
    );
  }

  return (
    <main 
      className="h-screen w-screen bg-cover bg-center text-white"
      style={{ backgroundImage: `url('${backgroundUrl}')` }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md"></div>
      <div className="relative z-10 w-full h-full p-0 sm:p-2 md:p-4">
        <ChatScreen />
      </div>
    </main>
  );
};

export default App;