import { createElement, type ComponentProps, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { PostTemplates } from './components/PostTemplates';
import { TemplateChoice } from './components/TemplateChoice';
import { TemplatesPage } from './components/TemplatesPage';
import './styles.css';

export { makeCovers, saveCover } from './utils/covers';
export { loadCustomTemplates } from './utils/customTemplates';

const SCREENS = { TemplatesPage, PostTemplates, TemplateChoice };

export type ScreenName = keyof typeof SCREENS;
export type ScreenProps<Name extends ScreenName> = ComponentProps<(typeof SCREENS)[Name]>;

/** Shows one of the screens in an element of the Vue app. */
export function mount<Name extends ScreenName>(host: HTMLElement, name: Name) {
  const root = createRoot(host);
  return {
    render: (props: ScreenProps<Name>) => root.render(createElement(SCREENS[name] as ComponentType<object>, props)),
    unmount: () => root.unmount(),
  };
}
