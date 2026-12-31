/**
 * Every text of the practice problems and the leaderboard, in English and Bahasa Indonesia. A text missing from `id` is
 * a type error. The home page's texts are LVC_COPY and LVC_COPY_ID in lib/copy.ts; a problem's title and statement are
 * in the database (lvc_problems). Links are written [text](address).
 */

import type { Lang } from '@/lib/copy';

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const en = {
  switchTo: 'Bahasa Indonesia', // the other language, in its own words
  skip: 'Skip to main content',
  playToday: (title: string) => `Play ${title}`, // the home page's button on a day with a new problem
  notServed: 'LeetVibeCode is not available in your country yet.',
  crash: {
    title: 'Something went wrong',
    body: 'An unexpected error occurred while rendering this page. Please try again.',
    again: 'Try again',
  },

  /** Titles, descriptions and pictures for search engines and link previews. A line on a picture has room for 2 x 25 letters. */
  meta: {
    homeTitle: 'LeetVibeCode: this old machine has a secret. Can you find it?',
    homeDescription:
      'A free puzzle for people who code with AI: find the secret rules, tell the AI, and hidden tests check its code. No sign-up. Or take the scored challenge and see if you beat AI alone.',
    homePicture: 'Old systems with secret rules. Find them.',
    listTitle: 'Vibe coding practice problems',
    listDescription: 'Vibe coding problems you solve by prompting an AI. Each old system hides a few rules: find them, then get the AI to match. Free, no sign-up.',
    problemDescription: (firstSentence: string) => `${firstSentence} Find the rules nobody wrote down, then prompt an AI to match them. Free vibe coding practice, no sign-up.`,
    problemPicture: 'An old system with secret rules. Can you find them?',
  },

  /** The list of problems. */
  list: {
    title: 'Vibe coding practice problems',
    intro:
      "Each problem is an old system with secret rules. Run it to find them, then tell the AI what to build. You can't type code: you prompt the built-in AI, the same one for every player. Free, unranked, no sign-up.",
    problems: 'Problems',
    solved: (of: number, withAi: number, byHand: number) =>
      `Of the newest ${of} problems you solved ${[withAi && `${withAi} with the AI`, byHand && `${byHand} by hand`].filter(Boolean).join(' and ')}.`,
    beatAi: (n: number) => `You beat the AI player on ${n}.`,
    othersOpen: 'The others are still open.',
    isNew: 'New today',
    accepted: (moves: number) => `Accepted in ${moves} moves`,
    aiPlayer: (moves: number) => `AI player: ${moves}`,
    byHand: (moves: number) => `Solved by hand in ${count(moves, 'move')}`,
    tried: 'Tried',
    interviews: 'Preparing for a job? [Which companies let you use AI in a coding interview](/ai-coding-interviews)',
    study: 'Is it the model or the prompt? [What four AI models did with vague descriptions](/vague-prompt-study)',
    yourGames: 'See or delete your games',
    playerId: (id: string) => `Your player ID is ${id}. To see or delete your games, email it to [hello@authentyc.ai](mailto:hello@authentyc.ai).`,
  },
  /** Difficulties and tags as the database has them; one that is missing here shows as it is. */
  tags: {} as Record<string, string>,

  next: (time: string) => `The next problem comes in ${time}.`,
  underAnHour: 'less than an hour',
  hours: (n: number) => `${n} hours`,
  days: (n: number) => `${n} days`,

  /** The page of one problem. */
  play: {
    aiBack: 'The AI is back at 00:00 UTC.',
    solveByHandLink: '[Solve it by hand](#by-hand).',
    friendByHand: (moves: number) => `A friend solved this by hand in ${count(moves, 'move')}. Can you find its secret rules too?`,
    friend: (moves: number) => `A friend found this old system's secret rules in ${moves} moves. Can you do it in fewer?`,
    goal: 'This old system has secret rules. Run it to find them, then tell the AI what to build.',
    goalByHand: 'This old system has secret rules. Run it to find them, then solve it by hand.',
    notice:
      'By playing you confirm that you are 18 or over and agree to our [terms](/terms) and [privacy policy](/privacy). We store your games in Singapore under a random ID in a cookie, for a year after your last move, and your prompts go to an AI run by Cloudflare (United States). Do not put personal information in a prompt.',

    // The old system
    problem: 'Problem',
    firstRun: 'Try it: the first input is filled in',
    runTitle: 'Run the old system',
    run: 'Run the old system',
    runLeft: (n: number) => `Run the old system (${n} left)`,
    running: 'Running…',
    byDescription: 'By the description:',
    oldSystem: 'The old system:',
    differ: 'They differ: you are on to a secret rule.',
    nextPrompt: 'Change the input to test your idea, or [tell the AI](#prompt) what you found.',
    nextByHand: 'Change the input to test your idea, or [solve it by hand](#by-hand).',
    lastRunPrompt: 'That was your last run. Now [tell the AI](#prompt) what you found.',
    lastRunByHand: 'That was your last run. Now [solve it by hand](#by-hand).',
    foundPrompt: "Inputs the old system rejects don't use a run. Found the rules? [Prompt the AI](#prompt)",
    foundByHand: "Inputs the old system rejects don't use a run. Found the rules? [Solve it by hand](#by-hand)",
    counters: (moves: number, prompts: number, maxPrompts: number, runs: number, maxRuns: number, submissions: number) =>
      `Moves: ${moves} · Prompts: ${prompts} of ${maxPrompts} · Runs of the old system: ${runs} of ${maxRuns} · Submissions: ${submissions}`,
    checksCounter: (n: number, max: number) => `Checks by hand: ${n} of ${max}`,
    accepted: 'Accepted',
    solvedByHand: 'Solved by hand',
    mustBeNumber: (name: string, example: string) => `${name} must be a number, such as ${example}.`,
    shouldLookLike: (name: string, example: string) => `${name} should look like ${example}.`,

    howTitle: 'How to play',
    how: (maxChars: number, maxPrompts: number, maxRuns: number, hidden: number) => [
      'Every run, prompt and submission is one move. Solve it in the fewest moves. A wrong submission really costs two: itself and the prompt that fixes it.',
      `You can't type code. Tell the built-in AI what to do in words, up to ${maxChars} characters a prompt and ${maxPrompts} prompts in all. It writes and rewrites the code.`,
      `The old system follows a few rules that the statement leaves out. Run it on inputs of your choice to find them: you get ${maxRuns} runs, and the examples are free.`,
      "The examples and your inputs become tests you can see, with a ✓ when the AI's code matches the old system.",
      `Submit runs ${hidden} hidden tests and tells you how many pass.`,
      'Nobody checks how you play, and there are no prizes. Compare yourself with your friends and with the AI player.',
    ],
    task: 'The task for the AI',
    taskStart: 'Write a function', // how that part starts in every statement, at the start of a line: the page cuts the statement there

    // The tests
    tests: 'Tests',
    example: (n: number) => `Example ${n}`,
    yourInput: (n: number) => `Your input ${n}`,
    codeDoesNotRun: (error: string) => `The AI's code does not run: ${error}`,
    codeSays: "AI's code:",
    /** [what the judge writes, what the player reads]: its messages are saved in English. */
    judge: [] as [string, string][],

    // Solving by hand
    work: 'Your work',
    byHandTitle: 'Solve it by hand',
    byHandNext: 'Next: solve it by hand',
    byHandIntro: (checks: number) =>
      `Found the rules? Predict what the old system answers for 5 of the hidden tests. All 5 right means solved by hand. You get ${checks} checks. Each check is one move and tells you how many are right, not which.`,
    /** Before the example of an answer, and after it. */
    writeLike: 'Write each answer as the old system does, for example',
    writeLikeAfter: "Quotes and brackets don't matter.",
    checking: 'Checking…',
    noChecks: 'No checks left',
    recheck: 'Change an answer to check again',
    check: (left: number) => `Check my answers (${left} left)`,
    beforeInputs: 'Once you see these 5 inputs, the old system no longer runs them. It still runs any other input.',
    opening: 'Opening…',
    showInputs: 'Show the 5 inputs',
    checked: (n: number, right: number) => `Check ${n}: ${right} of 5 right.`,
    notYet: 'Not there yet. [Run more inputs](#arg-0), change your answers, then check again.',
    checksUsed: (max: number) => `You have used your ${max} checks. When the AI is back, you can still tell it the rules and get Accepted.`,

    // The AI
    promptTitle: 'Prompt the AI',
    promptNext: 'Next: prompt the AI',
    promptIntro: 'First run the old system and look for its rules. Then tell the AI here what to build.',
    you: 'You:',
    ai: 'AI:',
    hereIsTheCode: 'Here is the code.',
    answered: 'The AI answered.',
    answeredWithoutCode: 'The AI answered without code. Read its answer above.',
    itsCodeDoesNotRun: (error: string) => `Its code does not run: ${error}`,
    itsCodePasses: (n: number, of: number) => `Its code passes ${n} of ${of} tests you can see.`,
    failing: (names: string) => `Not yet: ${names}.`,
    submit: (hidden: number) => `Submit to ${hidden} hidden tests`,
    submitted: 'Submitted: change the code to submit again',
    submission: (n: number, prompt: number) => `Submission ${n}, after prompt ${prompt}:`,
    hiddenPass: (n: number, of: number) => `${n} of ${of} hidden tests pass.`,
    missing: 'Some rules are still missing, or the AI got one wrong. [Run more inputs](#arg-0), then prompt again.',
    promptLabel: (n: number, max: number) => `Prompt ${n} of ${max}: what should the code do?`,
    characters: (n: number, max: number) => `${n} of ${max} characters`,
    shorten: 'shorten it to send it',
    writing: 'The AI is writing…',
    aiBackButton: 'The AI is back at 00:00 UTC',
    send: 'Send',
    wait: 'Usually a few seconds, at most 45.',
    canSolveByHand: 'You can [solve it by hand](#by-hand) now, without the AI.',
    noPersonal: "Don't put personal information in a prompt.",
    terms: '[Terms](/terms) · [Privacy](/privacy)',
    codeTitle: "The AI's code",
    noCode: 'No code yet: send your first prompt.',

    // The result
    acceptedIn: (moves: number) => `Accepted in ${moves} moves`,
    byHandIn: (moves: number) => `Solved by hand in ${count(moves, 'move')}`,
    outOfPrompts: 'Out of prompts.',
    best: (n: number, of: number) => `Your best: ${n} of ${of} hidden tests`,
    noCodeRuns: 'The AI left no code that runs',
    submitToSee: 'Submit the code to see how it does',
    predicted: 'You predicted 5 of 5 answers.',
    youAreOut: 'You are out of prompts.',
    forAccepted: 'For "Accepted", get the AI to match the rules too.',
    forAcceptedLater: 'For "Accepted", get the AI to match the rules too: it is back at 00:00 UTC.',
    lazy: (n: number, of: number) => `The prompt "Implement it." alone passes ${n} of ${of} hidden tests.`,
    answerChallenger: 'Answer the challenger',
    challenge: 'Challenge a friend',
    share: 'Share your result',
    sharePrivate: 'The message shows your result and nothing about who you are.',
    copied: 'Copied. Paste it anywhere.',
    copyThis: 'Copy this message:',
    allResults: (list: string, challenge: string) => `[See all your results](${list}) or [take the scored challenge](${challenge}).`,

    // How a game went, against the AI player and a friend
    breakdown: (runs: number, prompts: number, submissions: number, checks: number) =>
      [count(runs, 'run'), count(prompts, 'prompt'), count(submissions, 'submission'), checks && `${count(checks, 'check')} by hand`].filter(Boolean).join(', '),
    withAi: 'with the AI',
    byHand: 'by hand',
    aiFailed: 'An AI player did not solve it.',
    aiSame: (moves: number) => `An AI player needed ${moves} moves too.`,
    aiNeeded: (moves: number) => `An AI player needed ${moves} moves.`,
    youBeatIt: (by: number) => `You beat it by ${by}.`,
    theyWin: (moves: number) => `The challenger solved it in ${count(moves, 'move')}. They win this one.`,
    theyWinByHand: (moves: number) => `The challenger solved it by hand in ${count(moves, 'move')}. They win this one.`,
    noWinner: (theirHow: string, theirs: number, yourHow: string, yours: number) =>
      `The challenger solved it ${theirHow} in ${count(theirs, 'move')}, you ${yourHow} in ${yours}. Those are two different results, so there is no winner.`,
    draw: (moves: number) => `The challenger needed ${count(moves, 'move')} too. A draw.`,
    youWinBy: (theirs: number, by: number) => `The challenger needed ${count(theirs, 'move')}. You win by ${by}.`,
    theyWinBy: (theirs: number, by: number) => `The challenger needed ${count(theirs, 'move')}. They win by ${by}.`,

    // What this page says when a move fails before the server answers
    tookTooLong: 'That took too long, so it was not counted. Try again.',
    droppedPrompt: 'The connection dropped. Reload the page to see if this move counted. Your prompt is kept.',
    droppedAnswers: 'The connection dropped. Reload the page to see if this move counted. Your answers are kept.',
  },

  /** What a player sends to a friend, line by line. */
  share: {
    byHand: (moves: number) => `I predicted what this old system with secret rules answers, 5 out of 5, by hand. It took me ${count(moves, 'move')}.`,
    withoutAi: (moves: number) => `I predicted what this old system with secret rules answers, 5 out of 5, without the AI. It took me ${count(moves, 'move')}.`,
    canYouFind: 'Can you find its rules too?',
    different: (theirs: number, theirHow: string, mine: number, myHow: string) => `You needed ${count(theirs, 'move')} ${theirHow}, I needed ${mine} ${myHow}.`,
    rematch: 'Rematch on the newest problem?',
    lost: (prompts: number) => `${count(prompts, 'prompt')}, and this old system's secret rules still beat me.`,
    lazy: (passed: number, hidden: number) => `Just asking the AI to "Implement it." passes ${passed} of ${hidden} tests. Can you do it?`,
    against: (theirs: number, mine: number, breakdown: string) => `You needed ${theirs} moves, I needed ${mine} (${breakdown}).`,
    won: (moves: number, breakdown: string) => `I found this old system's secret rules and got the AI to match them in ${moves} moves (${breakdown}).`,
    aiNeeded: (moves: number) => `An AI player needed ${moves}.`,
    canYouBeat: (moves: number) => `Can you beat ${moves}?`,
  },

  /** What the server answers when a move does not count. */
  errors: {
    generic: 'Something went wrong. Try again.',
    tooLong: 'That is too long. Make it shorter: this one was free.',
    noProblem: 'There is no such problem.',
    network: (moves: string) => `Your network has used all its practice ${moves} for today. You get more at 00:00 UTC, and your progress is saved.`,
    networkMoves: { prompt: 'prompts', try: 'runs of the old system', submit: 'submissions', hand: 'checks by hand' },
    outOfPrompts: 'You have used all your prompts.',
    alreadySolved: 'You already solved this problem. Reload the page to see your result.',
    otherTab: 'This problem changed in another tab. Reload the page to continue.',
    emptyPrompt: 'Write a prompt first.',
    longPrompt: (max: number) => `A prompt can be at most ${max} characters.`,
    code: 'That looks like code. Say what you want in words: the AI writes the code.',
    aiOff: 'The free AI has written all it can today. It is back at 00:00 UTC, and your progress is saved. You keep this prompt.',
    aiSilent: 'The AI did not answer. Try again in a minute: you keep this prompt.',
    isExample: (n: number) => `That is example ${n}, which you can see below. Change it first.`,
    alreadyRan: 'You already ran that input. Change it first.',
    isHandInput: 'That is one of the 5 inputs to predict by hand, so the old system does not run it. Try another input: this one was free.',
    noRuns: 'You have used all your runs of the old system.',
    rejected: (reason: string) => `The old system rejects that input: ${reason} This run was free.`,
    noCode: 'Prompt the AI for code first.',
    submittedAlready: 'You already submitted this code. Prompt the AI to change it first.',
    doesNotRun: (error: string) => `The code does not run (${error}), so this submission was not counted.`,
    aiIsBack: 'The AI is back, so you can prompt it now.',
    noChecks: 'You have used all your checks.',
    fillAll: (n: number) => `Fill in all ${n} answers first. This was free.`,
  },

  leaderboard: {
    title: 'Leaderboard',
    down: 'The leaderboard is not available right now. Try again later.',
    intro: 'Everyone who finished a challenge and chose to show their score under a nickname. Scores are out of 100.',
    aiAlone: 'AI alone: Claude Sonnet 5.5 as a coding agent, same runs and time (December 2026)',
    rank: 'Rank',
    player: 'Player',
    score: 'Score',
    date: 'Date',
    empty: 'No one is on the leaderboard yet. Take the challenge and be the first.',
    locale: 'en-GB', // how dates are written
  },
};

