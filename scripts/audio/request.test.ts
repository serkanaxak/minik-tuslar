import { describe, expect, it, vi } from 'vitest';
import { createRequester, redact } from './request.ts';

const PRIMARY = 'anahtar-bir-111';
const BACKUP = 'anahtar-iki-222';
const DAILY = 'Rate limit exceeded (limit: 100 requests per day on Tier 1)';
const MINUTE = 'Rate limit exceeded (limit: 10 requests per minute on Tier 1)';

const ok = () => ({
  ok: true,
  status: 200,
  text: async () => '',
  json: async () => ({ done: true }),
});
const err = (status: number, text: string) => ({
  ok: false,
  status,
  text: async () => text,
  json: async () => ({}),
});

/** Anahtara göre yanıt veren sahte uç; kullanılan anahtarları kaydeder. */
function fake(byKey: Record<string, () => ReturnType<typeof err>>) {
  const used: string[] = [];
  const send = async (key: string) => {
    used.push(key);
    return (byKey[key] ?? ok)();
  };
  return { used, send };
}
async function message(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    return (e as Error).message;
  }
  throw new Error('hata beklenirdi');
}

describe('yedek anahtar', () => {
  it('günlük sınırda yedeğe geçer, aynı isteği sürdürür ve yedekte kalır', async () => {
    const f = fake({ [PRIMARY]: () => err(429, DAILY) });
    const log = vi.fn();
    const request = createRequester([PRIMARY, BACKUP], f.send, log);
    expect(await request('a')).toEqual({ done: true });
    await request('b');
    expect(f.used).toEqual([PRIMARY, BACKUP, BACKUP]);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0]![0]).not.toContain(BACKUP);
  });

  it('dakika sınırı yedeğe geçirmez', async () => {
    const f = fake({ [PRIMARY]: () => err(429, MINUTE) });
    const request = createRequester([PRIMARY, BACKUP], f.send);
    expect(await message(request('a'))).toMatch(/HTTP 429.*per minute/);
    expect(f.used).toEqual([PRIMARY]);
  });

  it('başka hata yedeğe geçirmez', async () => {
    const f = fake({ [PRIMARY]: () => err(400, 'bad request per day') });
    const request = createRequester([PRIMARY, BACKUP], f.send);
    expect(await message(request('a'))).toMatch(/HTTP 400/);
    expect(f.used).toEqual([PRIMARY]);
  });

  it('iki anahtar da doluysa açık mesajla durur', async () => {
    const f = fake({
      [PRIMARY]: () => err(429, DAILY),
      [BACKUP]: () => err(429, DAILY),
    });
    const request = createRequester([PRIMARY, BACKUP], f.send);
    expect(await message(request('a'))).toMatch(
      /Bütün anahtarların günlük kotası dolu \(2 anahtar\)/,
    );
    expect(f.used).toEqual([PRIMARY, BACKUP]);
  });

  it('yedek yoksa (boş ya da aynı anahtar) tek anahtarla durur', async () => {
    for (const second of [undefined, '', PRIMARY]) {
      const f = fake({ [PRIMARY]: () => err(429, DAILY) });
      const request = createRequester([PRIMARY, second], f.send);
      expect(await message(request('a'))).toContain('GEMINI_API_KEY_FALLBACK');
      expect(f.used).toEqual([PRIMARY]);
    }
  });

  it('ana anahtar yoksa hiç istek atmaz', () => {
    expect(() => createRequester([undefined, BACKUP], fake({}).send)).toThrow(
      /GEMINI_API_KEY tanımlı değil/,
    );
  });

  it('120 sınırı iki anahtarın toplamı; reddedilen istek de sayılır', async () => {
    const f = fake({ [PRIMARY]: () => err(429, DAILY) });
    const request = createRequester([PRIMARY, BACKUP], f.send);
    for (let i = 0; i < 119; i++) await request('a');
    expect(f.used).toHaveLength(120);
    expect(await message(request('a'))).toMatch(/120/);
    expect(f.used).toHaveLength(120);
  });

  it('anahtar değeri hata mesajında görünmez', async () => {
    const long = `${'x'.repeat(290)}${PRIMARY} ${BACKUP}`;
    const f = fake({ [PRIMARY]: () => err(500, long) });
    const request = createRequester([PRIMARY, BACKUP], f.send);
    const msg = await message(request('a'));
    expect(msg).not.toContain('anahtar-');
    const thrown = createRequester([PRIMARY, BACKUP], async (key) => {
      throw new Error(`"${key}" is an invalid header value`);
    });
    const msg2 = await message(thrown('a'));
    expect(msg2).toContain('***');
    expect(msg2).not.toContain(PRIMARY);
  });

  it('redact boş anahtarı yok sayar', () => {
    expect(redact('abc', ['', 'b'])).toBe('a***c');
  });

  it('çağrı sınırı verilebilir ve çağrı sayısı okunur', async () => {
    const send = async () => ok();
    const req = createRequester([PRIMARY, undefined], send, () => {}, 2);
    await req('a');
    await req('b');
    expect(req.calls()).toBe(2);
    await expect(req('c')).rejects.toThrow(/sınırı 2/);
  });
});
