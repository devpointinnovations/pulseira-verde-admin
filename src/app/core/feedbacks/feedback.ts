import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

/** Espelha `ContagemFeedbacksResponse` do backend: só o agregado, nunca feedback individual. */
export interface ContagemFeedbacks {
  total: number;
  dias: number;
  desde: string;
  ate: string;
}

/**
 * Cliente da contagem de feedbacks para a visão geral do painel (F-11).
 * `GET /api/v1/admin/feedbacks/contagem` exige papel ADMIN; o token vai pelo interceptor JWT.
 */
@Injectable({ providedIn: 'root' })
export class FeedbackApi {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  contagem(): Observable<ContagemFeedbacks> {
    return this.http.get<ContagemFeedbacks>(`${this.apiBaseUrl}/api/v1/admin/feedbacks/contagem`);
  }
}
