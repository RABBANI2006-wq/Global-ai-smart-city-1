import React from 'react'; import { createRoot } from 'react-dom/client'; import App from './App.jsx'; import './styles.css';

// Shows the real error on screen instead of a blank page
class Boundary extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { console.error('UI crash:', err, info?.componentStack); }
  render() {
    if (!this.state.err) return this.props.children;
    return (<div style={{ padding: '2rem', maxWidth: 760, margin: '0 auto', fontFamily: 'system-ui', color: '#e6eef5' }}>
      <h2>Something went wrong in the dashboard</h2>
      <pre style={{ whiteSpace: 'pre-wrap', background: '#152a40', padding: '1rem', borderRadius: 8 }}>{String(this.state.err?.stack || this.state.err)}</pre>
      <button onClick={() => location.reload()} style={{ padding: '.5rem 1rem' }}>Reload</button></div>);
  }
}
createRoot(document.getElementById('root')).render(<Boundary><App /></Boundary>);
