import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Divider } from '@mui/material';
import StatusIndicator from './StatusIndicator';

const SummaryCard = ({ job }) => {
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card elevation={3} sx={{ borderRadius: 2, height: '100%', width: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2 }}>
        <StatusIndicator status={job.status} conclusion={job.conclusion} size={32} />
        <Typography variant="h6" fontWeight="bold" noWrap>
          {job.workflow_name}
        </Typography>
      </Box>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block">RUN ID</Typography>
          <Typography variant="body2" fontWeight="500">{job.run_id}</Typography>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block">STATUS</Typography>
          <Chip 
            size="small" 
            label={(job?.status || 'UNKNOWN').toUpperCase()}
            color={job.status === 'in_progress' ? 'primary' : 'default'}
            sx={{ mt: 0.5 }}
          />
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block">CONCLUSION</Typography>
          <Chip 
            size="small" 
            label={(job.conclusion || 'PENDING').toUpperCase()} 
            color={job.conclusion === 'success' ? 'success' : job.conclusion === 'failure' ? 'error' : 'warning'}
            sx={{ mt: 0.5 }}
          />
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block">STARTED AT</Typography>
          <Typography variant="body2">{formatDateTime(job.started_at || job.created_at)}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary" display="block">FINISHED AT</Typography>
          <Typography variant="body2">{formatDateTime(job.completed_at)}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;