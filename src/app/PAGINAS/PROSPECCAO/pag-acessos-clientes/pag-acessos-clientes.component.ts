import { Component } from '@angular/core';
import { CabecalhoComponent } from '../../HOME/cabecalho/cabecalho.component';
import { MenuLateralComponent } from '../../HOME/menu-lateral/menu-lateral.component';
import { RodapeComponent } from '../../HOME/rodape/rodape.component';
import { FormAcessosClientesComponent } from '../form-acessos-clientes/form-acessos-clientes.component';

@Component({
  selector: 'app-pag-acessos-clientes',
  standalone: true,
  imports: [CabecalhoComponent, MenuLateralComponent, FormAcessosClientesComponent, RodapeComponent],
  template: `
    <div class="todo">
      <app-cabecalho></app-cabecalho>
      <app-menu-lateral></app-menu-lateral>
      <app-form-acessos-clientes></app-form-acessos-clientes>
      <app-rodape></app-rodape>
    </div>
  `,
  styleUrl: '../pag-prospeccao/pag-prospeccao.component.css'
})
export class PagAcessosClientesComponent {

}
