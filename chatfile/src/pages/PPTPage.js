import React, { useState } from 'react';
import { Container, Typography, Button, Paper } from '@mui/material';
import PptxGenJS from 'pptxgenjs';

const PPTPage = () => {
  const [file, setFile] = useState(null);
  const [slidesData, setSlidesData] = useState([]);
  const [visualizationData, setVisualizationData] = useState('');
  const [templateSuggestions, setTemplateSuggestions] = useState(null);

  // Handle file input change
  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  // Analyze the file and fetch data from API
  const handleAnalyze = async () => {
    if (file) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('http://127.0.0.1:5000/extract-ppt', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Failed to fetch data from the server');
        }

        const result = await response.json();
        console.log('API Response:', result);

        if (result && result.summary) {
          setSlidesData(result.summary);
          setTemplateSuggestions(result.template_suggestions); // Set template suggestions
        } else {
          setVisualizationData('No slides data available.');
        }
      } catch (error) {
        console.error('Error analyzing the presentation:', error);
        setVisualizationData('Error fetching or processing the presentation.');
      }
    }
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        PowerPoint Presentation Analyzer
      </Typography>
      <Paper elevation={3} style={{ padding: '2rem' }}>
        <input type="file" accept=".ppt,.pptx" onChange={handleFileChange} />
        <Button
          variant="contained"
          onClick={handleAnalyze}
          disabled={!file}
          style={{ marginLeft: '1rem' }}
        >
          Analyze PowerPoint Presentation
        </Button>
      </Paper>

      {slidesData && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Slides Summary:</Typography>
          <Typography>{slidesData}</Typography>
        </Paper>
      )}

      {templateSuggestions && (
        <Paper elevation={3} style={{ padding: '2rem', marginTop: '2rem' }}>
          <Typography variant="h6">Template Suggestions:</Typography>
          <Typography>Recommended Template: {templateSuggestions.template_type}</Typography>
          <ul>
            {templateSuggestions.styles.map((style, index) => (
              <li key={index}>
                <Typography>{style}</Typography>
              </li>
            ))}
          </ul>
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

export default PPTPage;
