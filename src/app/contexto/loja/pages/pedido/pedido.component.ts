import { useLanguage } from 'src/app/language';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ProgramApi, Impact } from 'src/app/program';
@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.component.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PedidoComponent {
  readonly i18n = useLanguage('orders', () => this.ngOnInit());
  api = inject(ProgramApi);
  data?: Impact;
  error = false;
  async ngOnInit() {
    try {
      this.data = await this.api.request<Impact>('Impacto/meu');
    } catch {
      this.error = true;
    }
  }
}
