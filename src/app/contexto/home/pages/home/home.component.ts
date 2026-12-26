import { useLanguage } from 'src/app/language';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Impact, Goal, ProgramApi } from 'src/app/program';
import { Plot } from 'src/app/chart';
import { TokenService } from '../../../autenticacao/services/token.service';
import { IProduto } from '../../../loja/models/IProduto';

interface Badge {
  nome: string;
  atual: number;
  alvo: number;
  unidade: string;
}
@Component({
  selector: 'page-home',
  templateUrl: './home.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class HomeComponent {
  readonly i18n = useLanguage('achievements', () => this.ngOnInit());
  api = inject(ProgramApi);
  user = inject(TokenService).buscarTokenModel();
  detail = inject(Router).url.startsWith('/impacto');
  icons = ['Leaf', 'Sprout', 'TreePine', 'Trees', 'Award', 'Recycle', 'CalendarDays', 'Gift'];
  data?: Impact;
  badges: Badge[] = [];
  offers: IProduto[] = [];
  pending?: Impact['pedidos'][number];
  monthly!: Plot;
  distribution!: Plot;
  error = false;
  get fmt() { return this.i18n.numbers; }
  async ngOnInit() {
    if (Number(this.user.role[0]) !== 3) return;
    try {
      const [data, badges, offers] = await Promise.all([
        this.api.request<Impact>('Impacto/meu'),
        this.api.request<Badge[]>('Conquistas/minhas'),
        this.detail ? [] : this.api.request<IProduto[]>('Catalogo/Produto/app'),
      ]);
      this.badges = badges;
      this.pending = data.pedidos.find((o) => o.estado === 1);
      this.offers = offers
        .filter((p) => p.quantidadeEstoque > 0 && p.valorPontos <= data.objetivo.saldo)
        .slice(0, 4);
      const aggregate = (key: (a: Impact['atividades'][number]) => string): Plot => {
        const sums = new Map<string, number>();
        for (const item of [...data.atividades].reverse())
          sums.set(key(item), (sums.get(key(item)) ?? 0) + item.kg);
        return { labels: [...sums.keys()], values: [...sums.values()].map((v) => Number(v.toFixed(3))) };
      };
      this.monthly = aggregate((a) => a.data.slice(0, 7));
      this.distribution = aggregate((a) => a.nome);
      this.data = data;
    } catch {
      this.error = true;
    }
  }
  async remove() {
    try {
      this.data!.objetivo = await this.api.request<Goal>('Metas/atual', 'DELETE');
    } catch {
      this.error = true;
    }
  }
}
