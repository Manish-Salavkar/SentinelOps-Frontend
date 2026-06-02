import React from 'react';
import { Box, Typography, Tooltip, Divider } from '@mui/material';
import StatusIndicator from './StatusIndicator';

const SPathPipeline = ({ steps }) => {
  const itemsPerRow = 5; 
  const rowHeight = 130; 
  const beadSize = 32;

  const chunks = [];
  for (let i = 0; i < steps.length; i += itemsPerRow) {
    chunks.push(steps.slice(i, i + itemsPerRow));
  }

  const formatTime = (timeString) => timeString ? new Date(timeString).toLocaleTimeString() : '--:--:--';

  return (
    <Box sx={{ width: '100%', py: 4, px: { xs: 2, md: 6 } }}>
      {chunks.map((row, rowIndex) => {
        const isEven = rowIndex % 2 === 0;
        const isLastRow = rowIndex === chunks.length - 1;

        const paddedRow = [...row];
        while (paddedRow.length < itemsPerRow) {
          paddedRow.push({ isPlaceholder: true });
        }

        const lastRealStep = row[row.length - 1];
        let uTurnColor = 'divider';
        if (lastRealStep?.status === 'completed') {
          uTurnColor = lastRealStep.conclusion === 'success' ? 'success.main' : 'error.main';
        }

        const colCenterOffset = `${100 / (itemsPerRow * 2)}%`;

        return (
          <Box key={`row-${rowIndex}`} sx={{ position: 'relative', height: rowHeight, width: '100%' }}>
            <Box sx={{ display: 'flex', flexDirection: isEven ? 'row' : 'row-reverse', width: '100%', height: '100%' }}>
              {paddedRow.map((step, colIndex) => {
                const isLastInRow = colIndex === itemsPerRow - 1;
                const isNextPlaceholder = paddedRow[colIndex + 1]?.isPlaceholder;

                if (step.isPlaceholder) {
                  return <Box key={`ph-${colIndex}`} sx={{ flex: 1 }} />;
                }

                let lineOutColor = 'divider';
                if (step.status === 'completed') {
                  lineOutColor = step.conclusion === 'success' ? 'success.main' : 'error.main';
                }

                const tooltipContent = (
                  <Box sx={{ p: 1, minWidth: 150 }}>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>{step.name}</Typography>
                    <Typography variant="body2"><strong>Status:</strong> {step.status}</Typography>
                    <Typography variant="body2"><strong>Conclusion:</strong> {step.conclusion || 'N/A'}</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="body2"><strong>Start:</strong> {formatTime(step.started_at)}</Typography>
                    <Typography variant="body2"><strong>End:</strong> {formatTime(step.completed_at)}</Typography>
                  </Box>
                );

                return (
                  <Box key={step.name || colIndex} sx={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    
                    {!isLastInRow && !isNextPlaceholder && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: beadSize / 2 - 1.5,
                          [isEven ? 'left' : 'right']: '50%',
                          width: '100%',
                          height: 3,
                          bgcolor: lineOutColor,
                          zIndex: 1,
                          transition: 'background-color 0.4s ease'
                        }}
                      />
                    )}

                    <Tooltip title={tooltipContent} arrow placement="top">
                      <Box sx={{ zIndex: 2, bgcolor: 'background.paper', borderRadius: '50%', cursor: 'pointer', display: 'inline-flex' }}>
                        <StatusIndicator status={step.status} conclusion={step.conclusion} size={beadSize} />
                      </Box>
                    </Tooltip>

                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      align="center"
                      sx={{ 
                        mt: 1, px: 1, wordWrap: 'break-word', maxWidth: '95%',
                        fontWeight: step.status === 'in_progress' ? 'bold' : 'normal' 
                      }}
                    >
                      {step.name}
                    </Typography>
                  </Box>
                );
              })}
            </Box>

            {!isLastRow && (
              <Box
                sx={{
                  position: 'absolute',
                  top: beadSize / 2 - 1.5,
                  ...(isEven ? {
                    left: `calc(100% - ${colCenterOffset})`,
                    borderTopRightRadius: 24, borderBottomRightRadius: 24,
                    borderLeft: 'none', borderRight: '3px solid',
                  } : {
                    right: `calc(100% - ${colCenterOffset})`,
                    borderTopLeftRadius: 24, borderBottomLeftRadius: 24,
                    borderRight: 'none', borderLeft: '3px solid',
                  }),
                  width: 40, height: rowHeight,
                  borderTop: '3px solid', borderBottom: '3px solid',
                  borderColor: uTurnColor, zIndex: 1, transition: 'border-color 0.4s ease',
                }}
              />
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default SPathPipeline;