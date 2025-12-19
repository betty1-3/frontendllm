import { Home, Mic } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function Header() {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Browser support check
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event);
      setListening(false);
    };

   recognition.onresult = (event: any) => {
  const result = event.results[event.results.length - 1];

  if (!result.isFinal) return;

  const transcript = result[0].transcript.trim();
  if (!transcript) return;

  console.log('🎤 Voice Command:', transcript);

  sendTextToBackend(transcript);
};


    recognitionRef.current = recognition;
  }, []);
  const sendTextToBackend = async (text: string) => {
  try {
    const response = await fetch(
      'https://backendllm-uoeo.onrender.com/decide',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_command: text,
          ambient_temperature: 30,
          occupancy: false,
          ac_power: 'on',
          set_temperature: 22,
          total_current_load: 5.0,
          cumulative_energy: 14.2,
        }),
      }
    );

    if (!response.ok) {
      console.error('Backend error');
      return;
    }

    const data = await response.json();
    const actions = Array.isArray(data.actions) ? data.actions : [];

    const summary =
      actions.length === 0
        ? 'No action is needed right now.'
        : actions
            .map((a: any) => `${a.action.replace('_', ' ')} ${a.device}`)
            .join(', ');

    // 🔊 Speak response
    const utterance = new SpeechSynthesisUtterance(summary);
    speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Fetch error:', err);
  }
};


  const handleMicClick = () => {
    if (!recognitionRef.current) return;

    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Left */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <Home size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Smart Home</h1>
              <p className="text-xs text-gray-500">
                Automation & Energy Monitoring
              </p>
            </div>
          </div>

          {/* Mic Button */}
          <button
            onClick={handleMicClick}
            title="Voice Control"
            className={`
              p-3 rounded-full transition-all
              ${listening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-blue-600 text-white hover:bg-blue-700'}
            `}
          >
            <Mic size={20} />
          </button>

        </div>
      </div>
    </header>
  );
}

