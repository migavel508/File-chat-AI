import React, { useState } from 'react';
import axios from 'axios';
import { Button, TextField, Typography, Paper, LinearProgress, Box } from '@mui/material';

const FileUpload = () => {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [fullText, setFullText] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [question, setQuestion] = useState(''); // State for the question
  const [answer, setAnswer] = useState('');

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleFileUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/extract-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setSummary(response.data.summary);
      setFullText(response.data.full_text);
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionSubmit = async () => {
    if (!selectedText || !question) return; // Ensure selected text and question are provided

    const requestData = {
      selectedText: selectedText,
      question: question, // Use the question typed by the user
    };

    try {
      const response = await axios.post('http://localhost:5000/ask-question', requestData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Set the answer to state
      const generatedAnswer = response.data.answer;
      setAnswer(generatedAnswer); // Set the answer received from the backend

    } catch (error) {
      console.error('Error asking question:', error);
    }
  };

  // Function to convert URLs in text to clickable links



  const renderAnswerWithLinks = (text) => {
    // Regex to capture URLs, including those wrapped in Markdown-like [description](url)
    const urlRegex = /\(?(https?:\/\/[^\s\)]+)\)?/g;
  
    return text.split(urlRegex).map((part, index) => {
      if (urlRegex.test(part)) {
        // Clean up any trailing unwanted characters like ")" or "]"
        const cleanURL = part.replace(/[)\]]+$/, '');
  
        return (
          <a href={cleanURL} target="_blank" rel="noopener noreferrer" style={{ color: 'blue', textDecoration: 'underline' }} key={index}>
            {cleanURL}
          </a>
        );
      }
      return part; // Return regular text if it's not a URL
    });
  };
  

  return (
    <Box 
      sx={{
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        padding: 3
      }}
    >
      <Paper elevation={3} sx={{ padding: 4, width: '100%', maxWidth: 600 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center">
          Upload and Summarize PDF
        </Typography>
        <TextField
          type="file"
          fullWidth
          onChange={handleFileChange}
          sx={{ mb: 2 }}
          InputLabelProps={{ shrink: true }}
        />
        <Button
          variant="contained"
          sx={{
            backgroundColor: 'black',
            color: 'white',
            '&:hover': {
              boxShadow: 'darkgray', 
            },
          }}
          fullWidth
          onClick={handleFileUpload}
          disabled={!file || loading}
        >
          {loading ? 'Uploading...' : 'Summarize PDF'}
        </Button>

        {loading && (
          <Box sx={{ width: '100%', mt: 2 }}>
            <LinearProgress />
          </Box>
        )}

        {summary && (
          <Paper
            elevation={2}
            sx={{
              mt: 4,
              padding: 2,
              backgroundColor: 'black',
              color: "white"
            }}
          >
            <Typography variant="h6" gutterBottom>
              Summary:
            </Typography>
            <Typography variant="body1">{summary}</Typography>
          </Paper>
        )}

        {fullText && (
          <Paper
            elevation={2}
            sx={{
              mt: 4,
              padding: 2,
              backgroundColor: '#e0e0e0',
              color: "black"
            }}
          >
            <Typography variant="h6" gutterBottom>
              Full Text:
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ whiteSpace: 'pre-line', cursor: 'text' }} 
              onMouseUp={() => {
                const selection = window.getSelection().toString();
                if (selection) {
                  setSelectedText(selection);
                  setQuestion(selection); // Automatically set the question to the selected text
                }
              }}
            >
              {fullText}
            </Typography>
          </Paper>
        )}

        {selectedText && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6">Ask a question about the selected text:</Typography>
            <TextField
              variant="outlined"
              fullWidth
              placeholder="Type your question here..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)} // Update question state
            />
            <Button variant="contained" onClick={handleQuestionSubmit} sx={{ mt: 2 }}>
              Ask Question
            </Button>
            {answer && (
              <Typography variant="body1" sx={{ mt: 2 }}>
                Answer: {renderAnswerWithLinks(answer)} {/* Render answer with clickable links */}
              </Typography>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default FileUpload;
