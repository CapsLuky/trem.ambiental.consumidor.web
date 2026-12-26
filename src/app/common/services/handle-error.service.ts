import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HandleErrorService {
  handleError(response: HttpErrorResponse) {
    const body = response.error;
    const mensagem = response.status === 403
      ? 'Seu perfil não tem acesso a esta operação.'
      : 'Não foi possível concluir a operação. Tente novamente.';
    return of({
      success: false,
      payload: body?.payload,
      errors: body?.errors ?? body?.erro ?? [{ tipo: 'error', titulo: 'Erro', mensagem }],
      messages: []
    });
  }
}
