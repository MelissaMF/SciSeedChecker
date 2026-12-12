import './ui/styles.css';
import { initLocale } from './i18n/index.ts';
import { mountApp } from './ui/app.ts';

initLocale();

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) {
  throw new Error('#app root missing');
}

mountApp(root);
