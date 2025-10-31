import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center text-shadow-lg animate-fade-in">
      <h1 className="font-playfair text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-amber-50 to-amber-400 drop-shadow-md">
        Welcome to Karnataka Tourism
      </h1>
      <div className="mt-6 text-lg md:text-2xl text-stone-200">
        <p className="font-kannada mt-2 text-2xl md:text-4xl">"ನಮ್ಮ ಕರ್ನಾಟಕ ನಮ್ಮ ಹೆಮ್ಮೆ"</p>
      </div>
      <button
        onClick={onStart}
        className="mt-12 px-8 py-4 bg-amber-500 text-white font-bold text-xl rounded-full shadow-lg hover:bg-amber-600 transform hover:scale-105 transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-amber-300 animate-pulse"
      >
        Click here for eco tourism policies
      </button>
    </div>
  );
};

export default WelcomeScreen;