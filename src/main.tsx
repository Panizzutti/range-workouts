import { createRoot } from 'react-dom/client'
import { App } from './App'
import './coach/coach.css'
import './styles/base.css'
import './styles/home.css'
import './styles/library.css'
import './styles/progress.css'
import './styles/training.css'
createRoot(document.getElementById('root')!).render(<App />)
