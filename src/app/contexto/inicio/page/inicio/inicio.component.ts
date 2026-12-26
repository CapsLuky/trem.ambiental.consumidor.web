import { useLanguage } from 'src/app/language';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TokenService } from '../../../autenticacao/services/token.service';
@Component({
  selector: 'page-inicio',
  standalone: false,
  templateUrl: './inicio.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class InicioComponent {
  readonly i18n = useLanguage('common');
  router = inject(Router);
  token = inject(TokenService);
  user = this.token.buscarTokenModel();
  ngOnInit() {
    if (localStorage.getItem('PCA') === 'false')
      this.router.navigateByUrl('/primeiro-cadastro/dados-pessoais');
  }
  role = Number(this.user.role[0]);
  exit() {
    this.token.logout();
    this.router.navigate(['/login']);
  }
  links =
    this.role === 4
      ? [
          ['Início do portal', '/home', 'House'],
          ['Histórico', '/reciclado', 'History'],
          ['Perfil pessoal', '/cadastro/dados-pessoais', 'UserRound'],
        ]
      : [
          ['Início do portal', '/home', 'House'],
          ['Recompensas', '/loja/prateleira', 'Gift'],
          ['Meu impacto', '/impacto', 'Leaf'],
          ['Pedidos', '/loja/pedido', 'ClipboardList'],
          ['Perfil pessoal', '/cadastro/dados-pessoais', 'UserRound'],
        ];
}
