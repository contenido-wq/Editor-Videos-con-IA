import {Config} from '@remotion/cli/config';
import {existsSync} from 'fs';
// Si hay un Chromium local (por ejemplo en un contenedor), úsalo; si no, Remotion descarga el suyo.
const chrome = process.env.REMOTION_CHROME ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(chrome)) Config.setBrowserExecutable(chrome);
Config.setConcurrency(4);
Config.setVideoImageFormat('jpeg');
