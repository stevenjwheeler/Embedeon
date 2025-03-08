"use client";

import { useState, useEffect } from 'react';
import { fetchVideos, handleLogout } from './utils';
import AuthForm from './components/AuthForm';
import VideoUpload from './components/VideoUpload';
import VideoList from './components/VideoList';
import Message from './components/Message';

const HomePage = () => {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  interface Video {
    _id: string;
    url: string;
    originalname: string;
  }
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    // Check if the user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      if (token) {
        fetchVideos(token, setVideos, setMessage);
      }
    }
  }, []);

  const logout = () => {
    handleLogout();
  };

  if (isLoggedIn) {
    return (
      <div className="container">
        <h1>Embedeon</h1>
        <div className="divider"/>
        <p>Upload a new video to generate an embed:</p>
        <VideoUpload setMessage={setMessage} fetchVideos={() => {
          const token = localStorage.getItem('token');
          if (token) {
            fetchVideos(token, setVideos, setMessage);
          }
        }} />
        <Message message={message} />
        <div className="divider"/>
        <p>Your uploaded videos and embeds:</p>
        <VideoList videos={videos} fetchVideos={() => {
          const token = localStorage.getItem('token');
          if (token) {
            fetchVideos(token, setVideos, setMessage);
          }
        }} setMessage={setMessage} />
        <div className="divider"/>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Embedeon</h1>
      <p>Embedeon is a 100% free service that lets you upload videos and generate embeds to use in posts on Patreon.</p>
      <AuthForm
        isRegistering={isRegistering}
        onToggle={() => setIsRegistering(!isRegistering)}
        setMessage={setMessage}
        setIsLoggedIn={setIsLoggedIn}
        fetchVideos={() => {
          const token = localStorage.getItem('token');
          if (token) {
            fetchVideos(token, setVideos, setMessage);
          }
        }}
        message={message}
      />
    </div>
  );
};

export default HomePage;
