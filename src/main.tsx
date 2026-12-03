import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/routes';
import { store } from './app/store';
import { AuthServiceContext } from './features/auth/AuthServiceContext';
import { createFirebaseAuthService } from './features/auth/firebase/createFirebaseAuthService';
import { listenToAuth } from './features/auth/listenToAuth';
import { DataServicesContext, type DataServices } from './app/DataServicesContext';
import { createFirestoreJournal } from './features/journal/firebase/createFirestoreJournal';
import { createGeminiAnalyst } from './features/journal/firebase/createGeminiAnalyst';
import { withBackup } from './features/journal/withBackup';
import { withRetry } from './features/journal/withRetry';
import { createFirestoreProgress } from './features/progress/firebase/createFirestoreProgress';
import { createDeviceNarrator } from './features/narration/createDeviceNarrator';
import { createGeminiNarrator } from './features/narration/firebase/createGeminiNarrator';
import { aiApp, auth, db } from './services/firebase';
import './index.css';
import './styles/theme.css';

// Speech needs a text-to-speech model. A text model (like gemini-3.5-flash) answers with words
// and no sound, so a name without "tts" is ignored.
function ttsModel() {
  const wanted = import.meta.env.VITE_GEMINI_TTS_MODEL;
  if (!wanted) return 'gemini-3.8-flash-tts';
  if (/tts/i.test(wanted)) return wanted;
  console.warn(`VITE_GEMINI_TTS_MODEL "${wanted}" is not a text-to-speech model; using gemini-3.8-flash-tts.`);
  return 'gemini-3.8-flash-tts';
}

// The only place that chooses which providers the app uses
const authService = auth ? createFirebaseAuthService(auth) : null;
const analystFor = (model: string) => withRetry(createGeminiAnalyst(aiApp!, model));
const dataServices: DataServices | null = db
  ? {
      progress: createFirestoreProgress(db),
      journal: createFirestoreJournal(db),
      analyst: aiApp
        ? withBackup(
            analystFor(import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.8-flash'),
            analystFor(import.meta.env.VITE_GEMINI_BACKUP_MODEL || 'gemini-3.5-flash-lite'),
          )
        : null,
      voices: {
        ai: aiApp
          ? createGeminiNarrator(
              aiApp,
              ttsModel(),
            )
          : null,
        device: createDeviceNarrator(),
      },
    }
  : null;
listenToAuth(authService, store.dispatch);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthServiceContext value={authService}>
      <DataServicesContext value={dataServices}>
        <Provider store={store}>
          <RouterProvider router={router} />
        </Provider>
      </DataServicesContext>
    </AuthServiceContext>
  </React.StrictMode>
);
