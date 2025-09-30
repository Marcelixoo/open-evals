import { Route, Routes } from 'react-router';
import { AppShell } from '@/blocks/AppShell';

export const App = () => {
  return (
    <Routes>
      <Route index element={<AppShell />} />
    </Routes>
  );
};

export default App;
