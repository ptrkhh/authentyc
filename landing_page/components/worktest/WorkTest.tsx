'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CaseResult, TestCase } from '@/lib/worktest/judge';
import { AVAILABILITY, EXPERIENCE, MAX_ANSWER_CHARS, VOICE_SECONDS, type Task } from '@/lib/worktest/tasks';

const fieldClass = 'mt-2 h-11 bg-dark-950';
const selectClass =
  'mt-2 flex h-11 w-full rounded-md border border-input bg-dark-950 px-3 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm';
const primaryClass = 'h-11 bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover';
const preClass = 'mt-2 overflow-x-auto whitespace-pre-wrap rounded-md border border-white/10 bg-dark-950 p-4 text-sm';
const headingClass = 'mt-12 font-display text-2xl font-semibold';

type RunResponse = { loadError: string | null; results: CaseResult[]; error?: string };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Recorder({ prompt, onChange }: { prompt: string; onChange: (audio: Blob | null) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);

  async function start() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
      const chunks: Blob[] = [];
      const startedAt = Date.now();
      const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250);
      const limit = setTimeout(() => rec.state === 'recording' && rec.stop(), VOICE_SECONDS.max * 1000);
      rec.ondataavailable = (event) => chunks.push(event.data);
      rec.onstop = () => {
        clearInterval(timer);
        clearTimeout(limit);
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        if (Date.now() - startedAt < VOICE_SECONDS.min * 1000) {
          setError(`Rekaman terlalu pendek. Minimal ${VOICE_SECONDS.min} detik, coba rekam ulang.`);
          return;
        }
        const blob = new Blob(chunks, { type: rec.mimeType });
        setUrl(URL.createObjectURL(blob));
        onChange(blob);
      };
      if (url) URL.revokeObjectURL(url);
      setUrl('');
      onChange(null);
      setSeconds(0);
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setError('Tidak bisa merekam. Izinkan akses mikrofon di browser, atau coba Chrome atau Safari versi terbaru.');
    }
  }

  return (
    <div>
      <p className="mt-3 text-muted-foreground">
        {prompt} Maksimal {clock(VOICE_SECONDS.max)} menit, minimal {VOICE_SECONDS.min} detik.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {recording ? (
          <Button type="button" onClick={() => recorder.current?.stop()} className={primaryClass}>
            Berhenti merekam
          </Button>
        ) : (
          <Button type="button" onClick={start} variant="outline" className="h-11">
            {url ? 'Rekam ulang' : 'Mulai merekam'}
          </Button>
        )}
        {recording && (
          <span role="timer" className="tabular-nums text-muted-foreground">
            Merekam… {clock(seconds)} / {clock(VOICE_SECONDS.max)}
          </span>
        )}
      </div>
      {url && !recording && <audio controls src={url} className="mt-4 w-full" />}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function RunResults({ run }: { run: RunResponse }) {
  if (run.error) return <p className="mt-4 text-sm text-red-400">{run.error}</p>;
  if (run.loadError) {
    return (
      <p className="mt-4 text-sm text-red-400">
        Kodemu belum bisa dijalankan: {run.loadError} Pastikan kodenya JavaScript biasa, tanpa TypeScript, import,
        require, atau export.
      </p>
    );
  }
  return (
    <ul className="mt-4 space-y-4">
      {run.results.map((result, i) => (
        <li key={i}>
          <p className={result.passed ? 'text-brand-primary' : 'text-red-400'}>
            Contoh {i + 1}: {result.passed ? 'cocok ✓' : 'belum cocok ✗'}
          </p>
          {!result.passed && <pre className={preClass}>{result.error ?? `Hasil kodemu: ${result.output}`}</pre>}
        </li>
      ))}
    </ul>
  );
}

export function WorkTest({ token, task, examples }: { token: string; task: Task; examples: TestCase[] }) {
  const [answer, setAnswer] = useState(task.starter ?? '');
  const [audio, setAudio] = useState<Blob | null>(null);
  const [run, setRun] = useState<RunResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done'>('idle');
  const [error, setError] = useState('');
  const [tests, setTests] = useState<{ passed: number; total: number } | null>(null);
  const isCode = task.kind === 'code';

  async function runExamples() {
    setRunning(true);
    try {
      const response = await fetch('/api/tes/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, code: answer }),
      });
      setRun(await response.json());
    } catch {
      setRun({ loadError: null, results: [], error: 'Gagal terhubung. Periksa koneksimu, lalu coba lagi.' });
    }
    setRunning(false);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!audio) {
      setError('Rekam pesan suaramu dulu.');
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set('token', token);
    form.set('answer', answer);
    form.set('consent', 'true');
    form.set('audio', audio, 'voice');
    setStatus('submitting');
    setError('');
    try {
      const response = await fetch('/api/tes/submit', { method: 'POST', body: form });
      const body = await response.json();
      if (response.ok) {
        setTests(body.tests);
        setStatus('done');
        window.scrollTo(0, 0);
        return;
      }
      setError(body.error ?? 'Terjadi kesalahan. Coba kirim lagi.');
    } catch {
      setError('Gagal terhubung. Periksa koneksimu, lalu coba kirim lagi.');
    }
    setStatus('idle');
  }

  if (status === 'done') {
    return (
      <div role="status">
        <h1 className="font-display text-3xl font-bold">Terima kasih! Tes kerjamu sudah kami terima.</h1>
        {tests && (
          <p className="mt-4 text-lg">
            Tes otomatis: {tests.passed} dari {tests.total} lolos.
          </p>
        )}
        <p className="mt-4 text-muted-foreground">
          Mulai Januari 2027, perusahaan di Singapura, Australia, dan Amerika bisa melihat profilmu. Kami akan
          mengabarimu lewat email.
        </p>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{task.title}</h1>
      {task.brief.map((paragraph) => (
        <p key={paragraph} className="mt-4 text-muted-foreground">
          {paragraph}
        </p>
      ))}
      <p className="mt-4 text-muted-foreground">Kamu hanya bisa mengirim sekali, jadi periksa dulu sebelum mengirim.</p>

      <h2 className={headingClass}>{isCode ? 'Spesifikasi' : 'Email dan catatan'}</h2>
      <pre lang="en" className={preClass}>
        {task.material}
      </pre>

      {examples.map((example, i) => (
        <div key={i}>
          <h3 className="mt-8 text-lg font-semibold">Contoh {i + 1}</h3>
          <p className="mt-2 text-sm text-muted-foreground">Input:</p>
          <pre className={preClass}>{(example.args ?? []).map((arg) => JSON.stringify(arg, null, 2)).join(',\n')}</pre>
          <p className="mt-2 text-sm text-muted-foreground">Hasil yang diharapkan:</p>
          <pre className={preClass}>{JSON.stringify(example.expected, null, 2)}</pre>
        </div>
      ))}

      <form onSubmit={onSubmit} className="[color-scheme:dark]">
        <h2 className={headingClass}>Bagian 1</h2>
        <Label htmlFor="answer" className="mt-4 block">
          {task.answerLabel}
        </Label>
        <Textarea
          id="answer"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          required
          maxLength={MAX_ANSWER_CHARS[task.kind]}
          rows={isCode ? 20 : 12}
          spellCheck={!isCode}
          lang={isCode ? undefined : 'en'}
          className={`mt-2 bg-dark-950 ${isCode ? 'font-mono text-sm' : ''}`}
        />
        {isCode ? (
          <div aria-live="polite">
            <Button type="button" onClick={runExamples} disabled={running} variant="outline" className="mt-4 h-11">
              {running ? 'Menjalankan…' : 'Jalankan contoh'}
            </Button>
            {run && <RunResults run={run} />}
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">{answer.trim().split(/\s+/).filter(Boolean).length} kata</p>
        )}

        <h2 className={headingClass}>Bagian 2: rekaman suara</h2>
        <Recorder prompt={task.voicePrompt} onChange={setAudio} />

        <h2 className={headingClass}>Profilmu</h2>
        <div className="mt-4 space-y-5">
          <div>
            <Label htmlFor="name">Nama yang ditampilkan ke perusahaan</Label>
            <Input id="name" name="name" required maxLength={60} autoComplete="given-name" className={fieldClass} />
            <p className="mt-1 text-sm text-muted-foreground">Nama depan saja juga boleh.</p>
          </div>
          <div>
            <Label htmlFor="experience">Pengalaman kerja di bidang ini</Label>
            <select id="experience" name="experience" required defaultValue="" className={selectClass}>
              <option value="" disabled>
                Pilih salah satu
              </option>
              {Object.entries(EXPERIENCE).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="availability">Ketersediaan</Label>
            <select id="availability" name="availability" required defaultValue="" className={selectClass}>
              <option value="" disabled>
                Pilih salah satu
              </option>
              {Object.entries(AVAILABILITY).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="pay">Gaji yang kamu harapkan per bulan, dalam dolar AS</Label>
            <Input id="pay" name="pay" type="number" required min={100} max={20000} step={1} inputMode="numeric" className={fieldClass} />
            <p className="mt-1 text-sm text-muted-foreground">Untuk ketersediaan yang kamu pilih. Perusahaan melihat angka ini.</p>
          </div>
          <div className="flex items-start gap-3">
            <input id="consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-brand-primary" />
            <Label htmlFor="consent" className="font-normal leading-snug text-muted-foreground">
              Saya setuju Authentyc menampilkan nama, pengalaman, ketersediaan, gaji yang saya harapkan, jawaban,
              rekaman suara, dan hasil tes saya kepada perusahaan di luar Indonesia yang terdaftar di Authentyc. Saya bisa menarik
              persetujuan ini kapan saja dengan membalas email kami dengan kata &quot;hapus&quot;. Lihat{' '}
              <a href="/privacy#id" target="_blank" className="text-foreground underline underline-offset-2">
                kebijakan privasi
              </a>
              .
            </Label>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-sm text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" disabled={status === 'submitting'} className={`mt-6 w-full ${primaryClass}`}>
          {status === 'submitting' ? 'Mengirim…' : 'Kirim tes kerja'}
        </Button>
      </form>
    </>
  );
}
