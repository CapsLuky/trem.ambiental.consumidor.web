import { useLanguage } from 'src/app/language';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Goal {
  saldo: number;
  meta: {
    produto: number;
    nome: string;
    preco: number;
    estoque: number;
    faltam: number;
    progresso: number;
  } | null;
  materiais: { nome: string; kg: number }[];
}
export interface Impact {
  perfil: { nome: string; email: string; ranking: number };
  total: { kg: number; pontos: number; visitas: number; entregues: number };
  objetivo: Goal;
  atividades: { nome: string; kg: number; pontos: number; data: string }[];
  pedidos: {
    codigo: number;
    pontos: number;
    data: string;
    validade: string;
    fim: string;
    situacao: string;
    estado: number;
    itens: string;
  }[];
}
@Injectable({ providedIn: 'root' })
export class ProgramApi {
  readonly i18n = useLanguage('common');
  private http = inject(HttpClient);
  async request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await firstValueFrom(
      this.http.request<{ success: boolean; payload: T; errors: { mensagem: string }[] }>(
        method,
        '/api/v1/' + path,
        { body },
      ),
    );
    if (!response.success || response.payload === false)
      throw Error(response.errors?.[0]?.mensagem || this.i18n.t('Operação não concluída. Confira o saldo e o estoque.'));
    return response.payload;
  }
}
