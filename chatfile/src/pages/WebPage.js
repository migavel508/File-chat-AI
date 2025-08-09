import React, { useState } from 'react';
import { Container, Typography, Button, Paper, TextField } from '@mui/material';
import axios from 'axios';

const WebPage = () => {
  const [url, setUrl] = useState('');
  const [webContent, setWebContent] = useState('');
  const [summary, setSummary] = useState('');

  const handleFetchWebContent = async () => {
    try {
      const response = await axios.post('http://localhost:5000/extract-web', { url });
      setWebContent(response.data.full_text);
      setSummary(response.data.summary); // Store the summary returned from the backend
    } catch (error) {
      console.error("Error fetching the URL:", error);
      alert("Failed to fetch the webpage. Please check the URL and try again.");
    }
  };

  const handleClear = () => {
    setUrl('');
    setWebContent('');
    setSummary('');
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Web Page Analyzer
      </Typography>
      <Paper elevation={3} style={{ padding: '2rem' }}>
        <TextField
          label="Enter URL"
          variant="outlined"
          fullWidth
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button
          variant="contained"
          onClick={handleFetchWebContent}
          disabled={!url}
          style={{ marginTop: '1rem' }}
        >
          Fetch Web Content
        </Button>
        <Button
          variant="outlined"
          onClick={handleClear}
          style={{ marginTop: '1rem', marginLeft: '1rem' }}
        >
          Clear
        </Button>
      </Paper>

      {webContent && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Fetched Web Content:</Typography>
          <Typography variant="body1" style={{ whiteSpace: 'pre-wrap' }}>
            {webContent}
          </Typography>
        </Paper>
      )}

      {summary && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Summary:</Typography>
          <Typography>{summary}</Typography>
        </Paper>
      )}
    </Container>
  );
};

export default WebPage;
