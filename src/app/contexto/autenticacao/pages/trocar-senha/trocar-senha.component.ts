import { useLanguage } from 'src/app/language';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Location } from '@angular/common';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AutenticacaoService } from './../../services/autenticacao.service';

@Component({
    selector: 'app-trocar-senha',
    templateUrl: './trocar-senha.component.html',
    styleUrls: ['./trocar-senha.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TrocarSenhaComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('authentication');
  public senhaAtual!: string;
  public novaSenha!: string;
  public confirmarNovaSenha!: string;
  public alertaConfirmarSenha = 'Confirme a senha nova';
  public changed = false;
  public processando = false;
  public mensagemError!: string;
  public mensagemSucesso!: string;
  public loginFormInvalido = false;

  public passwordVisible1 = false;
  public password1?: string;
  public passwordVisible2 = false;
  public password2?: string;
  public passwordVisible3 = false;
  public password3?: string;

  private _destroySubscribes$ = new Subject<void>();

  constructor(private readonly _autenticacaoService: AutenticacaoService,
              private readonly _location: Location) {
  }

  ngOnInit(): void {
  }

  onClickTrocarSenha(trocarSenhaForm: NgForm): void {

    if (this.changed) {
      return this.onVoltarParaTelaAnterior();
    }

    if (!trocarSenhaForm.valid) {
      this.loginFormInvalido = true;
      trocarSenhaForm.controls.password.markAsDirty();
      trocarSenhaForm.controls.password.updateValueAndValidity();
      trocarSenhaForm.controls.novaSenha.markAsDirty();
      trocarSenhaForm.controls.novaSenha.updateValueAndValidity();
      trocarSenhaForm.controls.confirmarNovaSenha.markAsDirty();
      trocarSenhaForm.controls.confirmarNovaSenha.updateValueAndValidity();
      return;
    }

    if (this.novaSenha !== this.confirmarNovaSenha) {
      this.loginFormInvalido = true;
      this.alertaConfirmarSenha = 'Senha não confere';
      trocarSenhaForm.controls.confirmarNovaSenha.setErrors({ incorrect: true });
      return;
    }
    this.processando = true;

    this._autenticacaoService.alterarSenha(this.senhaAtual, this.novaSenha)
    .pipe(
      takeUntil(this._destroySubscribes$)
    )
    .subscribe((result)=>{
      if (result.success) {
        this.mensagemSucesso = 'Senha alterada com sucesso';
        this.mensagemError = '';
        this.changed = true;
      } else {
        this.mensagemError = this.i18n.notification(result.errors[0]);
        this.mensagemSucesso = '';
      }

      this.processando = false;
    });
  }

  onVoltarParaTelaAnterior(){
    this._location.back();
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
