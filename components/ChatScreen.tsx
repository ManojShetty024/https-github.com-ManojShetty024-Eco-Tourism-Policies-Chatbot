import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Message } from '../types';
import { Language } from '../types';
import { getChatResponse, createChat } from '../services/geminiService';
import type { Chat } from '@google/genai';

// Add SpeechRecognition types for browsers that support it.
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const imageUrls = {
    hampi: "https://karnatakatourism.org/wp-content/uploads/2020/05/Hampi.jpg",
    murudeshwara: "https://www.tripsavvy.com/thmb/L8FJ126QbyxPYyUZ9BCYkNt9t9s=/960x0/filters:no_upscale():max_bytes(150000):strip_icc()/GettyImages-177640548-56a3c3c75f9b58b7d0d39fbd.jpg",
    mysuru: "https://tse2.mm.bing.net/th/id/OIP.tVq3va6ki7civWf0ZT3t9wHaDv?pid=Api&P=0&h=220",
    badami: "https://tse1.mm.bing.net/th/id/OIP.r1G_UQg-j-XolvH7V1ZFgwHaEA?pid=Api&P=0&h=220",
    aihole: "https://tse1.mm.bing.net/th/id/OIP.zVVpBJDEt3BqauOlpySEggHaFD?pid=Api&P=0&h=220",
    pattadakallu: "https://tse1.mm.bing.net/th/id/OIP.deByG-9pGDg3K1-7JTTiXAHaDu?pid=Api&P=0&h=220",
    belur: "https://tse4.mm.bing.net/th/id/OIP.YY8w3vn72y4Mb7epps49IwHaEd?pid=Api&P=0&h=220",
    nagarahole: "https://th-i.thgim.com/public/incoming/1gctcv/article67876055.ece/alternates/LANDSCAPE_1200/Nagarahole.JPG",
    bhadra: "https://tse4.mm.bing.net/th/id/OIP.QNihG94p8a2yyYtNMnw56QHaDt?pid=Api&P=0&h=220",
    jogfalls: "https://wallpapercave.com/wp/wp8184823.jpg",
    gommateshwara: "https://tse3.mm.bing.net/th/id/OIP.HiS9pUvScGaYbWzquRHa6gHaFc?pid=Api&P=0&h=220",
};


const BotIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-amber-300 self-start flex-shrink-0">
    <path fillRule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 015.69 3.117.75.75 0 01-.88.942A4.986 4.986 0 0012 15a4.986 4.986 0 00-4.81 1.059.75.75 0 01-.88-.942zM15.44 15.117a5.25 5.25 0 015.143 4.29.75.75 0 01-1.445.39a3.75 3.75 0 00-7.399 0 .75.75 0 01-1.445-.39a5.25 5.25 0 015.143-4.29z" clipRule="evenodd" />
  </svg>
);

const UserIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-indigo-300 self-start flex-shrink-0">
        <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
    </svg>
);

const TypingIndicator: React.FC = () => (
  <div className="flex items-center space-x-1 p-2">
    <div className="w-2 h-2 bg-amber-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-amber-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-amber-300 rounded-full animate-bounce"></div>
  </div>
);

const SendIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
    </svg>
);

const MicrophoneIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
    <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.75 6.75 0 11-13.5 0v-1.5A.75.75 0 016 10.5z" />
  </svg>
);

const PaperclipIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
      <path fillRule="evenodd" d="M18.97 3.659a2.25 2.25 0 00-3.182 0l-10.5 10.5a.75.75 0 001.06 1.06l10.5-10.5a.75.75 0 011.062 1.06l-8.939 8.94a2.25 2.25 0 01-3.182 0l-4.242-4.242a2.25 2.25 0 010-3.182l8.94-8.939a.75.75 0 00-1.061-1.062l-8.94 8.939a3.75 3.75 0 000 5.303l4.242 4.242a3.75 3.75 0 005.303 0l8.939-8.94a2.25 2.25 0 000-3.182z" clipRule="evenodd" />
    </svg>
);

const PolicyIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
  </svg>
);

