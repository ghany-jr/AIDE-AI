
import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { MicIcon, StopIcon, SpinnerIcon, AudioWaveIcon } from './Icons';
import { encode, decode, decodeAudioData } from '../utils/audioUtils';

type ConversationState = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking';

interface Blob {
    data: string;
    mimeType: string;
}

const LiveConversation: React.FC = () => {
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [transcripts, setTranscripts] = useState<{ user: string; model: string }[]>([]);
  // Fix: Use a ref for accumulating transcript to avoid stale state, and state for live display.
  const [liveTranscript, setLiveTranscript] = useState({ user: '', model: '' });
  const currentTranscript = useRef({ user: '', model: '' });
  
  const sessionPromise = useRef<Promise<LiveSession> | null>(null);
  const mediaStream = useRef<MediaStream | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSource = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const outputAudioContext = useRef<AudioContext | null>(null);
  const audioQueue = useRef<{ buffer: AudioBuffer; startTime: number }[]>([]);
  const nextStartTime = useRef(0);
  const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopConversation = useCallback(async () => {
    if (sessionPromise.current) {
      try {
        const session = await sessionPromise.current;
        session.close();
      } catch (e) {
        console.error("Error closing session:", e);
      }
    }
    
    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach(track => track.stop());
      mediaStream.current = null;
    }

    if (scriptProcessor.current) {
      scriptProcessor.current.disconnect();
      scriptProcessor.current = null;
    }
    if (mediaStreamSource.current) {
      mediaStreamSource.current.disconnect();
      mediaStreamSource.current = null;
    }
    if (audioContext.current?.state !== 'closed') {
      await audioContext.current?.close();
    }

    audioSources.current.forEach(source => source.stop());
    audioSources.current.clear();
    nextStartTime.current = 0;
    audioQueue.current = [];
    if (outputAudioContext.current?.state !== 'closed') {
        await outputAudioContext.current?.close();
    }
    
    setConversationState('idle');
    sessionPromise.current = null;
  }, []);
  
  const startConversation = async () => {
    setConversationState('connecting');
    // Fix: Reset both the ref and the live display state.
    currentTranscript.current = { user: '', model: '' };
    setLiveTranscript({ user: '', model: '' });
    setTranscripts([]);

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStream.current = stream;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

        sessionPromise.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                systemInstruction: "You are FinCoach, an AI money mentor. Keep your answers conversational and concise.",
                inputAudioTranscription: {},
                outputAudioTranscription: {},
            },
            callbacks: {
                onopen: () => {
                    setConversationState('listening');
                    const source = audioContext.current!.createMediaStreamSource(stream);
                    mediaStreamSource.current = source;
                    const processor = audioContext.current!.createScriptProcessor(4096, 1, 1);
                    scriptProcessor.current = processor;
                    
                    processor.onaudioprocess = (e) => {
                        const inputData = e.inputBuffer.getChannelData(0);
                        // Fix: Replaced inefficient .map with a for loop for performance and to align with guidelines.
                        const l = inputData.length;
                        const int16 = new Int16Array(l);
                        for (let i = 0; i < l; i++) {
                            int16[i] = inputData[i] * 32768;
                        }
                        const pcmBlob: Blob = {
                            data: encode(new Uint8Array(int16.buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        if (sessionPromise.current) {
                           sessionPromise.current.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                        }
                    };
                    source.connect(processor);
                    processor.connect(audioContext.current!.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    // Fix: Use ref for accumulation and state for live display to prevent stale state.
                    if (message.serverContent?.inputTranscription) {
                        const text = message.serverContent.inputTranscription.text;
                        currentTranscript.current.user += text;
                        setLiveTranscript({ ...currentTranscript.current });
                    }
                    if (message.serverContent?.outputTranscription) {
                        const text = message.serverContent.outputTranscription.text;
                        currentTranscript.current.model += text;
                        setLiveTranscript({ ...currentTranscript.current });
                    }
                    if (message.serverContent?.turnComplete) {
                        const fullTurn = { ...currentTranscript.current };
                        setTranscripts(prev => [...prev, fullTurn]);
                        currentTranscript.current = { user: '', model: '' };
                        setLiveTranscript({ user: '', model: '' });
                    }

                    const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (audioData) {
                        const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext.current!, 24000, 1);
                        const source = outputAudioContext.current!.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(outputAudioContext.current!.destination);
                        
                        const startTime = Math.max(nextStartTime.current, outputAudioContext.current!.currentTime);
                        source.start(startTime);
                        nextStartTime.current = startTime + audioBuffer.duration;
                        audioSources.current.add(source);
                        source.onended = () => audioSources.current.delete(source);
                    }
                },
                onerror: (e) => {
                    console.error('Live session error:', e);
                    stopConversation();
                },
                onclose: () => {
                   // stopConversation(); // It might be too abrupt to stop everything on close.
                },
            },
        });
    } catch (error) {
        console.error('Failed to start conversation:', error);
        setConversationState('idle');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 h-full">
      <div className="w-full max-w-2xl text-center">
        <h2 className="text-xl font-semibold mb-2">Live Conversation with FinCoach</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
          Press the button and start speaking. The AI will listen and respond in real-time.
        </p>
        
        {conversationState === 'idle' ? (
          <button onClick={startConversation} className="bg-emerald-500 text-white rounded-full p-6 hover:bg-emerald-600 transition-all duration-300 shadow-lg">
            <MicIcon size={8} />
          </button>
        ) : (
          <button onClick={stopConversation} className="bg-red-500 text-white rounded-full p-6 hover:bg-red-600 transition-all duration-300 shadow-lg animate-pulse">
            <StopIcon size={8} />
          </button>
        )}

        <div className="mt-6 text-lg font-medium text-gray-700 dark:text-gray-300 capitalize">
          {conversationState === 'connecting' ? <SpinnerIcon /> : null}
          {conversationState === 'listening' ? <div className="flex justify-center items-center"><AudioWaveIcon /> Listening...</div> : null}
          {conversationState !== 'connecting' && conversationState !== 'listening' ? conversationState : ''}
        </div>

        <div className="mt-4 w-full h-64 overflow-y-auto bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-left text-sm space-y-2">
            {transcripts.map((t, i) => (
                <div key={i}>
                    <p><strong className="text-emerald-500">You:</strong> {t.user}</p>
                    <p><strong className="text-blue-500">FinCoach:</strong> {t.model}</p>
                </div>
            ))}
             {/* Fix: Display the live transcript from state. */}
             {(liveTranscript.user || liveTranscript.model) && (
                 <div>
                    {liveTranscript.user && <p><strong className="text-emerald-500">You:</strong> {liveTranscript.user}</p>}
                    {liveTranscript.model && <p><strong className="text-blue-500">FinCoach:</strong> {liveTranscript.model}</p>}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default LiveConversation;
