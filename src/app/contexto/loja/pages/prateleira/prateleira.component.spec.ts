import { LojaModule } from '../../modules/loja.module';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrateleiraComponent } from './prateleira.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('PrateleiraComponent', () => {
  let component: PrateleiraComponent;
  let fixture: ComponentFixture<PrateleiraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [RouterTestingModule, NzModalModule, NoopAnimationsModule, LojaModule],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrateleiraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('combines stock, name and balance filters without mutating the catalog', () => {
    component.goal = {saldo: 120, meta: null, materiais: []};
    component.products = [90, 120, 130].map((valorPontos,id)=>({
      id, nome: 'Vaso '+id, valorPontos, ativo:true, quantidadeEstoque:id, quantidadeEstoqueBaixo:1,
      tipo:{nome:'Permanente',valor:0}, validade:10, imagem:'', dataCadastro:''
    }));
    component.only=true;
    component.term='VASO';
    expect(component.visible.map(p=>p.id)).toEqual([1]);
    component.only=false;
    component.sort=-1;
    expect(component.visible.map(p=>p.id)).toEqual([2,1,0]);
    expect(component.products.map(p=>p.id)).toEqual([0,1,2]);
  });
});
