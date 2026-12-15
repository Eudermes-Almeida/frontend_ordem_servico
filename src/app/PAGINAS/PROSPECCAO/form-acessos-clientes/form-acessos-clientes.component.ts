import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';
import { AcessoCliente, EnvioSemAcesso } from '../../../modelo/Prospeccao';
import { ProspeccaoService } from '../../../servico/prospeccao.service';

/**
 * Prospecção > Acessos dos Clientes: quem abriu o QR da etiqueta, o link do WhatsApp ou a carta,
 * e quem recebeu a mensagem de WhatsApp e não abriu o link.
 */
@Component({
  selector: 'app-form-acessos-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './form-acessos-clientes.component.html',
  styleUrls: [
    '../form-prospeccao/form-prospeccao.component.css',               // mesmo visual da prospecção
    '../form-whatsapp-clientes/form-whatsapp-clientes.component.css', // abas e totalizador
    './form-acessos-clientes.component.css',
  ]
})
export class FormAcessosClientesComponent implements OnInit {

  aba: 'acessos' | 'envios' = 'acessos';

  inicio = '';
  fim = '';
  origem: '' | 'ETIQUETA' | 'WHATSAPP' | 'CARTA' = '';
  cliente = '';
  soVencidos = false;
  /** aba de envios */
  situacao: '' | 'SIM' | 'NAO' | 'DUVIDA' = '';

  acessos: AcessoCliente[] = [];
  envios: EnvioSemAcesso[] = [];
  registroDesde: string | null = null;

  carregando = false;
  pesquisou = false;
  erro = '';

  /** janela "Aparelhos da loja" */
  equipeAberta = false;
  urlEquipe = '';
  qrEquipe = '';

  constructor(private servico: ProspeccaoService) { }

  ngOnInit(): void {
    this.periodo('mes');
    this.buscar();
  }

  periodo(tipo: 'hoje' | 'semana' | 'mes'): void {
    const hoje = new Date();
    const i = new Date(hoje);
    if (tipo === 'semana') i.setDate(hoje.getDate() - 6);
    if (tipo === 'mes') i.setDate(hoje.getDate() - 29);
    this.inicio = this.iso(i);
    this.fim = this.iso(hoje);
  }

  get periodoInvalido(): boolean {
    return !this.inicio || !this.fim || this.inicio > this.fim;
  }

  buscar(): void {
    if (this.periodoInvalido) return;
    this.erro = '';
    this.carregando = true;
    this.servico.relatorioAcessos(this.inicio, this.fim).subscribe({
      next: (r) => {
        this.acessos = r.acessos ?? [];
        this.envios = r.envios ?? [];
        this.registroDesde = r.registroDesde;
        this.urlEquipe = r.urlEquipe;
        this.pesquisou = true;
        this.carregando = false;
      },
      error: (e) => {
        this.acessos = [];
        this.envios = [];
        this.pesquisou = false;
        this.carregando = false;
        this.erro = typeof e?.error === 'string' && e.error
          ? e.error
          : 'Erro ao consultar o servidor. Verifique se o backend está rodando.';
      }
    });
  }

  // ------------------------------------------------------------ listas com os filtros da tela

  get acessosVisiveis(): AcessoCliente[] {
    return this.acessos.filter(a => this.combina(a) && this.daOrigem(a) > 0);
  }

  get enviosVisiveis(): EnvioSemAcesso[] {
    return this.envios.filter(e => this.combina(e)
      && (!this.situacao || this.situacao === this.situacaoEnvio(e)));
  }

  /** enviado antes de o registro começar e sem acesso: não há como afirmar que não abriu */
  situacaoEnvio(e: EnvioSemAcesso): 'SIM' | 'NAO' | 'DUVIDA' {
    return e.abriuEm ? 'SIM' : e.antesDoRegistro ? 'DUVIDA' : 'NAO';
  }

  private combina(c: { codcli: number; fantasia: string; vencidos: number }): boolean {
    if (this.soVencidos && !c.vencidos) return false;
    const t = this.semAcento(this.cliente);
    return !t || String(c.codcli) === t || this.semAcento(c.fantasia).includes(t);
  }

  private semAcento(s: string | null): string {
    return (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase();
  }

  private daOrigem(a: AcessoCliente): number {
    return this.origem === 'ETIQUETA' ? a.acessosEtiqueta
      : this.origem === 'WHATSAPP' ? a.acessosWhatsapp
        : this.origem === 'CARTA' ? a.acessosCarta : a.acessos;
  }

  soma(campo: 'acessos' | 'acessosEtiqueta' | 'acessosWhatsapp' | 'acessosCarta'): number {
    return this.acessosVisiveis.reduce((t, a) => t + a[campo], 0);
  }

  get comVencidos(): number {
    return this.acessosVisiveis.filter(a => a.vencidos > 0).length;
  }

  // ------------------------------------------------------------ totais dos envios

  get enviosAbertos(): number {
    return this.envios.filter(e => this.situacaoEnvio(e) === 'SIM').length;
  }

  get enviosNaoAbertos(): number {
    return this.envios.filter(e => this.situacaoEnvio(e) === 'NAO').length;
  }

  get enviosSemComoSaber(): number {
    return this.envios.filter(e => this.situacaoEnvio(e) === 'DUVIDA').length;
  }

  // ------------------------------------------------------------ aparelhos da loja

  abrirEquipe(): void {
    this.equipeAberta = true;
    this.qrEquipe = '';
    QRCode.toDataURL(this.urlEquipe, { margin: 2, width: 260 })
      .then((u: string) => this.qrEquipe = u)
      .catch(() => this.qrEquipe = '');
  }

  // ------------------------------------------------------------ formatação

  /** 'yyyy-MM-ddTHH:mm' -> 'dd/MM/yyyy HH:mm' */
  dataHoraBr(iso: string | null): string {
    if (!iso) return '';
    const [a, m, d] = iso.substring(0, 10).split('-');
    return `${d}/${m}/${a} ${iso.substring(11, 16)}`.trim();
  }

  private iso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
