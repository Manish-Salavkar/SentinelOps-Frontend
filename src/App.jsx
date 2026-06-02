import React, { useState, useEffect } from 'react';
import { Container, Card, Typography, Box, Grid, CircularProgress, Button } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { config } from './config/env';
import Navbar from './components/Navbar';
import SummaryCard from './components/SummaryCard';
import SPathPipeline from './components/SPathPipeline';
import RunDetails from './components/RunDetails';

const App = () => {
  const [pipelineData, setPipelineData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  
  const [detailedRun, setDetailedRun] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Track whether we are viewing a live WS run or a clicked historical run
  const [isHistoricalView, setIsHistoricalView] = useState(false);

  useEffect(() => {
    
    const ws = new WebSocket(config.WEBSOCKET_URL);

    ws.onopen = () => setConnectionStatus('Connected');
    ws.onclose = () => setConnectionStatus('Disconnected');
    ws.onerror = (error) => {
      console.error('WebSocket Error:', error);
      setConnectionStatus('Error connecting');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setPipelineData(data);
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    return () => ws.close();
  }, []);

  const handleSelectRun = async (runId) => {
    setLoadingDetails(true);
    setIsHistoricalView(true);
    setDetailedRun(null); 

    try {
      const response = await fetch(`${config.API_RUNS_URL}/${runId}`);
      if (!response.ok) throw new Error('Failed to fetch run details');
      
      const data = await response.json();
      setDetailedRun(data);
    } catch (error) {
      console.error('Error fetching detailed run:', error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const liveJob = pipelineData?.jobs?.[0];

  // Auto-Trigger RunDetails when live pipeline completes
  useEffect(() => {
    if (liveJob && liveJob.status === 'completed') {
      if (!detailedRun || detailedRun.run_id !== liveJob.run_id) {
        // Switch to historical view to show the full analysis once complete
        handleSelectRun(liveJob.run_id);
      }
    }
  }, [liveJob?.status, liveJob?.run_id, detailedRun?.run_id]);

  // Determine what job data to show in the Top Dashboard Cards
  let displayJob = null;

  if (isHistoricalView && detailedRun) {
    const wr = detailedRun.github?.data?.workflow_run;
    
    // Safely extract the new root-level jobs data
    const historicalJobsData = detailedRun.jobs;
    let historicalSteps = [];
    let jobName = 'Historical Job';

    // Handle if the backend returns it as an object (as shown in your JSON) or an array
    if (Array.isArray(historicalJobsData)) {
      historicalSteps = historicalJobsData[0]?.steps || [];
      jobName = historicalJobsData[0]?.name || jobName;
    } else if (historicalJobsData) {
      historicalSteps = historicalJobsData.steps || [];
      jobName = historicalJobsData.name || jobName;
    }

    displayJob = {
      run_id: detailedRun.run_id,
      workflow_name: wr?.name || historicalJobsData?.workflow_name || 'Historical Workflow',
      name: jobName, 
      head_branch: wr?.head_branch || historicalJobsData?.head_branch,
      status: wr?.status || historicalJobsData?.status || 'completed',
      conclusion: wr?.conclusion || historicalJobsData?.conclusion,
      started_at: wr?.run_started_at || historicalJobsData?.started_at,
      completed_at: wr?.updated_at || historicalJobsData?.completed_at,
      steps: historicalSteps
    };
  } else {
    displayJob = liveJob;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 8 }}>
      
      <Navbar connectionStatus={connectionStatus} onSelectRun={handleSelectRun} />

      <Container maxWidth={false} sx={{ py: 4 }}>
        
        {/* State Banner: Let the user easily return to the Live WebSocket view */}
        {isHistoricalView && (
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<PlayArrowIcon />}
              onClick={() => setIsHistoricalView(false)}
            >
              Return to Live Pipeline
            </Button>
          </Box>
        )}

        {/* Dashboard Cards View */}
        {!displayJob ? (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">
              Waiting for live pipeline data to broadcast...
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={4} alignItems="stretch">
            {/* Left Column: Overall Pipeline Summary Card */}
            <Grid item xs={12} md={4} lg={3} xl={2}>
              <SummaryCard job={displayJob} />
            </Grid>

            {/* Right Column: S-Path Pipeline Visualization */}
            <Grid item xs={12} md={8} lg={9} xl={10}>
              <Card elevation={3} sx={{ borderRadius: 2, height: '94%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', p: 2 }}>
                {displayJob.steps && displayJob.steps.length > 0 ? (
                  <SPathPipeline steps={displayJob.steps} />
                ) : (
                   <Box sx={{ textAlign: 'center', p: 4 }}>
                     <Typography variant="h6" color="text.secondary" gutterBottom>
                        No Step Data Available
                     </Typography>
                     <Typography variant="body2" color="text.secondary">
                        The historical API response did not include individual job steps.
                     </Typography>
                   </Box>
                )}
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Detailed Run Analysis View (API Data) */}
        {loadingDetails && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {detailedRun && !loadingDetails && isHistoricalView && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
              Analysis Results for Run #{detailedRun.run_id}
            </Typography>
            <RunDetails data={detailedRun} />
          </Box>
        )}

      </Container>
    </Box>
  );
};

export default App;