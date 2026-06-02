import React from 'react';
import { Box, CircularProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

const StatusIndicator = ({ status, conclusion, size = 32 }) => {
  if (status === 'in_progress') {
    return (
      <Box sx={{ position: 'relative', display: 'inline-flex', width: size, height: size }}>
        <CircularProgress size={size} thickness={4} />
        <Box
          sx={{
            top: 0, left: 0, bottom: 0, right: 0,
            position: 'absolute',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Box sx={{ width: size * 0.35, height: size * 0.35, borderRadius: '50%', bgcolor: 'primary.main' }} />
        </Box>
      </Box>
    );
  }

  if (status === 'completed') {
    if (conclusion === 'success') return <CheckCircleIcon color="success" sx={{ fontSize: size }} />;
    if (conclusion === 'failure') return <CancelIcon color="error" sx={{ fontSize: size }} />;
    return <CheckCircleIcon color="disabled" sx={{ fontSize: size }} />;
  }

  // Pending / Queued
  return <RadioButtonUncheckedIcon color="warning" sx={{ fontSize: size }} />;
};

export default StatusIndicator;