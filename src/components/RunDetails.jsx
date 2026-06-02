import React, { useState } from 'react';
import {
  Card, CardContent, Typography, Box, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Grid, Divider
} from '@mui/material';

// 1. Helper component for Tabs
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

// 2. Helper for Table Row Severity Badges
const SeverityChip = ({ severity }) => {
  let color = 'default';
  if (severity === 'CRITICAL' || severity === 'BLOCKER') color = 'error';
  else if (severity === 'HIGH' || severity === 'MAJOR') color = 'error';
  else if (severity === 'MEDIUM') color = 'warning';
  else if (severity === 'LOW' || severity === 'MINOR') color = 'info';

  return <Chip label={severity} color={color} size="small" sx={{ fontWeight: 'bold', fontSize: '0.7rem' }} />;
};

// 3. NEW: KPI Bar Component for grouping and displaying severity counts
const SeverityKpiBar = ({ data, severityKey = 'severity' }) => {
  if (!data || data.length === 0) return null;

  // Aggregate counts by severity
  const counts = data.reduce((acc, item) => {
    const sev = (item[severityKey] || 'UNKNOWN').toUpperCase();
    acc[sev] = (acc[sev] || 0) + 1;
    return acc;
  }, {});

  // Define sort weights so CRITICAL/BLOCKER always appear first
  const severityWeight = { BLOCKER: 5, CRITICAL: 5, HIGH: 4, MAJOR: 4, MEDIUM: 3, LOW: 2, MINOR: 2, INFO: 1 };
  const sortedSeverities = Object.entries(counts).sort((a, b) => (severityWeight[b[0]] || 0) - (severityWeight[a[0]] || 0));

  // Determine specific hex colors for the KPI circles
  const getCircleColor = (sev) => {
    if (['CRITICAL', 'BLOCKER'].includes(sev)) return '#d32f2f'; // Red
    if (['HIGH', 'MAJOR'].includes(sev)) return '#f57c00'; // Dark Orange
    if (['MEDIUM'].includes(sev)) return '#ffb300'; // Amber/Yellow
    if (['LOW', 'MINOR'].includes(sev)) return '#0288d1'; // Blue
    return '#9e9e9e'; // Grey fallback
  };

  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
      {sortedSeverities.map(([sev, count]) => (
        <Box key={sev} sx={{ 
          display: 'flex', alignItems: 'center', gap: 1.5, 
          bgcolor: 'background.default', p: 0.75, pr: 2.5, 
          borderRadius: 8, border: 1, borderColor: 'divider',
        }}>
          <Box sx={{ 
            width: 32, height: 32, borderRadius: '50%', 
            bgcolor: getCircleColor(sev), display: 'flex', 
            alignItems: 'center', justifyContent: 'center', 
            color: 'white', fontWeight: 'bold', fontSize: '0.9rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            {count}
          </Box>
          <Typography variant="button" color="text.secondary" sx={{ fontWeight: 'bold', letterSpacing: 0.5 }}>
            {sev}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

// 4. Main RunDetails Component
const RunDetails = ({ data }) => {
  const [tabValue, setTabValue] = useState(0);

  if (!data) return null;

  const handleTabChange = (event, newValue) => setTabValue(newValue);

  const { github, trivy, sonarqube, secrets } = data;
  const workflow = github?.data?.workflow_run;

  return (
    <Card elevation={3} sx={{ borderRadius: 2, mt: 4 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          <Tab label="GitHub Workflow" />
          <Tab label={`Trivy Scans (${trivy?.length || 0})`} />
          <Tab label={`SonarQube Issues (${sonarqube?.data?.vulnerabilities?.total || 0})`} />
          <Tab label={`Secrets (${secrets?.length || 0})`} />
        </Tabs>
      </Box>

      {/* GITHUB TAB */}
      <CustomTabPanel value={tabValue} index={0}>
        {workflow ? (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">Commit Message</Typography>
              <Typography variant="body1" fontWeight="bold" gutterBottom>{workflow.head_commit?.message}</Typography>
              
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Branch & SHA</Typography>
              <Typography variant="body2">{workflow.head_branch} • {workflow.head_sha.substring(0, 7)}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">Triggered By</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <img src={workflow.actor?.avatar_url} alt="avatar" style={{ width: 24, height: 24, borderRadius: '50%' }} />
                <Typography variant="body2">{workflow.actor?.login}</Typography>
              </Box>

              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Repository</Typography>
              <Typography variant="body2">{workflow.repository?.full_name}</Typography>
            </Grid>
          </Grid>
        ) : (
          <Typography color="text.secondary">No GitHub data available.</Typography>
        )}
      </CustomTabPanel>

      {/* TRIVY TAB */}
      <CustomTabPanel value={tabValue} index={1}>
        {!trivy || trivy.length === 0 ? (
          <Typography color="success.main" fontWeight="bold">No vulnerabilities found by Trivy!</Typography>
        ) : (
          <Box>
            {/* Inject KPI Bar here */}
            <SeverityKpiBar data={trivy} />
            
            <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 500 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Package</TableCell>
                    <TableCell>Vulnerability ID</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Installed</TableCell>
                    <TableCell>Fixed Version</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {trivy.map((vuln, i) => (
                    <TableRow key={i} hover>
                      <TableCell fontWeight="bold">{vuln.package}</TableCell>
                      <TableCell>{vuln.vulnerability_id}</TableCell>
                      <TableCell><SeverityChip severity={vuln.severity} /></TableCell>
                      <TableCell>{vuln.installed_version}</TableCell>
                      <TableCell>{vuln.fixed_version || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </CustomTabPanel>

      {/* SONARQUBE TAB */}
      <CustomTabPanel value={tabValue} index={2}>
        {!sonarqube?.data ? (
          <Typography color="text.secondary">No SonarQube data available.</Typography>
        ) : (
          <Box>
            {/* Sonar Metrics Header */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
              {sonarqube.data.overall_metrics?.component?.measures.map((metric) => (
                <Grid item xs={6} sm={3} key={metric.metric}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center', bgcolor: 'background.default' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase' }}>
                      {metric.metric.replace('_', ' ')}
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color={metric.metric === 'bugs' && metric.value > 0 ? 'error' : 'text.primary'}>
                      {metric.value}
                    </Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Sonar Issues List */}
            <Typography variant="h6" sx={{ mb: 2 }}>Identified Issues</Typography>
            {sonarqube.data.vulnerabilities?.issues?.length > 0 ? (
              <Box>
                {/* Inject KPI Bar here */}
                <SeverityKpiBar data={sonarqube.data.vulnerabilities.issues} />

                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 500 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Severity</TableCell>
                        <TableCell>Rule</TableCell>
                        <TableCell>Message</TableCell>
                        <TableCell>Component</TableCell>
                        <TableCell>Line</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sonarqube.data.vulnerabilities.issues.map((issue) => (
                        <TableRow key={issue.key} hover>
                          <TableCell><SeverityChip severity={issue.severity} /></TableCell>
                          <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{issue.rule}</Typography></TableCell>
                          <TableCell>{issue.message}</TableCell>
                          <TableCell><Typography variant="caption" sx={{ wordBreak: 'break-all' }}>{issue.component.split(':')[1] || issue.component}</Typography></TableCell>
                          <TableCell>{issue.line || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            ) : (
              <Typography color="success.main" fontWeight="bold">No major issues identified.</Typography>
            )}
          </Box>
        )}
      </CustomTabPanel>

      {/* SECRETS TAB */}
      <CustomTabPanel value={tabValue} index={3}>
        {!secrets || secrets.length === 0 ? (
          <Typography color="success.main" fontWeight="bold">No leaked secrets found!</Typography>
        ) : (
          <Box>
            {/* Inject KPI Bar here */}
            <SeverityKpiBar data={secrets} />

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Severity</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>File</TableCell>
                    <TableCell>Line Number</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {secrets  .map((secret, i) => (
                    <TableRow key={i} hover>
                      <TableCell><SeverityChip severity={secret.severity} /></TableCell>
                      <TableCell fontWeight="bold">{secret.type}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{secret.file}</TableCell>
                      <TableCell>{secret.line}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </CustomTabPanel>

    </Card>
  );
};

export default RunDetails;