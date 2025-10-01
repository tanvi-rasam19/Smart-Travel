import React from 'react';
import { Button } from "@/components/ui/button";
import Hero from "./components/ui/custom/Hero";
import './App.css';

import logo from './assets/logo.png'; // Your logo
import bgImage from './assets/travelaibgimage.jpg'; // Background image

function App() {
  return (
    <div
      className="min-h-screen"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Full-width header with padding */}
      <header className="w-full flex justify-between items-center py-4 px-6 bg-white bg-opacity-80 backdrop-blur-md shadow-md sticky top-0 z-50">
        {/* Logo */}
        <img
          src={logo}
          alt="Smart Travel Logo"
          className="w-20 h-20 object-contain"
          style={{ imageRendering: 'auto' }}
        />
        {/* Sign in button */}
        <Button>Sign in</Button>
      </header>

      {/* Hero Section */}
      <main>
        <Hero />
      </main>
    </div>
  );
}

export default App;
