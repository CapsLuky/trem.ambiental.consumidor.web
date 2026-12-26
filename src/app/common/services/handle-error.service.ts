import { Language } from 'src/app/language';
import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HandleErrorService {
  constructor(private i18n?: Language) {}
  private text(value: string) { return this.i18n?.t(value) ?? value; }
  handleError(response: HttpErrorResponse) {
    const body = response.error;
    const mensagem = response.status === 403
      ? this.text('Seu perfil não tem acesso a esta operação.')
      : this.text('Não foi possível concluir a operação. Tente novamente.');
    return of({
      success: false,
      payload: body?.payload,
      errors: body?.errors ?? body?.erro ?? [{ tipo: 'error', titulo: this.text('Erro'), mensagem }],
      messages: []
    });
  }
}
