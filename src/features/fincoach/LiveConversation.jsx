import React, { useState, useRef, useCallback } from 'react';
import { Modality } from '@google/genai';
import { getGenAIClient } from '../../services/genaiClient';
import { MicIcon, StopIcon, SpinnerIcon, AudioWaveIcon } from './Icons';
import { encode, decode, decodeAudioData } from './audioUtils';

const LiveConversation = () => {
  const [conversationState, setConversationState] = useState('idle');
  const [transcripts, setTranscripts] = useState([]);
  const [liveTranscript, setLiveTranscript] = useState({ user: '', model: '' });

  const currentTranscript = useRef({ user: '', model: '' });
  const sessionPromise = useRef(null);
  const mediaStream = useRef(null);
  const audioContext = useRef(null);
  const scriptProcessor = useRef(null);
  const mediaStreamSource = useRef(null);
  const outputAudioContext = useRef(null);
  const audioSources = useRef(new Set());
  const nextStartTime = useRef(0);

  const stopConversation = useCallback(async () => {
    if (sessionPromise.current) {
      try {
        const session = await sessionPromise.current;
        session.close();
      } catch (error) {
        console.error('Error closing session:', error);
      }
    }

    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach((track) => track.stop());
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

    if (audioContext.current && audioContext.current.state !== 'closed') {
      await audioContext.current.close();
    }

    audioSources.current.forEach((source) => source.stop());
    audioSources.current.clear();
    nextStartTime.current = 0;

    if (outputAudioContext.current && outputAudioContext.current.state !== 'closed') {
      await outputAudioContext.current.close();
    }

    sessionPromise.current = null;
    setConversationState('idle');
  }, []);

  const startConversation = async () => {
    setConversationState('connecting');
    currentTranscript.current = { user: '', model: '' };
    setLiveTranscript({ user: '', model: '' });
    setTranscripts([]);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone access is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStream.current = stream;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioContext.current = new AudioContextClass({ sampleRate: 16000 });
      outputAudioContext.current = new AudioContextClass({ sampleRate: 24000 });

      const ai = getGenAIClient();
      sessionPromise.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are FinCoach, an AI money mentor. Keep your answers conversational and concise.',
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setConversationState('listening');
            const source = audioContext.current.createMediaStreamSource(stream);
            mediaStreamSource.current = source;
            const processor = audioContext.current.createScriptProcessor(4096, 1, 1);
            scriptProcessor.current = processor;

            processor.onaudioprocess = (event) => {
              const inputData = event.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i += 1) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              if (sessionPromise.current) {
                sessionPromise.current.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
              }
            };

            source.connect(processor);
            processor.connect(audioContext.current.destination);
          },
          onmessage: async (message) => {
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
              setTranscripts((prev) => [...prev, { ...currentTranscript.current }]);
              currentTranscript.current = { user: '', model: '' };
              setLiveTranscript({ user: '', model: '' });
            }

            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContext.current) {
              const audioBuffer = await decodeAudioData(
                decode(audioData),
                outputAudioContext.current,
                24000,
                1,
              );
              const source = outputAudioContext.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAudioContext.current.destination);
              const startTime = Math.max(nextStartTime.current, outputAudioContext.current.currentTime);
              source.start(startTime);
              nextStartTime.current = startTime + audioBuffer.duration;
              audioSources.current.add(source);
              source.onended = () => audioSources.current.delete(source);
            }
          },
          onerror: (error) => {
            console.error('Live session error:', error);
            stopConversation();
          },
          onclose: () => {},
        },
      });
    } catch (error) {
      console.error('Failed to start conversation:', error);
      setConversationState('idle');
    }
  };

  const renderStateLabel = () => {
    if (conversationState === 'connecting') {
      return (
        <div className="fin-state">
          <SpinnerIcon />
          <span>Connecting…</span>
        </div>
      );
    }
    if (conversationState === 'listening') {
      return (
        <div className="fin-state">
          <AudioWaveIcon />
          <span>Listening…</span>
        </div>
      );
    }
    if (conversationState === 'speaking') {
      return 'Speaking…';
    }
    if (conversationState === 'processing') {
      return 'Processing…';
    }
    return null;
  };

  return (
    <div className="fin-card">
      <div className="fin-card-header">
        <div className="fin-card-title">
          <MicIcon />
          <div>
            <h2>Live Conversation</h2>
            <p>Speak with FinCoach in real time.</p>
          </div>
        </div>
      </div>

      <div className="fin-live">
        {conversationState === 'idle' ? (
          <button type="button" onClick={startConversation} className="fin-button primary round">
            <MicIcon size={8} />
            <span>Start</span>
          </button>
        ) : (
          <button type="button" onClick={stopConversation} className="fin-button danger round">
            <StopIcon size={8} />
            <span>Stop</span>
          </button>
        )}

        <div className="fin-live-state">{renderStateLabel()}</div>

        <div className="fin-transcript">
          {transcripts.map((entry, index) => (
            <div key={`turn-${index}`} className="fin-transcript-turn">
              <p><strong>You:</strong> {entry.user}</p>
              <p><strong>FinCoach:</strong> {entry.model}</p>
            </div>
          ))}
          {(liveTranscript.user || liveTranscript.model) && (
            <div className="fin-transcript-turn live">
              {liveTranscript.user && (
                <p>
                  <strong>You:</strong> {liveTranscript.user}
                </p>
              )}
              {liveTranscript.model && (
                <p>
                  <strong>FinCoach:</strong> {liveTranscript.model}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveConversation;



