import React, { useState, useRef, useCallback } from 'react';
import { Modality } from '@google/genai';
import { getGenAIClient } from '../../services/genaiClient';
import { MicIcon, StopIcon, NoteIcon, ExportIcon } from './Icons';
import { encode } from './audioUtils';

const AudioTranscriber = () => {
  const [recordingState, setRecordingState] = useState('idle');
  const [transcript, setTranscript] = useState('');

  const sessionPromise = useRef(null);
  const mediaStream = useRef(null);
  const audioContext = useRef(null);
  const scriptProcessor = useRef(null);
  const mediaStreamSource = useRef(null);

  const stopRecording = useCallback(async () => {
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

    sessionPromise.current = null;
    setRecordingState('idle');
  }, []);

  const startRecording = async () => {
    setTranscript('');
    setRecordingState('recording');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone access is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStream.current = stream;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioContext.current = new AudioContextClass({ sampleRate: 16000 });

      const ai = getGenAIClient();
      sessionPromise.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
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
          onmessage: (message) => {
            if (message.serverContent?.inputTranscription) {
              setTranscript((prev) => prev + message.serverContent.inputTranscription.text);
            }
          },
          onerror: (error) => {
            console.error('Transcription error:', error);
            stopRecording();
          },
          onclose: () => {},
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
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'transcription.txt';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fin-card">
      <div className="fin-card-header">
        <div className="fin-card-title">
          <NoteIcon />
          <div>
            <h2>Quick Transcriber</h2>
            <p>Record voice notes and capture them as text.</p>
          </div>
        </div>
      </div>

      <div className="fin-transcriber">
        {recordingState === 'idle' ? (
          <button type="button" onClick={startRecording} className="fin-button primary round">
            <MicIcon size={6} />
            <span>Record</span>
          </button>
        ) : (
          <button type="button" onClick={stopRecording} className="fin-button danger round">
            <StopIcon size={6} />
            <span>Stop</span>
          </button>
        )}

        <div className="fin-transcript-box">
          <NoteIcon className="fin-transcript-icon" />
          <p className="fin-transcript-text">{transcript || (recordingState === 'recording' ? 'Listening…' : 'Your transcription will appear here.')}</p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!transcript.trim()}
          className="fin-button secondary"
        >
          <ExportIcon />
          <span>Export .txt</span>
        </button>
      </div>
    </div>
  );
};

export default AudioTranscriber;



