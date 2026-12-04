import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { HospitalApi } from '../../core/hospitais/hospital';
import { SugestaoApi } from '../../core/sugestoes/sugestao';
import { FeedbackApi } from '../../core/feedbacks/feedback';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly auth = inject(Auth);
  private readonly api = inject(HospitalApi);
  private readonly sugestoes = inject(SugestaoApi);
  private readonly feedbacks = inject(FeedbackApi);

  protected readonly usuario = this.auth.usuario;

  /** Total de hospitais (ativos + inativos) — KPI real da E7-02. `null` = indisponível. */
  protected readonly totalHospitais = signal<number | null>(null);
  protected readonly carregandoTotal = signal(true);

  /** Sugestões aguardando moderação (E1-06/E7-09). `null` = indisponível. */
  protected readonly sugestoesPendentes = signal<number | null>(null);
  protected readonly carregandoSugestoes = signal(true);

  /** Feedbacks recebidos nos últimos 90 dias, de todos os hospitais. `null` = indisponível. */
  protected readonly feedbacks90Dias = signal<number | null>(null);
  protected readonly carregandoFeedbacks = signal(true);

  ngOnInit(): void {
    this.api.listar({ status: 'TODOS', size: 1 }).subscribe({
      next: (r) => {
        this.totalHospitais.set(r.totalElements);
        this.carregandoTotal.set(false);
      },
      error: () => {
        // mantém null → o card mostra "—" em vez de um número inventado
        this.carregandoTotal.set(false);
      },
    });

    // size=1: só o totalElements interessa, não a fila em si.
    this.sugestoes.listar('PENDENTE', 0, 1).subscribe({
      next: (r) => {
        this.sugestoesPendentes.set(r.totalElements);
        this.carregandoSugestoes.set(false);
      },
      error: () => {
        // mesmo critério do total de hospitais: "—" em vez de um zero falso
        this.carregandoSugestoes.set(false);
      },
    });

    this.feedbacks.contagem().subscribe({
      next: (r) => {
        this.feedbacks90Dias.set(r.total);
        this.carregandoFeedbacks.set(false);
      },
      error: () => {
        this.carregandoFeedbacks.set(false);
      },
    });
  }
}
