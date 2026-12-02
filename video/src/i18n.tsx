/**
 * All on-screen text lives in ../locales/<code>.json — one file per language.
 * To add a language: copy en.json to <code>.json, translate the values (keep the
 * keys and the {{name}} placeholder), set "dir", and add one line to LOCALES below.
 * Every video × every format is then registered automatically in the Studio.
 */
import React, {createContext, useContext, useState} from 'react';
import {fontFor} from './fonts';
import he from '../locales/he.json';
import en from '../locales/en.json';

export type Copy = typeof en;

export const LOCALES: Record<string, Copy> = {
  he,
  en,
};

type Lang = {copy: Copy; font: string; dir: 'rtl' | 'ltr'};
const Ctx = createContext<Lang>({copy: en, font: 'sans-serif', dir: 'ltr'});

export const LangProvider: React.FC<{lang: string; children: React.ReactNode}> = ({lang, children}) => {
  const copy = LOCALES[lang] ?? en;
  const [font] = useState(() => fontFor(lang));
  return <Ctx.Provider value={{copy, font, dir: copy.dir as 'rtl' | 'ltr'}}>{children}</Ctx.Provider>;
};

export const useLang = () => useContext(Ctx);
export const useCopy = () => useContext(Ctx).copy;
