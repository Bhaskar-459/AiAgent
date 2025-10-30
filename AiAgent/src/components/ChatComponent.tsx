import { useState } from "react";
import styles from '../styles/ChatComponent.module.css';
import SpeechRecognitionComponent from './SpeechRecognitionComponent';

const AiAnswerComponent = ({ response }: { response: string }) => {
    return (
        <div className={styles.aiAnswer}>
            <h2 className={styles.title}>AI Assistant</h2>
            <div className={styles.responseContainer}>
                <p className={styles.responseText}>{response || "Ask me anything and I'll help you!"}</p>
            </div>
        </div>
    );
};

const ChatBotComponent = () => {
    const [response, setResponse] = useState<string>("");
    const [query, setQuery] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
    // autoPlay kept enabled by default for lowest-friction experience
    const autoPlay = true;

    const sendRequest = async () => {
        if (!query.trim()) return;
        
        setIsLoading(true);
        setResponse("");

        try {
            const apiKey = import.meta.env.VITE_GOOGLE_GENAI_API_KEY;
            if (!apiKey) {
                setResponse("Missing API key. Set VITE_GOOGLE_GENAI_API_KEY in your environment.");
                return;
            }

            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-goog-api-key": apiKey,
                    },
                    body: JSON.stringify({
                        contents: [
                            {
                                parts: [
                                    {
                                        text: query,
                                    },
                                ],
                            },
                        ],
                    }),
                }
            );

            if (!res.ok) {
               console.error("API request failed with status:", res.status);
                return;
            }

            const data = await res.json();

            let textResult = "";

            textResult = data?.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!textResult) textResult = "No text result found in API response.";

            setResponse(textResult);
            // Auto-play the response if enabled and browser supports speech synthesis
            if (autoPlay && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                speakText(textResult);
            }
        } catch (error) {
            setResponse("Request failed: " + String(error));
        } finally {
            setIsLoading(false);
        }
    };

    // Speak text using the Web Speech API
    const speakText = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        // Optionally set voice / lang here. Keep default to match browser settings.
        utterance.lang = 'en-US';

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    const stopSpeaking = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const handleSendClick = () => {
        sendRequest();
    };


    // no separate clear UI to keep interface simple for non-technical users

    return (
        <div className={styles.chatBotContainer}>
            <AiAnswerComponent response={response} />
            
            <div className={styles.inputContainer}>
                <SpeechRecognitionComponent setQuery={setQuery} />
                <button 
                    onClick={handleSendClick} 
                    className={styles.sendButton}
                    disabled={isLoading || !query.trim()}
                >
                    {isLoading ? 'Sending...' : 'Send'}
                </button>
            </div>
            
            {isLoading && (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <span>Thinking...</span>
                </div>
            )}

            {/* Play controls for the AI response */}
            {response && (
                <div className={styles.playControls}>
                    <button onClick={() => speakText(response)} disabled={isSpeaking} className={styles.sendButton}>
                        {isSpeaking ? 'Speaking...' : 'Play'}
                    </button>
                    <button onClick={stopSpeaking} disabled={!isSpeaking} className={styles.clearButton}>
                        Stop
                    </button>
                </div>
            )}
        </div>
    );
};

export default ChatBotComponent;