import React, { useState } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';

interface VoiceRecorderButtonProps {
  onStartRecording: () => void;
  onStopRecording: () => void;
  disabled?: boolean;
}

export const VoiceRecorderButton: React.FC<VoiceRecorderButtonProps> = ({
  onStartRecording,
  onStopRecording,
  disabled = false,
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      onStopRecording();
    } else {
      setIsRecording(true);
      onStartRecording();
    }
  };

  return (
    <Tooltip title={isRecording ? 'Stop recording' : 'Start voice input'}>
      <span>
        <IconButton
          onClick={handleToggleRecording}
          disabled={disabled}
          color={isRecording ? 'error' : 'primary'}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          sx={{
            transition: 'all 0.2s ease-in-out',
            ...(isRecording && {
              backgroundColor: 'rgba(211, 47, 47, 0.1)',
              '&:hover': {
                backgroundColor: 'rgba(211, 47, 47, 0.2)',
              },
            }),
          }}
        >
          {isRecording ? <StopIcon /> : <MicIcon />}
        </IconButton>
      </span>
    </Tooltip>
  );
};