const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language | null>(null);
  const [conversationStep, setConversationStep] = useState(0);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ file: File; preview: string } | null>(null);

  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const topics = [
    { en: "What are Eco-tourism policies?", kn: "ಪರಿಸರ-ಪ್ರವಾಸೋದ್ಯಮ ನೀತಿಗಳು ಎಂದರೇನು?" },
    { en: "Key factors of these policies", kn: "ಈ ನೀತಿಗಳ ಪ್ರಮುಖ ಅಂಶಗಳು" },
    { en: "Why are these policies important?", kn: "ಈ ನೀತಿಗಳು ಏಕೆ ಮುಖ್ಯ?" },
    { en: "Benefits of Eco-tourism policies", kn: "ಪರಿಸರ-ಪ್ರವಾಸೋದ್ಯಮ ನೀತಿಗಳ ಪ್ರಯೋಜನಗಳು" },
    { en: "Challenges in implementing policies", kn: "ನೀತಿಗಳನ್ನು ಜಾರಿಗೆ ತರುವಲ್ಲಿನ ಸವಾಲುಗಳು" },
    { en: "Policy Examples in India", kn: "ಭಾರತದಲ್ಲಿನ ನೀತಿ ಉದಾಹರಣೆಗಳು" },
    { en: "Policies for Karnataka: Historical Sites", kn: "ಕರ್ನಾಟಕದ ನೀತಿಗಳು: ಐತಿಹಾಸಿಕ ತಾಣಗಳು" },
    { en: "Policies for Karnataka: Natural Attractions", kn: "ಕರ್ನಾಟಕದ ನೀತಿಗಳು: ನೈಸರ್ಗಿಕ ಆಕರ್ಷಣೆಗಳು" },
    { en: "Policies for Karnataka: Wildlife Sanctuaries", kn: "ಕರ್ನಾಟಕದ ನೀತಿಗಳು: ವನ್ಯಜೀವಿ ಅಭಯಾರಣ್ಯಗಳು" },
    { en: "Policies for Karnataka: Beaches", kn: "ಕರ್ನಾಟಕದ ನೀತಿಗಳು: ಕಡಲತೀರಗಳು" },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const initialBotMessage: Message = {
      id: 'initial-language',
      sender: 'bot',
      text: 'Please select your preferred language:\n\n ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
      options: [Language.EN, Language.KN],
    };
    setMessages([initialBotMessage]);
  }, []);

  const processAndSendMessage = useCallback(async (text: string, image?: { file: File; preview: string }) => {
    if (!chatRef.current) return;
    setIsLoading(true);
    setShowQuickReplies(false);

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      images: image ? [image.preview] : undefined,
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      let imagePayload;
      if (image) {
        const base64Data = await fileToBase64(image.file);
        imagePayload = { base64Data, mimeType: image.file.type };
      }
      
      const responseText = await getChatResponse(chatRef.current, text, imagePayload);
      
      // Clean the response text to remove markdown code block fences before parsing.
      let cleanedText = responseText.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.slice(7).trim();
      }
      if (cleanedText.endsWith('```')) {
        cleanedText = cleanedText.slice(0, -3).trim();
      }

      const parsedResponse = JSON.parse(cleanedText);

      const botMessage: Message = {
        id: Date.now().toString() + '-bot',
        sender: 'bot',
        text: parsedResponse.text,
        images: parsedResponse.images || [],
      };
      setMessages(prev => [...prev, botMessage]);

      if (conversationStep < 2) {
          setConversationStep(step => step + 1);
          setShowQuickReplies(true);
      }

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: Date.now().toString() + '-error',
        sender: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setSelectedImage(null);
    }
  }, [conversationStep]);

  const handleLanguageSelect = (selectedLanguage: Language) => {
    setLanguage(selectedLanguage);
    const systemInstruction = `You are a helpful and friendly assistant for Karnataka Tourism, specializing in eco-tourism.
Your primary goal is to provide information that is **brief, clear, and concise**. Keep your answers short and sweet.
- All your responses must be in **${selectedLanguage}**.
- Your responses MUST be in a valid JSON format. The JSON object must have a "text" field, and an optional "images" field (an array of image URLs).
- Use markdown bullet points for lists to make information easy to digest. Add extra line breaks for spacing.
- **CRITICAL RULE**: When a user asks about a specific place in Karnataka (e.g., Hampi, Coorg, Mysore, a specific beach or wildlife sanctuary), your response is required to do two things:
    1. The "text" field should contain a **short and sweet** description of the place, followed by a **detailed and comprehensive explanation** of the relevant eco-tourism policies. This should include specific examples like:
        - Waste management rules (e.g., 'no plastic zones', designated disposal areas).
        - Community participation initiatives (e.g., promoting local guides, encouraging purchase of local handicrafts, homestay programs).
        - Conservation efforts for flora, fauna, and historical monuments.
        - Guidelines for tourists to minimize their impact (e.g., staying on marked trails, noise restrictions, responsible photography).
    2. The "images" field **MUST** contain at least one high-quality, beautiful image URL of that specific place. This is not optional.
- For general questions, provide brief explanations.
- **IMAGE USAGE**: When responding about a specific place, you MUST use the corresponding URL from the list below. If a place is not on the list, you can find a suitable, high-quality image.
  - Hampi: ${imageUrls.hampi}
  - Murudeshwara: ${imageUrls.murudeshwara}
  - Mysuru (Mysore): ${imageUrls.mysuru}
  - Badami: ${imageUrls.badami}
  - Aihole: ${imageUrls.aihole}
  - Pattadakallu: ${imageUrls.pattadakallu}
  - Belur: ${imageUrls.belur}
  - Nagarhole Wildlife Sanctuary: ${imageUrls.nagarahole}
  - Bhadra Wildlife Sanctuary: ${imageUrls.bhadra}
  - Jog Falls: ${imageUrls.jogfalls}
  - Gommateshwara (Shravanabelagola): ${imageUrls.gommateshwara}`;
    chatRef.current = createChat(systemInstruction);

    const welcomeText = selectedLanguage === Language.EN
      ? 'Thank you! I can now provide information on eco-tourism policies. What would you like to know first?'
      : 'ಧನ್ಯವಾದಗಳು! ನಾನು ಈಗ ಪರಿಸರ-ಪ್ರವಾಸೋದ್ಯಮ ನೀತಿಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ನೀಡಬಲ್ಲೆ. ನೀವು ಮೊದಲು ಏನನ್ನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?';

    const welcomeMessage: Message = {
      id: 'welcome',
      sender: 'bot',
      text: welcomeText,
    };
    
    setMessages(prev => [
      ...prev.filter(m => m.id !== 'initial-language'),
      { id: 'lang-selection', sender: 'user', text: selectedLanguage },
      welcomeMessage,
    ]);
    setShowQuickReplies(true);
  };

  const handleOptionSelect = (option: string) => {
    if (!language) return;

    const selectedTopic = topics.find(t => t.en === option || t.kn === option);
    if (selectedTopic) {
        const prompt = language === Language.EN ? selectedTopic.en : selectedTopic.kn;
        processAndSendMessage(prompt);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() && !selectedImage) return;
    processAndSendMessage(userInput, selectedImage ?? undefined);
    setUserInput('');
    setSelectedImage(null);
  };
  
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language === Language.KN ? 'kn-IN' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsRecording(false);
      }
    }
  }, [language]);
  
  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    setIsRecording(!isRecording);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage({ file, preview: URL.createObjectURL(file) });
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };
  
  const removeSelectedImage = () => {
    if(selectedImage?.preview) {
      URL.revokeObjectURL(selectedImage.preview);
    }
    setSelectedImage(null);
  }

  return (
    <div className="flex flex-col h-full bg-black/30 rounded-2xl shadow-2xl">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((message) => {
          const textContent = message.text.split('\n').map((line, i) => {
              if (line.trim() === '') {
                return <div key={i} className="h-3" />; // Creates a small vertical gap
              }
              const isPolicyItem = /^\s*[•*]/.test(line.trim());
              return (
                  <React.Fragment key={i}>
                      {isPolicyItem ? (
                          <div className="flex items-start gap-2.5 my-2">
                              <PolicyIcon />
                              <span>{line.replace(/^\s*[•*]\s*/, '')}</span>
                          </div>
                      ) : (
                          <p className="mb-3">{line}</p>
                      )}
                  </React.Fragment>
              );
          });

          return (
            <div key={message.id} className={`flex items-start gap-4 ${message.sender === 'user' ? 'justify-end' : ''}`}>
              {message.sender === 'bot' && <BotIcon />}
              <div className={`flex flex-col space-y-2 max-w-4xl ${message.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3 rounded-2xl shadow-md text-xl leading-relaxed ${
                  message.sender === 'user' ? 'bg-indigo-500 text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none'
                }`}>
                  {message.sender === 'bot' && message.images && message.images.length > 0 ? (
                    <div className="flex items-start gap-5">
                        <div className="flex-1">{textContent}</div>
                        <div className="w-96 flex-shrink-0">
                            {message.images.map((img, index) => (
                                <img
                                    key={index}
                                    src={img}
                                    alt="Eco-tourism site"
                                    className="rounded-lg shadow-xl w-full h-auto object-cover"
                                />
                            ))}
                        </div>
                    </div>
                  ) : (
                     <>
                      {textContent}
                      {message.images && message.images.length > 0 && (
                        <div className={`mt-4 ${message.sender === 'user' ? 'grid grid-cols-2 gap-2' : 'space-y-4'}`}>
                          {message.images.map((img, index) => (
                            <img
                              key={index}
                              src={img}
                              alt={message.sender === 'user' ? "User upload" : "Eco-tourism site"}
                              className="rounded-lg shadow-xl w-full h-auto object-cover"
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
                {message.options && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {message.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => language ? handleOptionSelect(option) : handleLanguageSelect(option as Language)}
                        className="px-4 py-2 bg-gray-700 text-gray-200 rounded-full hover:bg-gray-600 transition-colors duration-200"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {message.sender === 'user' && <UserIcon />}
            </div>
          );
        })}
        {isLoading && (
          <div className="flex items-start gap-4">
            <BotIcon />
            <div className="bg-gray-800 text-gray-200 rounded-2xl rounded-bl-none px-5 py-3 shadow-md">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

       {showQuickReplies && language && (
         <div className="p-4 sm:p-6 border-t border-white/10">
           <h3 className="mb-3 text-center text-gray-400 font-semibold">{language === Language.EN ? 'Or, select a topic to learn more:' : 'ಅಥವಾ, ಇನ್ನಷ್ಟು ತಿಳಿಯಲು ಒಂದು ವಿಷಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ:'}</h3>
            <div className="flex flex-wrap justify-center gap-2">
                {topics.map((topic, index) => (
                    <button
                        key={index}
                        onClick={() => handleOptionSelect(language === Language.EN ? topic.en : topic.kn)}
                        className="px-4 py-2 bg-gray-700/80 text-gray-200 rounded-full hover:bg-gray-600/80 backdrop-blur-sm transition-colors duration-200 text-sm"
                    >
                        {language === Language.EN ? topic.en : topic.kn}
                    </button>
                ))}
            </div>
         </div>
       )}

      {language && (
        <div className="p-4 sm:p-6 border-t border-white/10 bg-black/20">
            {selectedImage && (
              <div className="relative mb-2 w-32">
                <img src={selectedImage.preview} alt="Selected preview" className="w-32 h-32 object-cover rounded-md" />
                <button 
                  onClick={removeSelectedImage}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold text-sm"
                  aria-label="Remove image"
                >
                  &times;
                </button>
              </div>
            )}
          <form onSubmit={handleSendMessage} className="flex items-center gap-4">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <button type="button" onClick={handleFileSelect} className="p-2 text-gray-400 hover:text-white transition-colors">
                <PaperclipIcon />
            </button>
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={language === Language.EN ? 'Type your message or ask about a place...' : 'ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಸ್ಥಳದ ಬಗ್ಗೆ ಕೇಳಿ...'}
              className="flex-1 bg-gray-800/80 border-2 border-transparent focus:border-indigo-500 text-white placeholder-gray-400 rounded-full py-3 px-5 focus:outline-none focus:ring-0 transition-colors"
              disabled={isLoading}
            />
            <button
                type="button"
                onClick={toggleRecording}
                className={`p-2 transition-colors ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}
                disabled={isLoading}
                aria-label="Toggle voice recording"
            >
                <MicrophoneIcon />
            </button>
            <button
              type="submit"
              className="bg-indigo-600 text-white rounded-full p-3 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors"
              disabled={isLoading || (!userInput.trim() && !selectedImage)}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatScreen;