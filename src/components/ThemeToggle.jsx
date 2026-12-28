import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/kit/button';
import { getTheme, toggleTheme } from '../theme.js';

export default function ThemeToggle() {
  const [theme, setThemeState] = useState(getTheme());
  const dark = theme === 'dark';
  return (
    <Button variant="ghost" size="icon" onClick={() => setThemeState(toggleTheme())}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}


