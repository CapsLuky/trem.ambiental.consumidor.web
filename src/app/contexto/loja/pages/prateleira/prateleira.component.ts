import { useLanguage } from 'src/app/language';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Goal, ProgramApi } from 'src/app/program';
import { TokenService } from '../../../autenticacao/services/token.service';
import { IProduto } from '../../models/IProduto';

@Component({
  selector: 'app-prateleira',
  templateUrl: './prateleira.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PrateleiraComponent {
  readonly i18n = useLanguage('rewards', () => this.refresh());
  api = inject(ProgramApi);
  router = inject(Router);
  route = inject(ActivatedRoute);
  user = inject(TokenService).buscarTokenModel();
  products: IProduto[] = [];
  selected?: IProduto;
  goal?: Goal;
  term = '';
  only = false;
  sort = 0;
  qty = 1;
  busy = false;
  message = '';
  top() {
    window.scrollTo(0, 0);
  }
  get visible() {
    return this.products
      .filter(
        (p) =>
          p.nome.toLowerCase().includes(this.term.trim().toLowerCase()) &&
          (!this.only || (p.quantidadeEstoque && p.valorPontos <= this.goal!.saldo)),
      )
      .sort((a, b) => (this.sort ? (a.valorPontos - b.valorPontos) * this.sort : a.id - b.id));
  }
  async refresh() {
    const id = this.selected?.id;
    await this.ngOnInit();
    this.selected = this.products.find(p => p.id === id);
  }
  async ngOnInit() {
    try {
      [this.goal, this.products] = await Promise.all([
        this.api.request<Goal>('Metas/atual'),
        this.api.request<IProduto[]>('Catalogo/Produto/app'),
      ]);
      this.selected = this.products.find((p) => p.id === Number(this.route.snapshot.queryParams.produto));
    } catch {
      this.message = this.i18n.t('Catálogo indisponível.');
    }
  }
  async save(p: IProduto, goal: boolean) {
    if (this.busy) return;
    this.busy = true;
    try {
      if (goal) await this.api.request<Goal>('Metas/atual', 'PUT', { idProduto: p.id });
      else
        await this.api.request<boolean>('Carrinho/enviarItemParaCarrinho', 'POST', {
          idUsuario: Number(this.user.usuarioId),
          idProduto: p.id,
          quantidade: this.qty,
        });
      await this.router.navigateByUrl(goal ? '/home' : '/loja/carrinho');
    } catch {
      this.message = this.i18n.t('Não foi possível concluir. Verifique o estoque e tente novamente.');
    } finally {
      this.busy = false;
    }
  }
}
