import React from 'react';
import { Container, Typography, Button, Grid, Card, CardContent, CardActions } from '@mui/material';
import { Link } from 'react-router-dom';
import { keyframes } from '@emotion/react';

// Rain drop animation keyframe
const rainDrop = keyframes`
  0% {
    transform: translateY(-10px);
    opacity: 1;
  }
  100% {
    transform: translateY(300px);
    opacity: 0;
  }
`;

// Full-screen gradient background

// Full-screen gradient background, using minHeight to ensure it adapts
const gradientBackground = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #7f00ff 0%, #e100ff 100%)',
    minHeight: '100vh', // Changed from height: '100vh' to minHeight
    width: '100%',
    padding: '50px 0',
    overflowX: 'hidden', // Prevents horizontal scrolling if content overflows
    overflowY: 'auto', // Ensures content scrolls vertically without blank space
    position: 'relative',
    color: '#fff',
  };
  



// Orange glossy effect for cards


const orangeGlossyCard = {
  backgroundColor: 'black', // Card background
  backdropFilter: 'blur(10px)',
  borderRadius: '20px',
  // Remove the solid border, as we'll use boxShadow for the aura effect
  boxShadow: '0 0 20px rgba(255, 165, 0, 0.7), 0 0 40px rgba(255, 165, 0, 0.5)', // Aura effect
  overflow: 'hidden',
  position: 'relative',
  zIndex: 2,
  padding: '20px',
};


// Rain drop effect
const rainDropStyle = {
  position: 'absolute',
  top: '-100px',
  left: '50%',
  width: '3px',
  height: '60px',
  backgroundColor: 'rgba(255, 255, 255, 0.4)',
  borderRadius: '2px',
  animation: `${rainDrop} 2s linear infinite`,
  animationDelay: `${Math.random() * 2}s`,
};

const Home = () => {
  return (
    <Container maxWidth={false} disableGutters sx={gradientBackground}>
      {/* Rain Drop Effects */}
      {[...Array(30)].map((_, i) => (
        <div key={i} style={{ ...rainDropStyle, left: `${Math.random() * 100}%` }}></div>
      ))}

      {/* Header Section */}
      <Typography variant="h2" sx={{ fontWeight: 'bold', mb: 2, textAlign: 'center' }}>
        Proven to Increase Your Productivity
      </Typography>
      <Typography variant="h5" sx={{ mb: 4, textAlign: 'center', color: 'rgba(255, 255, 255, 0.8)' }}>
        Accelerate the reasearch and studies with intuitive tools.
      </Typography>

      {/* Cards Section */}
      <Grid container spacing={4} justifyContent="center" sx={{ width: '100%' }}>
        {/* Example Card 1 */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ ...orangeGlossyCard }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
                PDF Summarization
              </Typography>
              <Typography sx={{ mb: 2, color: '#fff' }}>
                Upload your PDF documents and get concise summaries instantly.
              </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#ff4500',
                  borderRadius: '20px',
                  px: 3,
                  boxShadow: '0px 5px 15px rgba(255, 69, 0, 0.5)',
                }}
                component={Link}
                to="/pdf"
              >
                Go to PDF Page
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Example Card 2 */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ ...orangeGlossyCard }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
                Word Summarization
              </Typography>
              <Typography sx={{ mb: 2, color: '#fff' }}>
                Upload Word documents and get summaries instantly.
              </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#ff4500',
                  borderRadius: '20px',
                  px: 3,
                  boxShadow: '0px 5px 15px rgba(255, 69, 0, 0.5)',
                }}
                component={Link}
                to="/word"
              >
                Go to Word Page
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Example Card 3 */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ ...orangeGlossyCard }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
                PowerPoint Summarization
              </Typography>
              <Typography sx={{ mb: 2, color: '#fff' }}>
                Extract key points from PowerPoint presentations effortlessly.
              </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#ff4500',
                  borderRadius: '20px',
                  px: 3,
                  boxShadow: '0px 5px 15px rgba(255, 69, 0, 0.5)',
                }}
                component={Link}
                to="/ppt"
              >
                Go to PPT Page
              </Button>
            </CardActions>
          </Card>
        </Grid>
      
      
      {/* Example Card 4 */}
      <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ ...orangeGlossyCard }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
                Website Summarization
              </Typography>
              <Typography sx={{ mb: 2, color: '#fff' }}>
                Extract key points from website effortlessly.
              </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#ff4500',
                  borderRadius: '20px',
                  px: 3,
                  boxShadow: '0px 5px 15px rgba(255, 69, 0, 0.5)',
                }}
                component={Link}
                to="/web"
              >
                Go to PPT Page
              </Button>
            </CardActions>
          </Card>
        </Grid>


        {/* Example Card 5 */}
      <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ ...orangeGlossyCard }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
                Excel Explorer
              </Typography>
              <Typography sx={{ mb: 2, color: '#fff' }}>
                Analyze data effortlessly.
              </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'center' }}>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#ff4500',
                  borderRadius: '20px',
                  px: 3,
                  boxShadow: '0px 5px 15px rgba(255, 69, 0, 0.5)',
                }}
                component={Link}
                to="/excel"
              >
                Go to Excel Page
              </Button>
            </CardActions>
          </Card>
        </Grid>

        






     
    </Grid>







    </Container>
  );
};

export default Home;
