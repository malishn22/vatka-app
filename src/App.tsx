import { useUIStore } from './store/uiStore';
import { Layout } from './components/layout/Layout';
import { StartupGate } from './components/layout/StartupGate';
import { LanguagesView } from './components/languages/LanguagesView';
import { WordPairsView } from './components/wordpairs/WordPairsView';
import { PlayView } from './components/play/PlayView';
import { SettingsView } from './components/settings/SettingsView';
import { DragProvider } from './context/DragContext';

function App() {
  const { currentView } = useUIStore();

  return (
    <StartupGate>
    <DragProvider>
    <Layout>
      {currentView === 'languages' && <LanguagesView />}
      {currentView === 'wordpairs' && <WordPairsView />}
      {currentView === 'play' && <PlayView />}
      {currentView === 'settings' && <SettingsView />}
    </Layout>
    </DragProvider>
    </StartupGate>
  );
}

export default App;
