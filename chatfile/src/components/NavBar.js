import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Menu, MenuItem } from '@mui/material';
import { Link } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';

const NavBar = () => {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar 
      position="static" 
      sx={{ 
        background: 'black', 
        boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.2)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        {/* App Title */}
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 'bold', 
            color: '#fff', 
            fontSize: { xs: '1.2rem', sm: '1.5rem' },  // Responsive font sizes
          }}
        >
          File Chat
        </Typography>

        {/* Dropdown Menu - visible on all screens */}
        <IconButton 
          edge="end" 
          color="inherit" 
          aria-label="menu" 
          onClick={handleMenuOpen}
        >
          <MenuIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem component={Link} to="/pdf" onClick={handleMenuClose}>PDF</MenuItem>
          <MenuItem component={Link} to="/word" onClick={handleMenuClose}>Word</MenuItem>
          <MenuItem component={Link} to="/ppt" onClick={handleMenuClose}>PPT</MenuItem>
          <MenuItem component={Link} to="/web" onClick={handleMenuClose}>Web</MenuItem>
          <MenuItem component={Link} to="/excel" onClick={handleMenuClose}>Excel</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
