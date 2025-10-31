
export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  images?: string[];
  options?: string[];
  isWaiting?: boolean;
}

export enum Language {
  EN = 'English',
  KN = 'Kannada',
}
