import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ConfirmDialogProvider } from './components/ConfirmDialog'

// Mount React only for the confirm dialog widget
// It creates a root div if not found, so it can be embedded on any page
let root = document.getElementById('react-root');
if (!root) {
  root = document.createElement('div');
  root.id = 'react-root';
  document.body.appendChild(root);
}

createRoot(root).render(
  <StrictMode>
    <ConfirmDialogProvider />
  </StrictMode>,
)
