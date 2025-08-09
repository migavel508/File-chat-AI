import React, { useState } from 'react';
import { Container, Typography, Button, Paper } from '@mui/material';
import axios from 'axios';  // For making API requests

const WordPage = () => {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [visualizationData, setVisualizationData] = useState('');

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSummarize = async () => {
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      
      let apiEndpoint = '';  // Dynamic endpoint based on file type
      if (file.name.endsWith('.pdf')) {
        apiEndpoint = '/extract-pdf';
      } else if (file.name.endsWith('.docx')) {
        apiEndpoint = '/extract-word';
      }

      try {
        const response = await axios.post(`http://localhost:5000${apiEndpoint}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSummary(response.data.summary);
        visualizeData(response.data.full_text);
      } catch (error) {
        console.error('Error summarizing document:', error);
      }
    }
  };

  const visualizeData = (text) => {
    // Example of how to visualize data (this can be enhanced based on needs)
    setVisualizationData(`Visualized data for: ${text.slice(0, 50)}...`);  // Example visualization
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Document Summarizer
      </Typography>
      <Paper elevation={3} style={{ padding: '2rem' }}>
        <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
        <Button variant="contained" onClick={handleSummarize} disabled={!file} style={{ marginLeft: '1rem' }}>
          Summarize Document
        </Button>
      </Paper>

      {summary && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Summary:</Typography>
          <Typography>{summary}</Typography>
        </Paper>
      )}

      {visualizationData && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Data Visualization:</Typography>
          <Typography>{visualizationData}</Typography>
        </Paper>
      )}
    </Container>
  );
};

export default WordPage;

