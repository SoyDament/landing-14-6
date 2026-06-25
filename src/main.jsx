import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'

const updateSW = registerSW({
  onNeedRefresh() {
    console.log("Nueva versión detectada. Actualizando automáticamente (sin preguntar)...");
    updateSW(true);
  },
  onOfflineReady() {
    console.log('App lista para uso offline.');
  },
})

// Escuchar cambios en el controlador para recargar la página automáticamente tras la actualización del SW
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Usamos sessionStorage para evitar loops infinitos de recarga
    if (!sessionStorage.getItem('sw_reloaded')) {
      sessionStorage.setItem('sw_reloaded', 'true');
      window.location.reload();
    }
  });

  // Forzar búsqueda de actualizaciones cada vez que se abre la app
  navigator.serviceWorker.ready.then(registration => {
    registration.update();
  });
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red' }}>
          <h1>Algo salió mal.</h1>
          <pre>{this.state.error.toString()}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

if (import.meta.env.DEV) {
  console.log("Intentando montar la aplicación React...");
}

try {
  const rootElement = document.getElementById('root');
  if (import.meta.env.DEV) {
    console.log("Elemento root encontrado:", rootElement);
  }

  if (!rootElement) {
    throw new Error("No se encontró el elemento con id 'root'");
  }

  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </StrictMode>,
  )
  if (import.meta.env.DEV) {
    console.log("Render inicial llamado correctamente.");
  }
} catch (error) {
  console.error("Error fatal al montar la app:", error);
  document.body.innerHTML = `<div style="color:red; padding:20px;"><h1>Error Fatal</h1><p>${error.message}</p></div>`;
}
