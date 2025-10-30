
import { useEffect } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import styles from '../styles/ChatComponent.module.css';

const SpeechRecognitionComponent = ({ setQuery }: { setQuery: (query: string) => void }) => {
  const {
    transcript,
    listening,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    // update parent query state whenever transcript changes
    setQuery(transcript);
  }, [transcript, setQuery]);

  if (!browserSupportsSpeechRecognition) {
    return <span>Browser doesn't support speech recognition.</span>;
  }

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      // continuous listening makes it easier for non-technical users
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  return (
    <div>
      <button onClick={toggleListening} className={styles.micButton} aria-label={listening ? 'Microphone listening' : 'Microphone off'}>
        {listening ? '🎤 Listening' : '🎙️ Tap to speak'}
      </button>
      <div className={styles.transcript} aria-live="polite">{transcript || 'Speak or tap the mic'}</div>
    </div>
  );
};

export default SpeechRecognitionComponent;