export type Strings = typeof en;

const id: Strings = {
  switchTo: 'English',
  skip: 'Langsung ke isi halaman',
  playToday: (title) => `Coba: ${title}`,
  notServed: 'LeetVibeCode belum tersedia di negaramu.',
  crash: {
    title: 'Ada yang error',
    body: 'Halaman ini gagal ditampilkan. Coba lagi.',
    again: 'Coba lagi',
  },

  meta: {
    homeTitle: 'LeetVibeCode: mesin tua ini punya rahasia. Bisa menemukannya?',
    homeDescription:
      'Teka-teki gratis buat kamu yang ngoding pakai AI: temukan aturan rahasianya, kasih tahu AI-nya, lalu tes tersembunyi memeriksa kodenya. Tanpa daftar.',
    homePicture: 'Temukan aturan yang tidak pernah ditulis.',
    listTitle: 'Soal latihan vibe coding',
    listDescription:
      'Latihan vibe coding: selesaikan soal dengan memberi prompt ke AI. Tiap sistem lama menyimpan beberapa aturan rahasia. Temukan, lalu minta AI menirunya. Gratis, tanpa daftar.',
    problemDescription: (firstSentence) => `${firstSentence} Temukan aturan yang tidak pernah ditulis, lalu minta AI menirunya. Latihan vibe coding gratis, tanpa daftar.`,
    problemPicture: 'Ada aturan rahasianya. Bisa menemukannya?',
  },

  list: {
    title: 'Soal latihan vibe coding',
    intro:
      'Di tiap soal ada sistem lama dengan aturan rahasia. Jalankan untuk menemukannya, lalu kasih tahu AI apa yang harus dibuat. Kamu tidak bisa mengetik kode: kamu memberi prompt ke AI bawaan, yang sama untuk semua pemain. Gratis, tanpa peringkat, tanpa daftar.',
    problems: 'Soal',
    solved: (of, withAi, byHand) =>
      `Dari ${of} soal terbaru, kamu sudah menyelesaikan ${[withAi && `${withAi} dengan AI`, byHand && `${byHand} secara manual`].filter(Boolean).join(' dan ')}.`,
    beatAi: (n) => `Di ${n} soal, kamu lebih hemat langkah daripada pemain AI.`,
    othersOpen: 'Sisanya masih menunggu.',
    isNew: 'Baru hari ini',
    accepted: (moves) => `Accepted dalam ${moves} langkah`,
    aiPlayer: (moves) => `Pemain AI: ${moves}`,
    byHand: (moves) => `Selesai manual dalam ${moves} langkah`,
    tried: 'Pernah dicoba',
    interviews: 'Lagi siap-siap cari kerja? [Perusahaan mana saja yang membolehkan AI di coding interview](/ai-coding-interviews) (dalam bahasa Inggris)',
    study: 'Modelnya atau prompt-nya yang menentukan? [Hasil empat model AI saat deskripsinya tidak jelas](/vague-prompt-study) (dalam bahasa Inggris)',
    yourGames: 'Lihat atau hapus data latihanmu',
    playerId: (id) => `ID pemainmu: ${id}. Untuk melihat atau menghapus data latihanmu, kirim ID ini lewat email ke [hello@authentyc.ai](mailto:hello@authentyc.ai).`,
  },
  tags: {
    Easy: 'Mudah',
    Medium: 'Sedang',
    Hard: 'Sulit',
    'hidden rules': 'aturan rahasia',
    simulation: 'simulasi',
    text: 'teks',
    numbers: 'angka',
    counting: 'hitungan',
    sorting: 'pengurutan',
    time: 'waktu',
    money: 'uang',
    movement: 'gerakan',
  },

  next: (time) => `Soal berikutnya ${time} lagi.`,
  underAnHour: 'kurang dari satu jam',
  hours: (n) => `${n} jam`,
  days: (n) => `${n} hari`,

  play: {
    aiBack: 'AI-nya aktif lagi jam 07:00 WIB (00:00 UTC).',
    solveByHandLink: '[Selesaikan manual](#by-hand).',
    friendByHand: (moves) => `Temanmu menyelesaikan soal ini secara manual dalam ${moves} langkah. Kamu bisa menemukan aturan rahasianya juga?`,
    friend: (moves) => `Temanmu menemukan aturan rahasia sistem lama ini dalam ${moves} langkah. Kamu bisa lebih sedikit?`,
    goal: 'Sistem lama ini punya aturan rahasia. Jalankan untuk menemukannya, lalu kasih tahu AI apa yang harus dibuat.',
    goalByHand: 'Sistem lama ini punya aturan rahasia. Jalankan untuk menemukannya, lalu selesaikan manual.',
    notice:
      'Dengan bermain, kamu menyatakan bahwa kamu berusia 18 tahun ke atas dan menyetujui [ketentuan](/terms#id) serta [kebijakan privasi](/privacy#id) kami. Kami menyimpan permainanmu di Singapura dengan ID acak dalam cookie, selama satu tahun setelah langkah terakhirmu, dan prompt-mu dikirim ke AI yang dijalankan Cloudflare (Amerika Serikat). Jangan menulis informasi pribadi di dalam prompt.',

    problem: 'Soal',
    firstRun: 'Coba dulu: input sudah terisi',
    runTitle: 'Jalankan sistem lama',
    run: 'Jalankan sistem lama',
    runLeft: (n) => `Jalankan sistem lama (sisa ${n})`,
    running: 'Menjalankan…',
    byDescription: 'Menurut deskripsi:',
    oldSystem: 'Sistem lama:',
    differ: 'Hasilnya beda: kamu mulai mencium aturan rahasia.',
    nextPrompt: 'Ubah input-nya untuk menguji dugaanmu, atau [kasih tahu AI](#prompt) apa yang kamu temukan.',
    nextByHand: 'Ubah input-nya untuk menguji dugaanmu, atau [selesaikan manual](#by-hand).',
    lastRunPrompt: 'Itu run terakhirmu. Sekarang [kasih tahu AI](#prompt) apa yang kamu temukan.',
    lastRunByHand: 'Itu run terakhirmu. Sekarang [selesaikan manual](#by-hand).',
    foundPrompt: 'Input yang ditolak sistem lama tidak memakai jatah run. Sudah ketemu aturannya? [Kasih tahu AI-nya](#prompt)',
    foundByHand: 'Input yang ditolak sistem lama tidak memakai jatah run. Sudah ketemu aturannya? [Selesaikan manual](#by-hand)',
    counters: (moves, prompts, maxPrompts, runs, maxRuns, submissions) =>
      `Langkah: ${moves} · Prompt: ${prompts} dari ${maxPrompts} · Run sistem lama: ${runs} dari ${maxRuns} · Submit: ${submissions}`,
    checksCounter: (n, max) => `Cek manual: ${n} dari ${max}`,
    accepted: 'Accepted',
    solvedByHand: 'Selesai manual',
    mustBeNumber: (name, example) => `${name} harus berupa angka, misalnya ${example}.`,
    shouldLookLike: (name, example) => `Tulis ${name} seperti ini: ${example}`,

    howTitle: 'Cara main',
    how: (maxChars, maxPrompts, maxRuns, hidden) => [
      'Tiap run, prompt, dan submit dihitung satu langkah. Selesaikan dengan langkah sesedikit mungkin. Submit yang salah sebenarnya makan dua langkah: submit itu sendiri dan prompt untuk memperbaikinya.',
      `Kamu tidak bisa mengetik kode. Jelaskan ke AI bawaan apa yang harus dilakukan, maksimal ${maxChars} karakter per prompt dan ${maxPrompts} prompt per soal. AI yang menulis dan memperbaiki kodenya.`,
      `Sistem lama mengikuti beberapa aturan yang tidak disebut di deskripsi. Jalankan dengan input pilihanmu untuk menemukannya: kamu punya ${maxRuns} run, dan contoh di bawah tidak dihitung.`,
      'Contoh dan input-mu menjadi tes yang bisa kamu lihat, dengan tanda ✓ kalau hasil kode AI sama dengan sistem lama.',
      `Submit menjalankan ${hidden} tes tersembunyi dan memberi tahu berapa yang lolos.`,
      'Tidak ada yang mengawasi cara mainmu, dan tidak ada hadiah. Bandingkan hasilmu dengan teman dan dengan pemain AI.',
    ],
    task: 'Tugas untuk AI',
    taskStart: 'Buat fungsi',

    tests: 'Tes',
    example: (n) => `Contoh ${n}`,
    yourInput: (n) => `Input-mu ${n}`,
    codeDoesNotRun: (error) => `Kode AI tidak bisa dijalankan: ${error}`,
    codeSays: 'Kode AI:',
    judge: [
      ['Stopped: took too long (a slow algorithm or an endless loop).', 'Dihentikan: terlalu lama (algoritmanya lambat atau loop-nya tidak pernah selesai).'],
      ['Not run: the time limit for all tests was used up.', 'Tidak dijalankan: batas waktu untuk semua tes sudah habis.'],
      ['The return value is not plain data.', 'Nilai yang dikembalikan bukan data biasa.'],
      ['The return value is too big.', 'Nilai yang dikembalikan terlalu besar.'],
      ['Your code must define a function named', 'Kodenya harus punya fungsi bernama'],
    ],

    work: 'Hasil kerjamu',
    byHandTitle: 'Selesaikan manual',
    byHandNext: 'Berikutnya: selesaikan manual',
    byHandIntro: (checks) =>
      `Sudah ketemu aturannya? Tebak output sistem lama untuk 5 tes tersembunyi. Kalau kelimanya benar, soal ini dihitung "Selesai manual". Kamu bisa cek ${checks} kali. Tiap cek dihitung satu langkah dan memberi tahu berapa jawaban yang benar, tapi bukan yang mana.`,
    writeLike: 'Tulis tiap jawaban seperti output sistem lama, misalnya',
    writeLikeAfter: 'Tanda kutip dan kurungnya boleh ada, boleh tidak.',
    checking: 'Memeriksa…',
    noChecks: 'Jatah cek sudah habis',
    recheck: 'Ubah jawaban untuk cek lagi',
    check: (left) => `Cek jawaban (sisa ${left})`,
    beforeInputs: 'Begitu kamu melihat 5 input ini, sistem lama tidak mau menjalankannya lagi. Input lain tetap bisa dijalankan.',
    opening: 'Membuka…',
    showInputs: 'Tampilkan 5 input',
    checked: (n, right) => `Cek ${n}: ${right} dari 5 benar.`,
    notYet: 'Belum tepat. [Jalankan input lain](#arg-0), ubah jawabanmu, lalu cek lagi.',
    checksUsed: (max) => `Jatah ${max} cek sudah habis. Setelah AI-nya aktif lagi, kamu masih bisa menjelaskan aturannya dan mengejar Accepted.`,

    promptTitle: 'Kasih tahu AI-nya',
    promptNext: 'Berikutnya: kasih tahu AI-nya',
    promptIntro: 'Jalankan dulu sistem lamanya dan cari aturannya. Setelah itu, jelaskan ke AI di sini apa yang harus dibuat.',
    you: 'Kamu:',
    ai: 'AI:',
    hereIsTheCode: 'Ini kodenya.',
    answered: 'AI sudah menjawab.',
    answeredWithoutCode: 'AI menjawab tanpa kode. Baca jawabannya di atas.',
    itsCodeDoesNotRun: (error) => `Kodenya tidak bisa dijalankan: ${error}`,
    itsCodePasses: (n, of) => `Kodenya lolos ${n} dari ${of} tes yang bisa kamu lihat.`,
    failing: (names) => `Belum lolos: ${names}.`,
    submit: (hidden) => `Submit ke ${hidden} tes tersembunyi`,
    submitted: 'Sudah di-submit: minta AI mengubah kodenya dulu',
    submission: (n, prompt) => `Submit ${n}, setelah prompt ${prompt}:`,
    hiddenPass: (n, of) => `lolos ${n} dari ${of} tes tersembunyi.`,
    missing: 'Masih ada aturan yang belum ketemu, atau AI-nya salah paham. [Jalankan input lain](#arg-0), lalu kirim prompt lagi.',
    promptLabel: (n, max) => `Prompt ${n} dari ${max}: apa yang harus dilakukan kodenya?`,
    characters: (n, max) => `${n} dari ${max} karakter`,
    shorten: 'persingkat dulu supaya bisa dikirim',
    writing: 'AI sedang menulis…',
    aiBackButton: 'AI aktif lagi jam 07:00 WIB',
    send: 'Kirim prompt',
    wait: 'Biasanya beberapa detik, paling lama 45 detik.',
    canSolveByHand: 'Sambil menunggu, kamu bisa [menyelesaikannya manual](#by-hand), tanpa AI.',
    noPersonal: 'Jangan menulis informasi pribadi di dalam prompt.',
    terms: '[Ketentuan](/terms#id) · [Privasi](/privacy#id)',
    codeTitle: 'Kode AI',
    noCode: 'Belum ada kode: kirim prompt pertamamu.',

    acceptedIn: (moves) => `Accepted dalam ${moves} langkah`,
    byHandIn: (moves) => `Selesai manual dalam ${moves} langkah`,
    outOfPrompts: 'Prompt-mu sudah habis.',
    best: (n, of) => `Hasil terbaikmu: lolos ${n} dari ${of} tes tersembunyi`,
    noCodeRuns: 'Tidak ada kode AI yang bisa dijalankan',
    submitToSee: 'Submit kodenya untuk melihat hasilnya',
    predicted: '5 dari 5 tebakanmu benar.',
    youAreOut: 'Prompt-mu sudah habis.',
    forAccepted: 'Mau "Accepted" juga? Jelaskan aturannya ke AI sampai kodenya cocok.',
    forAcceptedLater: 'Mau "Accepted" juga? Jelaskan aturannya ke AI sampai kodenya cocok. AI-nya aktif lagi jam 07:00 WIB (00:00 UTC).',
    lazy: (n, of) => `Kalau prompt-nya cuma "Implement it.", yang lolos ${n} dari ${of} tes tersembunyi.`,
    answerChallenger: 'Balas tantangan temanmu',
    challenge: 'Tantang teman',
    share: 'Bagikan hasilmu',
    sharePrivate: 'Pesannya cuma berisi hasilmu, tanpa info tentang siapa kamu.',
    copied: 'Sudah disalin. Tinggal paste.',
    copyThis: 'Salin pesan ini:',
    allResults: (list, challenge) => `[Lihat semua hasilmu](${list}) atau [ikuti tantangan berskor](${challenge}).`,

    breakdown: (runs, prompts, submissions, checks) =>
      [`${runs} run`, `${prompts} prompt`, `${submissions} submit`, checks && `${checks} cek manual`].filter(Boolean).join(', '),
    withAi: 'dengan AI',
    byHand: 'secara manual',
    aiFailed: 'Pemain AI tidak berhasil menyelesaikan soal ini.',
    aiSame: (moves) => `Pemain AI juga butuh ${moves} langkah.`,
    aiNeeded: (moves) => `Pemain AI butuh ${moves} langkah.`,
    youBeatIt: (by) => `Kamu lebih hemat ${by} langkah.`,
    theyWin: (moves) => `Temanmu menyelesaikannya dalam ${moves} langkah. Kali ini temanmu yang menang.`,
    theyWinByHand: (moves) => `Temanmu menyelesaikannya secara manual dalam ${moves} langkah. Kali ini temanmu yang menang.`,
    noWinner: (theirHow, theirs, yourHow, yours) =>
      `Temanmu menyelesaikannya ${theirHow} dalam ${theirs} langkah, kamu ${yourHow} dalam ${yours} langkah. Hasilnya beda jenis, jadi tidak ada pemenang.`,
    draw: (moves) => `Temanmu juga butuh ${moves} langkah. Seri.`,
    youWinBy: (theirs, by) => `Temanmu butuh ${theirs} langkah. Kamu menang, selisih ${by} langkah.`,
    theyWinBy: (theirs, by) => `Temanmu cuma butuh ${theirs} langkah dan menang, selisih ${by} langkah.`,

    tookTooLong: 'Prosesnya terlalu lama, jadi tidak dihitung. Coba lagi.',
    droppedPrompt: 'Koneksinya terputus. Reload halaman ini untuk melihat apakah langkah tadi dihitung. Prompt-mu masih tersimpan.',
    droppedAnswers: 'Koneksinya terputus. Reload halaman ini untuk melihat apakah langkah tadi dihitung. Jawabanmu masih tersimpan.',
  },

  share: {
    byHand: (moves) => `Sistem lama ini punya aturan rahasia. Aku menebak output-nya secara manual: 5 dari 5 benar, dalam ${moves} langkah.`,
    withoutAi: (moves) => `Sistem lama ini punya aturan rahasia. Aku menebak output-nya tanpa AI: 5 dari 5 benar, dalam ${moves} langkah.`,
    canYouFind: 'Kamu bisa menemukan aturannya juga?',
    different: (theirs, theirHow, mine, myHow) => `Kamu butuh ${theirs} langkah ${theirHow}, aku ${mine} langkah ${myHow}.`,
    rematch: 'Tanding ulang di soal terbaru?',
    lost: (prompts) => `Sudah ${prompts} prompt, aku masih kalah sama aturan rahasia sistem lama ini.`,
    lazy: (passed, hidden) => `Kalau AI-nya cuma disuruh "Implement it.", yang lolos ${passed} dari ${hidden} tes. Kamu bisa?`,
    against: (theirs, mine, breakdown) => `Kamu butuh ${theirs} langkah, aku ${mine} (${breakdown}).`,
    won: (moves, breakdown) => `Aku menemukan aturan rahasia sistem lama ini dan membuat AI menirunya dalam ${moves} langkah (${breakdown}).`,
    aiNeeded: (moves) => `Pemain AI butuh ${moves}.`,
    canYouBeat: (moves) => `Bisa di bawah ${moves} langkah?`,
  },

  errors: {
    generic: 'Ada yang error. Coba lagi.',
    tooLong: 'Terlalu panjang. Persingkat dulu: yang ini tidak dihitung.',
    noProblem: 'Soal ini tidak ada. Pilih yang lain dari daftar soal.',
    network: (moves) => `Jatah ${moves} hari ini untuk jaringan internetmu sudah habis. Coba lagi mulai jam 07:00 WIB (00:00 UTC): progresmu tersimpan.`,
    networkMoves: { prompt: 'prompt', try: 'run sistem lama', submit: 'submit', hand: 'cek manual' },
    outOfPrompts: 'Prompt-mu untuk soal ini sudah habis. Reload halaman ini untuk melihat hasilmu.',
    alreadySolved: 'Soal ini sudah kamu selesaikan. Reload halaman ini untuk melihat hasilmu.',
    otherTab: 'Soal ini berubah di tab lain. Reload halaman ini untuk melanjutkan.',
    emptyPrompt: 'Tulis dulu prompt-nya.',
    longPrompt: (max) => `Satu prompt maksimal ${max} karakter. Persingkat dulu.`,
    code: 'Itu kelihatannya kode. Jelaskan dengan kata-kata apa yang harus dibuat: AI yang menulis kodenya.',
    aiOff: 'Jatah AI gratis untuk hari ini sudah habis. AI-nya aktif lagi jam 07:00 WIB (00:00 UTC), dan progresmu tersimpan. Prompt ini tidak hilang.',
    aiSilent: 'AI-nya tidak menjawab. Coba lagi satu menit lagi: prompt ini tidak hilang.',
    isExample: (n) => `Itu Contoh ${n}, hasilnya sudah ada di bawah. Ubah dulu input-nya.`,
    alreadyRan: 'Input itu sudah pernah kamu jalankan. Ubah dulu input-nya.',
    isHandInput: 'Itu salah satu dari 5 input yang harus kamu tebak, jadi sistem lama tidak menjalankannya. Coba input lain: yang ini tidak dihitung.',
    noRuns: 'Jatah run sistem lama sudah habis. Lanjutkan dengan aturan yang sudah kamu temukan.',
    rejected: (reason) => `Sistem lama menolak input itu: ${reason} Ubah dulu input-nya: run ini tidak dihitung.`,
    noCode: 'Belum ada kode. Kirim prompt ke AI dulu.',
    submittedAlready: 'Kode ini sudah kamu submit. Minta AI mengubahnya dulu.',
    doesNotRun: (error) => `Kodenya tidak bisa dijalankan (${error}), jadi submit ini tidak dihitung. Minta AI memperbaikinya dulu.`,
    aiIsBack: 'AI-nya sudah aktif lagi, jadi kamu bisa mengirim prompt sekarang.',
    noChecks: 'Jatah cek sudah habis. Setelah AI-nya aktif lagi, kamu masih bisa menjelaskan aturannya ke AI.',
    fillAll: (n) => `Isi dulu semua ${n} jawaban. Yang ini tidak dihitung.`,
  },

  leaderboard: {
    title: 'Papan peringkat',
    down: 'Papan peringkat sedang tidak bisa dibuka. Coba lagi nanti.',
    intro: 'Semua yang sudah menyelesaikan tantangan dan memilih menampilkan skornya dengan nama panggilan. Skor dari 0 sampai 100.',
    aiAlone: 'AI sendirian: Claude Sonnet 5.5 sebagai coding agent, dengan jatah run dan waktu yang sama (Desember 2026)',
    rank: 'Peringkat',
    player: 'Pemain',
    score: 'Skor',
    date: 'Tanggal',
    empty: 'Papan peringkat masih kosong. Ikuti tantangannya dan jadi yang pertama.',
    locale: 'id-ID',
  },
};

export const STRINGS: Record<Lang, Strings> = { en, id };

/** Lines that exist in Bahasa only. */
export const ONLY_ID = {
  /** On English pages, for visitors whose browser prefers Indonesian. */
  hint: 'Buka versi Bahasa Indonesia',
  /** On an Indonesian page whose problem has no translation yet. */
  untranslated: 'Deskripsi soal ini belum diterjemahkan, jadi masih dalam bahasa Inggris.',
};

/** An address under /lvc in this language: the Indonesian pages are the same ones under /lvc/id. */
export const inLang = (path: string, lang: Lang) => (lang === 'id' ? path.replace(/^\/lvc/, '/lvc/id') : path);

/** The judge's messages are saved in English, so they are translated when they are shown. */
export const judgeSays = (error: string, lang: Lang) => STRINGS[lang].play.judge.reduce((text, [from, to]) => text.replace(from, to), error);
