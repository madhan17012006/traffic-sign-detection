// ====================================
// frontend/src/index.js - React Application Entry Point
// ====================================
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';

// Hide loading screen once React loads
const hideLoadingScreen = () => {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
      loadingScreen.style.display = 'none';
    }, 300);
  }
};

// Create root and render app
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Hide loading screen after React renders
setTimeout(hideLoadingScreen, 500);

// Performance monitoring function
const reportWebVitals = (metric) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('Performance metric:', metric);
  }
  
  // You can send metrics to your analytics service here
  // Example: Send to Google Analytics
  // gtag('event', metric.name, {
  //   value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
  //   event_category: 'Web Vitals',
  //   event_label: metric.id,
  //   non_interaction: true,
  // });
};

// Load web vitals for performance monitoring
import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
  getCLS(reportWebVitals);
  getFID(reportWebVitals);
  getFCP(reportWebVitals);
  getLCP(reportWebVitals);
  getTTFB(reportWebVitals);
}).catch(err => {
  console.log('Web Vitals not available:', err);
});

// Global error handling
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  
  // Send error to monitoring service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error monitoring service
    // errorReporting.captureException(event.error);
  }
});

// Unhandled promise rejection handling
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Send error to monitoring service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error monitoring service
    // errorReporting.captureException(event.reason);
  }
});

// Notify that React app is ready
window.dispatchEvent(new CustomEvent('react-app-ready'));

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
export default reportWebVitals;