import ExpoDashboard from './ExpoDashboard';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  return (
    <LanguageProvider>
      <ExpoDashboard />
    </LanguageProvider>
  );
}
