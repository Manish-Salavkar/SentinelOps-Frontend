// import React, { useState, useEffect } from 'react';
// import {
//   AppBar,
//   Toolbar,
//   Typography,
//   Button,
//   Menu,
//   MenuItem,
//   ListItemIcon,
//   ListItemText,
//   Box,
//   CircularProgress,
//   Chip
// } from '@mui/material';
// import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
// import CheckCircleIcon from '@mui/icons-material/CheckCircle';
// import CancelIcon from '@mui/icons-material/Cancel';
// import BlockIcon from '@mui/icons-material/Block';
// import HistoryIcon from '@mui/icons-material/History';
// import { config } from '../config/env';

// const Navbar = ({ connectionStatus, onSelectRun }) => {
//   const [anchorEl, setAnchorEl] = useState(null);
//   const [runs, setRuns] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const open = Boolean(anchorEl);

//   const handleClick = (event) => {
//     setAnchorEl(event.currentTarget);
//     if (runs.length === 0) {
//       fetchRuns();
//     }
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   const handleRunClick = (runId) => {
//     handleClose();
//     if (onSelectRun) onSelectRun(runId);
//   }

//   const fetchRuns = async () => {
//     setLoading(true);
//     try {
//         console.log('Fetching runs from:', config.GET_RUNS_URL);
//       const response = await fetch(config.GET_RUNS_URL);
//       const data = await response.json();
//       setRuns(data);
//     } catch (error) {
//       console.error('Error fetching pipeline runs:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getConclusionIcon = (conclusion) => {
//     switch (conclusion) {
//       case 'success':
//         return <CheckCircleIcon color="success" />;
//       case 'failure':
//         return <CancelIcon color="error" />;
//       case 'cancelled':
//         return <BlockIcon color="warning" />;
//       default:
//         return <HistoryIcon color="disabled" />;
//     }
//   };

//   const formatDateTime = (dateString) => {
//     return new Date(dateString).toLocaleString(undefined, {
//       month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
//     });
//   };

//   return (
//     <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
//       <Toolbar>
//         <Typography variant="h6" fontWeight="bold" color="primary" sx={{ flexGrow: 1 }}>
//           DevSecOps Dashboard
//         </Typography>

//         {/* Real-time Connection Status */}
//         <Chip 
//           label={connectionStatus} 
//           color={connectionStatus === 'Connected' ? 'success' : 'error'} 
//           variant="outlined" 
//           size="small"
//           sx={{ mr: 3 }}
//         />

//         {/* Recent Runs Dropdown Button */}
//         <Button
//           color="inherit"
//           onClick={handleClick}
//           endIcon={<KeyboardArrowDownIcon />}
//           startIcon={<HistoryIcon />}
//           sx={{ textTransform: 'none', fontWeight: 500 }}
//         >
//           Recent Runs
//         </Button>
        
//         {/* The Dropdown Menu */}
//         <Menu
//           anchorEl={anchorEl}
//           open={open}
//           onClose={handleClose}
//           PaperProps={{
//             elevation: 3,
//             sx: { mt: 1.5, maxHeight: 400, minWidth: 280, borderRadius: 2 }
//           }}
//           transformOrigin={{ horizontal: 'right', vertical: 'top' }}
//           anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
//         >
//           {loading ? (
//             <MenuItem disabled sx={{ justifyContent: 'center', py: 3 }}>
//               <CircularProgress size={24} />
//             </MenuItem>
//           ) : runs.length === 0 ? (
//             <MenuItem disabled>No recent runs found</MenuItem>
//           ) : (
//             runs.map((run, index) => (
//               <MenuItem key={`${run.run_id}-${index}`} onClick={handleClose} sx={{ py: 1.5 }}>
//                 <ListItemIcon>
//                   {getConclusionIcon(run.conclusion)}
//                 </ListItemIcon>
//                 <ListItemText
//                   primary={
//                     <Typography variant="body2" fontWeight="bold">
//                       Run #{run.run_id}
//                     </Typography>
//                   }
//                   secondary={
//                     <Typography variant="caption" color="text.secondary">
//                       {formatDateTime(run.run_started_at)}
//                     </Typography>
//                   }
//                 />
//                 <Chip 
//                   size="small" 
//                   label={run.conclusion.toUpperCase()} 
//                   color={
//                     run.conclusion === 'success' ? 'success' : 
//                     run.conclusion === 'failure' ? 'error' : 'warning'
//                   }
//                   variant="outlined"
//                   sx={{ ml: 2, height: 20, fontSize: '0.65rem' }}
//                 />
//               </MenuItem>
//             ))
//           )}
//         </Menu>
//       </Toolbar>
//     </AppBar>
//   );
// };

// export default Navbar;


import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Menu, MenuItem,
  ListItemIcon, ListItemText, Box, CircularProgress, Chip
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import BlockIcon from '@mui/icons-material/Block';
import HistoryIcon from '@mui/icons-material/History';
import { config } from '../config/env';

const Navbar = ({ connectionStatus, onSelectRun }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    if (runs.length === 0) {
      fetchRuns();
    }
  };

  const handleClose = () => setAnchorEl(null);

  const handleRunClick = (runId) => {
    handleClose();
    if (onSelectRun) onSelectRun(runId);
  };

  const fetchRuns = async () => {
    setLoading(true);
    try {
      const response = await fetch(config.API_RUNS_URL);
      const data = await response.json();
      setRuns(data);
    } catch (error) {
      console.error('Error fetching pipeline runs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConclusionIcon = (conclusion) => {
    switch (conclusion) {
      case 'success': return <CheckCircleIcon color="success" />;
      case 'failure': return <CancelIcon color="error" />;
      case 'cancelled': return <BlockIcon color="warning" />;
      default: return <HistoryIcon color="disabled" />;
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
      <Toolbar>
        <Typography variant="h6" fontWeight="bold" color="primary" sx={{ flexGrow: 1 }}>
          DevSecOps Dashboard
        </Typography>

        <Chip 
          label={connectionStatus} 
          color={connectionStatus === 'Connected' ? 'success' : 'error'} 
          variant="outlined" 
          size="small"
          sx={{ mr: 3 }}
        />

        <Button
          color="inherit"
          onClick={handleClick}
          endIcon={<KeyboardArrowDownIcon />}
          startIcon={<HistoryIcon />}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        >
          Recent Runs
        </Button>
        
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          PaperProps={{ elevation: 3, sx: { mt: 1.5, maxHeight: 400, minWidth: 280, borderRadius: 2 } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          {loading ? (
            <MenuItem disabled sx={{ justifyContent: 'center', py: 3 }}>
              <CircularProgress size={24} />
            </MenuItem>
          ) : runs.length === 0 ? (
            <MenuItem disabled>No recent runs found</MenuItem>
          ) : (
            runs?.map((run, index) => (
              <MenuItem key={`${run.run_id}-${index}`} onClick={() => handleRunClick(run.run_id)} sx={{ py: 1.5 }}>
                <ListItemIcon>
                  {getConclusionIcon(run.conclusion)}
                </ListItemIcon>
                <ListItemText
                  primary={<Typography variant="body2" fontWeight="bold">Run #{run.run_id}</Typography>}
                  secondary={<Typography variant="caption" color="text.secondary">{formatDateTime(run.run_started_at)}</Typography>}
                />
                <Chip 
                  size="small" 
                  label={(run.conclusion || 'UNKNOWN').toUpperCase()}
                  color={run.conclusion === 'success' ? 'success' : run.conclusion === 'failure' ? 'error' : 'warning'}
                  variant="outlined"
                  sx={{ ml: 2, height: 20, fontSize: '0.65rem' }}
                />
              </MenuItem>
            ))
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;