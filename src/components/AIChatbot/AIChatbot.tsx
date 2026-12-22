import React, { useState, useRef, useEffect } from 'react';
import type { Message, VoiceResponse } from '../../types/chat';
import { userChat, userImageChat, userVoiceChat } from "../../services/userService";
import styles from './AIChatbot.module.css';
import { useTranslation } from 'react-i18next';
import { VoiceRecorderButton } from '../VoiceRecorderButton/VoiceRecorderButton';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CloseIcon from '@mui/icons-material/Close';
import Avatar from '@mui/material/Avatar';
import aiChatbotImg from "../../assets/images/chatBotImg.png";
import { useRoleStore } from '../../store/store';

export const AIChatbot: React.FC = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'user',
      type: 'received',
      text: t('chatbot.welcomeMessage'),
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState("Ready to listen");
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const profileImage = useRoleStore((state) => state.profilePhoto)
  const userImage = `http://localhost:3008/uploads/profiles/${profileImage}`;

  const [sessionId] = useState(() => {
    const existing = sessionStorage.getItem("voice-session");

    if (existing) return existing;

    const id = crypto.randomUUID();
    sessionStorage.setItem("voice-session", id);
    return id;
  });

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);


  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }

      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    const openChatbot = () => setIsOpen(true);
    window.addEventListener("open-ai-chatbot", openChatbot);
    return () => window.removeEventListener("open-ai-chatbot", openChatbot);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !widgetRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  // Auto-scroll to the latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    // Reset input value so the same file can be selected again if removed
    e.target.value = '';
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const startRecording = async () => {
    try {
      setError("");

      if (!navigator.mediaDevices?.getUserMedia ||
        !window.MediaRecorder) {
        throw new Error("Microphone recording is not supported.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;

      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4"
      ].find(type => MediaRecorder.isTypeSupported(type));

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType
        });

        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;

        if (!blob.size) {
          setStatus("No audio recorded");
          return;
        }

        await sendAudio(blob);
      };

      recorder.start();

      setRecording(true);
      setStatus("Listening... Speak now");

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Microphone error"
      );
      setStatus("Unable to start recording");

      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      setRecording(false);
      setStatus("Processing your question...");
    }
  };

  const sendAudio = async (blob: Blob) => {
    setIsLoading(true);
    setStatus("Converting voice to text...");

    try {
      const formData = new FormData();

      const extension = blob.type.includes("mp4")
        ? "mp4"
        : "webm";

      formData.append(
        "audio",
        blob,
        `recording.${extension}`
      );

      formData.append("sessionId", sessionId);

      selectedFile && formData.append("image", selectedFile);

      const response = await userVoiceChat(formData);

      const data: VoiceResponse = response;

      if (!response.success) {
        throw new Error(data.error || "Request failed");
      }

      const aiTranscriptMessage: Message = {
        id: crypto.randomUUID(),
        sender: 'user',
        text: data.transcript,
        type: 'sending',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiTranscriptMessage]);

      const aiAnswerMessage: Message = {
        id: crypto.randomUUID(),
        sender: 'user',
        text: data.reply,
        type: 'received',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiAnswerMessage]);

      setStatus("Answer generated successfully");

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setStatus("Request failed");

    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: input.trim(),
      type: 'sending',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Direct integration into Maya's API architecture
      let response;
      if (selectedFile) {
        const formData = new FormData();
        formData.append("image", selectedFile);
        formData.append("message", userMessage.text);        
        
        response = await userImageChat(formData);

      } else {
        response = await userChat({
          messages: [
            {
              role: "user",
              content: userMessage.text
            }
          ]
        });

      }
        const aiMessage: Message = {
          id: crypto.randomUUID(),
          sender: 'user',
          text: response.reply,
          type: 'received',
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMessage]);
        handleRemoveImage();
      
    } catch (error) {
      console.error('Error communicating with AI API:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender: 'user',
          text: t('chatbot.connectionError'),
          type: 'received',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div ref={widgetRef} className={styles.widget}>
      {isOpen ? (
        <section className={styles.panel} aria-label="Chat assistant">
          <header className={styles.header}>
            <div className={styles.heading}>
              <span className={styles.statusDot} aria-hidden="true" />
              <div>
                <div className={styles.title}>{t('chatbot.chatAssistant')}</div>
                <div className={styles.subtitle}>{t('chatbot.helpMessage')}</div>
              </div>
            </div>
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsOpen(false)}
              aria-label="Close Chat assistant"
              title={t('chatbot.close')}
            >
              <svg viewBox="0 0 24 24" className={styles.launcherIcon} aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          <div className={styles.messageList} aria-live="polite">
            {messages.map((msg) => (
              <div className={styles.imgWithTextbox} key={msg.id}>
                {msg.type === 'received' && (
                  <Avatar
                    src={aiChatbotImg || undefined}
                    sx={{
                      width: 30,
                      height: 40,
                      margin: "0 auto",
                    }}
                  />)}
                <div className={`${styles.messageRow} ${msg.type === 'sending' ? styles.userRow : styles.receiverRow}`}>
                  <div className={`${styles.message} ${msg.type === 'sending' ? styles.senderTextbox : styles.receiverTextbox}`}>
                    {msg.text}
                  </div>
                </div>
                {msg.type === 'sending' && (
                  <Avatar
                    src={userImage}
                    sx={{
                      width: 30,
                      height: 30,
                      margin: "0 auto",
                    }}
                  />)}
              </div>
            ))}
            {isLoading && <div className={styles.typing}>{t('chatbot.AITyping')}</div>}
            <div ref={chatEndRef} />
            {/* <div className={styles.status}>
              {recording ? "🔴 " : ''}
              {isLoading ? "Processing..." : ''}
            </div> */}
          </div>

          {previewUrl && selectedFile && (
            <Box
              sx={{
                px: 2,
                py: 1,
                bgcolor: 'grey.100',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Box
                component="img"
                src={previewUrl}
                alt="Preview"
                sx={{ width: 48, height: 48, borderRadius: 1, objectFit: 'cover' }}
              />
              <Chip
                label={selectedFile.name}
                size="small"
                onDelete={handleRemoveImage}
                deleteIcon={<CloseIcon />}
                sx={{ maxWidth: 260 }}
              />
            </Box>
          )}

          <form onSubmit={handleSend} className={styles.form}>
            <input
              type="file"
              accept="image/*"
              hidden
              ref={fileInputRef}
              onChange={handleImageChange}
            />

            <IconButton
              color="primary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Upload image"
            >
              <AddPhotoAlternateIcon />
            </IconButton>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.AskAI')}
                disabled={isLoading}
                className={styles.input}
                aria-label="Message User"
              />
              <VoiceRecorderButton
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={styles.sendButton}
              aria-label="Send message"
              title={t('chatbot.send')}
            >
              <svg viewBox="0 0 24 24" className={styles.sendIcon} aria-hidden="true">
                <path d="M3 11.5 21 3l-6.5 18-3.1-7.4L3 11.5Zm8.4 2.1L21 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          className={styles.launcher}
          onClick={() => setIsOpen(true)}
          aria-label="Open Chat assistant"
          title={t('chatbot.chatAssistant')}
        >
          <svg viewBox="0 0 24 24" className={styles.launcherIcon} aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.7A2.5 2.5 0 0 1 4 13.5v-8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M8 8h8M8 11.5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>{t('chatbot.askAnything')}</span>
        </button>
      )}
    </div>
  );
};
