import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App.tsx'
import './styles/globals.css'
import { initializeMockData } from './shared/services/mockData'
import { config } from '@fortawesome/fontawesome-svg-core'

// Configurer FontAwesome Pro 7
// Désactiver l'auto-ajout de CSS car nous utilisons le composant React FontAwesomeIcon
config.autoAddCss = false

// Initialiser les données mockées
initializeMockData();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

