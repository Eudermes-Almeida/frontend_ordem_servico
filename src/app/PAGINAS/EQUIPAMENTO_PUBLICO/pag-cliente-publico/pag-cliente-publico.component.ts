import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { EtiquetaService } from '../../../servico/etiqueta.service';
import { AcessoService } from '../../../servico/acesso.service';
import { FrotaCliente } from '../../../modelo/Etiqueta';
import { FrotaNobreaksComponent } from '../../FROTA_NOBREAKS/frota-nobreaks/frota-nobreaks.component';

/**
 * Página pública aberta pelo link da mensagem de WhatsApp (sem login).
 * Rota: /c/:codigo  (código fixo por cliente, tabela CLIENTE_LINK)
 * Abre direto no "Status baterias de TODOS nobreaks do cliente". Nunca mostra valores.
 * ?o=carta no fim do link = QR Code da mala direta (só muda a origem no relatório de acessos).
 */
@Component({
  selector: 'app-pag-cliente-publico',
  standalone: true,
  imports: [CommonModule, FrotaNobreaksComponent],
  templateUrl: './pag-cliente-publico.component.html',
  // mesmo visual da página do QR
  styleUrl: '../pag-equipamento-publico/pag-equipamento-publico.component.css'
})
export class PagClientePublicoComponent implements OnInit {

  frota: FrotaCliente | null = null;
  carregando = true;
  naoEncontrado = false;
  erro = false;

  constructor(private route: ActivatedRoute, private servico: EtiquetaService,
              private acesso: AcessoService) { }

  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo') || '';
    this.servico.consultarFrotaPorLinkCliente(codigo).subscribe({
      next: (f) => {
        this.frota = f;
        this.carregando = false;
        const carta = this.route.snapshot.queryParamMap.get('o') === 'carta';
        this.acesso.registrar(codigo, carta ? 'CARTA' : 'WHATSAPP', 'BATERIAS');
      },
      error: (e) => {
        this.carregando = false;
        if (e?.status === 404) this.naoEncontrado = true;
        else this.erro = true;
      }
    });
  }
}
