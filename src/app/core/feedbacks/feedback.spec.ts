import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { FeedbackApi } from './feedback';
import { API_BASE_URL } from '../config/api.config';

const BASE = 'https://api.test';

describe('FeedbackApi', () => {
  let api: FeedbackApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE },
      ],
    });
    api = TestBed.inject(FeedbackApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca a contagem no namespace admin e devolve o corpo como veio', () => {
    let total: number | undefined;
    api.contagem().subscribe((r) => (total = r.total));
    const req = http.expectOne(`${BASE}/api/v1/admin/feedbacks/contagem`);
    expect(req.request.method).toBe('GET');
    req.flush({ total: 12, dias: 90, desde: '2026-09-04T12:00:00Z', ate: '2026-12-03T12:00:00Z' });
    expect(total).toBe(12);
  });
});
