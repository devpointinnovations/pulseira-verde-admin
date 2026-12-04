import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Dashboard } from './dashboard';
import { Auth } from '../../core/auth/auth';
import { HospitalApi } from '../../core/hospitais/hospital';
import { SugestaoApi } from '../../core/sugestoes/sugestao';
import { FeedbackApi } from '../../core/feedbacks/feedback';
import { Usuario } from '../../core/auth/auth.models';

const pagina = (total: number) => ({
  content: [],
  page: 0,
  size: 1,
  totalElements: total,
  totalPages: total,
});

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  const auth = {
    usuario: signal<Usuario | null>({ id: '1', nome: 'Admin', email: 'a@x.com', papel: 'ADMIN' }),
  };
  const api = { listar: vi.fn() };
  const sugestoes = { listar: vi.fn() };
  const feedbacks = { contagem: vi.fn() };

  async function montar(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: auth },
        { provide: HospitalApi, useValue: api },
        { provide: SugestaoApi, useValue: sugestoes },
        { provide: FeedbackApi, useValue: feedbacks },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const valorFeedbacks = (el: HTMLElement) =>
    el.querySelector('[data-testid="feedbacks-90-dias"]')?.textContent?.trim();

  const valorSugestoes = (el: HTMLElement) =>
    el.querySelector('[data-testid="sugestoes-pendentes"]')?.textContent?.trim();

  beforeEach(() => {
    api.listar.mockReset();
    api.listar.mockReturnValue(of(pagina(340)));
    sugestoes.listar.mockReset();
    sugestoes.listar.mockReturnValue(of(pagina(7)));
    feedbacks.contagem.mockReset();
    feedbacks.contagem.mockReturnValue(
      of({ total: 1234, dias: 90, desde: '2026-09-04T12:00:00Z', ate: '2026-12-03T12:00:00Z' }),
    );
  });

  it('mostra o nome do usuário e o total real de hospitais', async () => {
    const t = (await montar()).textContent ?? '';
    expect(t).toContain('Admin');
    expect(t).toContain('Hospitais cadastrados');
    expect(t).toContain('340');
    expect(api.listar).toHaveBeenCalledWith(expect.objectContaining({ status: 'TODOS' }));
  });

  it('mostra o total real de sugestões pendentes, pedindo só o total ao backend', async () => {
    const el = await montar();
    expect(sugestoes.listar).toHaveBeenCalledWith('PENDENTE', 0, 1);
    expect(valorSugestoes(el)).toBe('7');
    expect(el.textContent).toContain('aguardando moderação');
  });

  it('mostra zero quando a fila está vazia (zero real, não indisponível)', async () => {
    sugestoes.listar.mockReturnValue(of(pagina(0)));
    expect(valorSugestoes(await montar())).toBe('0');
  });

  it('mostra "—" quando a contagem de sugestões falha, sem derrubar o total de hospitais', async () => {
    sugestoes.listar.mockReturnValue(throwError(() => new Error('500')));
    const el = await montar();
    expect(valorSugestoes(el)).toBe('—');
    expect(el.textContent).toContain('340');
  });

  it('mostra "—" no total de hospitais quando a listagem falha, sem derrubar as sugestões', async () => {
    api.listar.mockReturnValue(throwError(() => new Error('500')));
    const el = await montar();
    const cardHospitais = el.querySelector('article');
    expect(cardHospitais?.textContent).toContain('—');
    expect(cardHospitais?.textContent).not.toContain('…');
    expect(valorSugestoes(el)).toBe('7');
  });

  it('o card de sugestões leva à fila de moderação', async () => {
    const link = (await montar()).querySelector('a[href="/sugestoes"]');
    expect(link?.textContent).toContain('Sugestões pendentes');
  });

  it('mostra o total real de feedbacks dos últimos 90 dias', async () => {
    const el = await montar();
    expect(feedbacks.contagem).toHaveBeenCalledTimes(1);
    expect(valorFeedbacks(el)).toBe('1234');
    expect(el.textContent).toContain('Feedbacks (90 dias)');
  });

  it('mostra "—" quando a contagem de feedbacks falha, sem derrubar os outros cards', async () => {
    feedbacks.contagem.mockReturnValue(throwError(() => new Error('403')));
    const el = await montar();
    expect(valorFeedbacks(el)).toBe('—');
    expect(valorSugestoes(el)).toBe('7');
    expect(el.textContent).toContain('340');
  });

  it('nenhum card fica mais "em breve"', async () => {
    expect((await montar()).textContent).not.toContain('em breve');
  });
});
