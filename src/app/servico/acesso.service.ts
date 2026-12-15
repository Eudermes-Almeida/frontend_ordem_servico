import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { urlBackend } from './etiqueta.service';

export type OrigemAcesso = 'ETIQUETA' | 'WHATSAPP' | 'CARTA';
export type AcaoAcesso = 'PAGINA' | 'HISTORICO' | 'BATERIAS';

/** aparelho da loja: não entra no relatório "Acessos dos clientes" */
const CHAVE_EQUIPE = 'aparelhoDaEquipe';
/** visita em andamento: { id, em } */
const CHAVE_VISITA = 'visitaCliente';
/** sem uso por mais que isso = visita nova */
const DURACAO_VISITA_MS = 30 * 60 * 1000;

/**
 * Avisa o backend do que o cliente abriu nas páginas públicas (/e/ e /c/).
 * Não envia nada sobre a pessoa: só um número sorteado que vale para a visita.
 * Se falhar, a página do cliente continua normal.
 */
@Injectable({
  providedIn: 'root'
})
export class AcessoService {

  /** usado quando o navegador não deixa guardar nada */
  private visitaDaPagina = this.sortear();

  constructor(private http: HttpClient) { }

  registrar(codigo: string, origem: OrigemAcesso, acao: AcaoAcesso): void {
    if (this.aparelhoDaEquipe()) return;
    this.http.post(urlBackend() + 'publico/acesso', { codigo, origem, acao, visita: this.visita() })
      .subscribe({ error: () => { } });
  }

  aparelhoDaEquipe(): boolean {
    try { return localStorage.getItem(CHAVE_EQUIPE) === '1'; } catch { return false; }
  }

  /** @returns false quando o navegador não deixou guardar a marca */
  marcarAparelhoDaEquipe(marcar: boolean): boolean {
    try {
      if (marcar) localStorage.setItem(CHAVE_EQUIPE, '1');
      else localStorage.removeItem(CHAVE_EQUIPE);
    } catch { }
    return this.aparelhoDaEquipe() === marcar;
  }

  private visita(): string {
    try {
      const agora = Date.now();
      const v = JSON.parse(localStorage.getItem(CHAVE_VISITA) || 'null');
      const id = v?.id && agora - v.em < DURACAO_VISITA_MS ? v.id : this.sortear();
      localStorage.setItem(CHAVE_VISITA, JSON.stringify({ id, em: agora }));
      return id;
    } catch {
      return this.visitaDaPagina;
    }
  }

  /** crypto.randomUUID não existe em http:// (rede da loja), por isso getRandomValues */
  private sortear(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  }
}
