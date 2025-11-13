
import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { MicIcon, StopIcon, NoteIcon, ExportIcon } from './Icons';
import { encode } from '../utils/audioUtils';

type RecordingState = 'idle' | 'recording';

interface Blob {
    data: string;
    mimeType: string;
}

const AudioTranscriber: React.FC = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [transcript, setTranscript] = useState('');
  
  const sessionPromise = useRef<Promise<LiveSession> | null>(null);
  const mediaStream = useRef<MediaStream | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSource = useRef<MediaStreamAudioSourceNode | null>(null);

  const stopRecording = useCallback(async () => {
    if (sessionPromise.current) {
        try {
            const session = await sessionPromise.current;
            session.close();
        } catch(e) { console.error("Error closing session: ", e)}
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
    
    setRecordingState('idle');
    sessionPromise.current = null;
  }, []);

  const startRecording = async () => {
    setTranscript('');
    setRecordingState('recording');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStream.current = stream;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

        sessionPromise.current = ai.live.connect({
            // Fix: Use the correct model for the Live API.
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                // We don't need audio response, but API requires a modality. Using AUDIO as it's the context.
                responseModalities: [Modality.AUDIO], 
                inputAudioTranscription: {},
            },
            callbacks: {
                onopen: () => {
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
                onmessage: (message: LiveServerMessage) => {
                    if (message.serverContent?.inputTranscription) {
                        setTranscript(prev => prev + message.serverContent!.inputTranscription!.text);
                    }
                },
                onerror: (e) => {
                    console.error('Transcription error:', e);
                    stopRecording();
                },
                onclose: () => {
                    // Clean up handled in stopRecording
                },
            },
        });
    } catch (error) {
        console.error('Failed to start recording:', error);
        setRecordingState('idle');
    }
  };

  const handleExport = () => {
    if (!transcript.trim()) return;

    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transcription.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 flex flex-col items-center">
        <h2 className="text-xl font-semibold mb-2 text-center">Quick Transcriber</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm text-center max-w-md">
            Need to jot something down? Just say it. Press record, speak your mind, and see the text appear below.
        </p>

        {recordingState === 'idle' ? (
          <button onClick={startRecording} className="bg-emerald-500 text-white rounded-full p-6 hover:bg-emerald-600 transition-all duration-300 shadow-lg flex flex-col items-center">
            <MicIcon size={6} />
            <span className="text-xs mt-1">Record</span>
          </button>
        ) : (
          <button onClick={stopRecording} className="bg-red-500 text-white rounded-full p-6 hover:bg-red-600 transition-all duration-300 shadow-lg animate-pulse flex flex-col items-center">
            <StopIcon size={6} />
             <span className="text-xs mt-1">Stop</span>
          </button>
        )}

        <div className="w-full max-w-2xl mt-6">
            <div className="w-full h-48 bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-sm relative overflow-y-auto">
                <NoteIcon className="absolute top-3 right-3 text-gray-300 dark:text-gray-500" />
                <p className="whitespace-pre-wrap">{transcript}</p>
                {recordingState === 'recording' && !transcript && (
                    <p className="text-gray-400">Listening...</p>
                )}
            </div>
            <div className="w-full max-w-2xl mt-4">
                <button
                    onClick={handleExport}
                    disabled={!transcript.trim()}
                    className="w-full flex items-center justify-center py-3 px-4 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    aria-label="Export transcript as text file"
                >
                    <ExportIcon />
                    <span className="ml-2">Export as .txt</span>
                </button>
            </div>
        </div>
    </div>
  );
};

export default AudioTranscriber;
