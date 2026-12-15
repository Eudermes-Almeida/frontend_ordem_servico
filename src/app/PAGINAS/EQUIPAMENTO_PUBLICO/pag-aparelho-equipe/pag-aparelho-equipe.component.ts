import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcessoService } from '../../../servico/acesso.service';

/**
 * Página /c/equipe: marca (ou desmarca) este aparelho como sendo da loja, para os testes e
 * atendimentos da equipe não entrarem no relatório "Acessos dos clientes".
 * A marca fica só neste navegador. Endereço e QR: botão "Aparelhos da loja" do relatório.
 */
@Component({
  selector: 'app-pag-aparelho-equipe',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ep-pagina">
      <header class="ep-topo">
        <img class="ep-logo" src="assets/logo-so-monitores.svg" alt="Só Monitores & Nobreaks">
        <div class="ep-titulo">Aparelho da equipe</div>
      </header>
      <main class="ep-conteudo">
        <section class="ep-card">
          <div class="ep-equip">{{ marcado ? 'Este aparelho está marcado como da equipe' : 'Este aparelho conta como cliente' }}</div>
          <p class="ep-obs">
            {{ marcado
              ? 'O que for aberto aqui não entra no relatório de acessos dos clientes.'
              : 'Use o botão abaixo somente em celulares e computadores da Só Monitores.' }}
          </p>
          <p class="ep-obs" *ngIf="falhou"><b>O navegador não guardou a marca.</b> Saia da aba anônima e tente de novo.</p>
        </section>
        <button type="button" class="ep-btn-acordeao" (click)="alternar()">
          <i class="bi" [class.bi-check2-circle]="!marcado" [class.bi-x-circle]="marcado"></i>
          <span>{{ marcado ? 'Desmarcar este aparelho' : 'Marcar como aparelho da equipe' }}</span>
        </button>
      </main>
      <footer class="ep-rodape">Só Monitores · Assistência técnica</footer>
    </div>
  `,
  // mesmo visual da página do QR
  styleUrl: '../pag-equipamento-publico/pag-equipamento-publico.component.css'
})
export class PagAparelhoEquipeComponent {

  marcado: boolean;
  falhou = false;

  constructor(private acesso: AcessoService) {
    this.marcado = acesso.aparelhoDaEquipe();
  }

  alternar(): void {
    this.falhou = !this.acesso.marcarAparelhoDaEquipe(!this.marcado);
    this.marcado = this.acesso.aparelhoDaEquipe();
  }
}
