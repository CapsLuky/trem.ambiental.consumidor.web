import { useLanguage } from 'src/app/language';
import { inject } from '@angular/core';
import { ProgramApi, Goal } from 'src/app/program';
import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { CarrinhoService } from './../../services/carrinho.service';
import { ICarrinho } from './../../models/ICarrinho';
import { TokenService } from '../../../autenticacao/services/token.service';
import { PedidoItemModel } from '../../models/PedidoItem.model';

@Component({
  selector: 'app-carrinho',
  templateUrl: './carrinho.component.html',
  styleUrls: ['./carrinho.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CarrinhoComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('orders', () => this.buscarCarrinho());
  private _timer = 0;
  public carrinho: ICarrinho = { idPedido: 0, idUsuario: 0, valorTotal: 0, validade: '', items: [] };
  public onBtnRemoverLoad = false;
  public onBtnFazerPedidoLoad = false;
  public onBuscarCarrinhoLoad = false;
  public quantidade = 1;
  public idUsuario = 0;

  public placeholder = '';

  private _destroySubscribes$ = new Subject<void>();

  constructor(
    private readonly _notificao: NzNotificationService,
    private readonly _tokenService: TokenService,
    private readonly _router: Router,
    private readonly _carrinhoService: CarrinhoService,
  ) {
    const tokenModel = this._tokenService.buscarTokenModel();
    this.idUsuario = Number(tokenModel.usuarioId);
  }

  api = inject(ProgramApi);
  saldo = 0;
  confirmed = false;
  review = false;
  ngOnInit(): void {
    this.api
      .request<Goal>('Metas/atual')
      .then((g) => (this.saldo = g.saldo))
      .catch(() => this._notificao.error(this.i18n.t('Erro'), this.i18n.t('Saldo indisponível.')));
    this.buscarCarrinho();
  }

  private buscarCarrinho() {
    this.onBuscarCarrinhoLoad = true;
    this._carrinhoService
      .buscarCarrinho(this.idUsuario)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBuscarCarrinhoLoad = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          this.carrinho = result.payload;

          if (this.carrinho !== null) {
            this.carrinho.items.forEach((element) => {
              element.imagem = '../../../../../assets/foto-produtos/' + element.idProduto + '.jpg';
            });
          }

          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  onBtnFazerPedido() {
    if (this.onBtnFazerPedidoLoad || this.confirmed) return;
    this.onBtnRemoverLoad = true;
    this.onBtnFazerPedidoLoad = true;
    this._carrinhoService
      .iniciarPedido(this.idUsuario)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnRemoverLoad = false;
          this.onBtnFazerPedidoLoad = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          this.confirmed = !!result.payload;
          if (!this.confirmed)
            this._notificao.warning(this.i18n.t('Pedido não confirmado'), this.i18n.t('Confira o saldo e o estoque.'));
          if (result.payload)
            this._notificao.success(this.i18n.t('Pedido confirmado'), this.i18n.t('Consulte a entrega em Meus pedidos.'));
          this.buscarCarrinho();

          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  onBtnRemoverItem(idProduto: number) {
    const item: PedidoItemModel = {
      IdProduto: idProduto,
      IdUsuario: this.idUsuario,
      Quantidade: 0,
    };

    this.onBtnRemoverLoad = true;
    this.onBtnFazerPedidoLoad = true;
    this._carrinhoService
      .removerItemDoCarrinho(item)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnRemoverLoad = false;
          this.onBtnFazerPedidoLoad = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          this.buscarCarrinho();

          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  onInputNumberAtualizarItem(quantidade: number, idProduto: number) {
    const item: PedidoItemModel = {
      IdProduto: idProduto,
      IdUsuario: this.idUsuario,
      Quantidade: quantidade,
    };

    this.onBtnRemoverLoad = true;
    this.onBtnFazerPedidoLoad = true;

    clearTimeout(this._timer);

    this._timer = window.setTimeout(() => {
      this._carrinhoService
        .atualizarItem(item)
        .pipe(
          takeUntil(this._destroySubscribes$),
          finalize(() => {
            this.onBtnRemoverLoad = false;
            this.onBtnFazerPedidoLoad = false;
          }),
        )
        .subscribe((result) => {
          if (result.success) {
            this.buscarCarrinho();

            if (result.messages.length > 0)
              this._notificao.create(
                result.messages[0].tipo,
                result.messages[0].titulo,
                result.messages[0].mensagem,
              );
          } else {
            this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
          }
        });
    }, 500);
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
