import { Component, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { NzI18nService, en_US, pt_BR } from 'ng-zorro-antd/i18n';
import { enUS, ptBR } from 'date-fns/locale';
import { Subject } from 'rxjs';

export type Locale = 'en' | 'pt-BR';
const preference = 'trem.language';
export function detectLanguage(saved: string | null, languages: readonly string[]): Locale {
  if (saved === 'en' || saved === 'pt-BR') return saved;
  for (const language of languages) {
    if (/^pt(-|$)/i.test(language)) return 'pt-BR';
    if (/^en(-|$)/i.test(language)) return 'en';
  }
  return 'en';
}

@Injectable({ providedIn: 'root' })
export class Language {
  private readonly engine = inject(TranslocoService, { optional: true });
  private readonly nz = inject(NzI18nService, { optional: true });
  private loaded = new Map<string, Promise<void>>();
  private scopes = new Set(['common', 'validation']);
  private revision = signal(0);
  private requested: Locale = 'en';
  readonly locale = signal<Locale>('en');
  readonly changed = new Subject<void>();
  get english() {
    return this.locale() === 'en';
  }
  get region() {
    return this.english ? 'en-US' : 'pt-BR';
  }
  saoPauloNow() {
    const values = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
    return new Date(values.replace(' ', 'T'));
  }
  get dateFormat() {
    return this.english ? 'MM/dd/yyyy' : 'dd/MM/yyyy';
  }
  private formatters = { en: new Intl.NumberFormat('en-US'), 'pt-BR': new Intl.NumberFormat('pt-BR') };
  get numbers() {
    return this.formatters[this.locale()];
  }
  number(value: number | string | undefined | null) {
    return value == null ? '—' : this.numbers.format(Number(value));
  }
  date(value: string | null | undefined, pattern = 'dd/MM/yyyy') {
    if (!value) return '';
    // API timestamps are São Paulo wall times without an offset.
    const date = new Date(value.length === 10 ? value + 'T00:00:00' : value);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleString(this.region, {
      day: '2-digit',
      month: '2-digit',
      year: pattern.includes('yyyy') ? 'numeric' : pattern.includes('yy') ? '2-digit' : undefined,
      ...(pattern.includes('HH') ? ({ hour: 'numeric', minute: '2-digit' } as const) : {}),
    });
  }
  display(original: string, english?: string) {
    return this.english && english?.trim() ? english : original;
  }
  notification(message: { code?: string; mensagem: string }) {
    const labels: Record<string, string> = {
      TA003: 'Email ou senha incorretos',
      TA084: 'Sua conta não está ativa',
      TA085: 'Usuário ou Senha incorretos',
      TA086: 'Senha atual incorreta',
      TA116: 'Valor inválido.',
    };
    return labels[message.code ?? ''] ?? message.mensagem;
  }
  records(count: number) {
    return this.t(count === 1 ? '{{count}} registro' : '{{count}} registros', { count: this.number(count) });
  }
  points(count: number) {
    return this.t(count === 1 ? '{{count}} ponto' : '{{count}} pontos', { count: this.number(count) });
  }
  t(source: string | undefined | null, params?: Record<string, string>): string {
    this.revision();
    if (!source) return '';
    const lang = this.locale();
    if (this.engine && Object.prototype.hasOwnProperty.call(this.engine.getTranslation(lang), source))
      return this.engine.translate(source, params, lang);
    return source.replace(/{{(\w+)}}/g, (_, name) => params?.[name] ?? '');
  }
  load(scope: string, lang = this.locale()) {
    this.scopes.add(scope);
    if (this.requested !== lang) this.load(scope, this.requested);
    const path = '/assets/i18n/' + lang + '/' + scope + '.json';
    if (!this.loaded.has(path) && this.engine) {
      const request = fetch(path)
        .then((response) => {
          if (!response.ok) throw new Error('Translation unavailable');
          return response.json();
        })
        .then((data) => {
          this.engine!.setTranslation(data, lang, { merge: true });
          this.revision.update((n) => n + 1);
        })
        .catch(() => {
          this.loaded.delete(path);
        });
      this.loaded.set(path, request);
    }
    return this.loaded.get(path);
  }
  async select(lang: Locale, persist = true) {
    this.requested = lang;
    await Promise.all([...this.scopes].map((scope) => this.load(scope, lang)));
    if (this.requested !== lang) return;
    if (persist) {
      try {
        localStorage.setItem(preference, lang);
      } catch {
        /* Private browsing can block storage. */
      }
    }
    this.engine?.setActiveLang(lang);
    this.locale.set(lang);
    document.documentElement.lang = this.region;
    this.nz?.setLocale(this.english ? en_US : pt_BR);
    this.nz?.setDateLocale(this.english ? enUS : ptBR);
    this.changed.next();
  }
  initialize() {
    let saved = null;
    try {
      saved = localStorage.getItem(preference);
    } catch {
      /* Use browser preferences. */
    }
    return this.select(detectLanguage(saved, navigator.languages), false);
  }
}

// Bind read-only refreshes to the lifetime of the current view.
export function useLanguage(scope: string, refresh?: () => void) {
  const i18n = inject(Language);
  i18n.load(scope);
  if (refresh) {
    const subscription = i18n.changed.subscribe(refresh);
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
  return i18n;
}

@Component({
  selector: 'ta-language',
  template: `<label>
    <!-- Lucide Languages, licensed under assets/lucide-license.txt -->
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10m2-4h6" />
    </svg>
    {{ i.english ? 'EN' : 'PT' }}
    <select
      [attr.aria-label]="i.english ? 'Language' : 'Idioma'"
      [value]="i.locale()"
      (change)="i.select($any($event.target).value)"
    >
      <option value="en" lang="en-US">English (US)</option>
      <option value="pt-BR" lang="pt-BR">Português (Brasil)</option>
    </select>
  </label>`,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
    label {
      position: relative;
      display: inline-flex;
      gap: 5px;
      align-items: center;
      cursor: pointer;
      color: #075941;
      background: white;
      border: 1px solid #c6dbd2;
      border-radius: 12px;
      padding: 0 8px;
      height: 40px;
      font:
        700 12px Inter,
        sans-serif;
    }
    label:focus-within {
      outline: 3px solid #0e7490;
      outline-offset: 2px;
    }
    select {
      cursor: pointer;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
    }
    :host(.auth) {
      position: absolute;
      right: 14px;
      top: 12px;
      z-index: 2;
    }
  `,
})
export class LanguageSelector {
  i = inject(Language);
}
