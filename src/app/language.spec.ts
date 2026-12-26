import { TestBed } from '@angular/core/testing';
import { detectLanguage, Language } from './language';

describe('Language', () => {
  it('uses saved preference, then the first supported browser locale, then English', () => {
    expect(detectLanguage('pt-BR', ['en-US'])).toBe('pt-BR');
    expect(detectLanguage('en', ['pt-BR'])).toBe('en');
    expect(detectLanguage(null, ['fr', 'pt-PT', 'en'])).toBe('pt-BR');
    expect(detectLanguage(null, ['en-GB', 'pt'])).toBe('en');
    expect(detectLanguage('unknown', ['ja'])).toBe('en');
  });

  it('formats São Paulo wall dates and decimal quantities without changing values', () => {
    const language = TestBed.inject(Language);
    for (const locale of ['pt-BR', 'en'] as const) {
      language.locale.set(locale);
      const en = locale === 'en';
      expect(language.date('2026-12-26')).toBe(en ? '12/26/2026' : '26/12/2026');
      expect(language.date('2026-12-26T14:30:00', 'dd/MM/yyyy HH:mm')).toContain(en ? '2:30 PM' : '14:30');
      expect(language.number(1.5)).toBe(en ? '1.5' : '1,5');
      expect(language.number(1250)).toBe(en ? '1,250' : '1.250');
      expect(language.number(87.5) + '%').toBe(en ? '87.5%' : '87,5%');
      expect(language.display('Original', '  ')).toBe('Original');
      expect(language.display('Original', 'Translated')).toBe(en ? 'Translated' : 'Original');
    }
  });
});
