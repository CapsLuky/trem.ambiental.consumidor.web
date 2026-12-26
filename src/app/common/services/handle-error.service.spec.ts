import { HttpErrorResponse } from '@angular/common/http';
import { HandleErrorService } from './handle-error.service';

describe('HandleErrorService', () => {
  for (const key of ['erro', 'errors']) {
    it('reads the ' + key + ' envelope', () => {
      const errors = [{ mensagem: 'Saldo insuficiente' }];
      new HandleErrorService().handleError(new HttpErrorResponse({ error: { [key]: errors } }))
        .subscribe(result => {
          expect(result.success).toBeFalse();
          expect(result.errors).toEqual(errors);
        });
    });
  }

  it('handles authorization failures without a response body', () => {
    new HandleErrorService().handleError(new HttpErrorResponse({ status: 403 }))
      .subscribe(result => expect(result.errors[0].mensagem).toContain('perfil'));
  });
});
