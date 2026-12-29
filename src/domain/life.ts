import { BEAR_FACES } from '../content/life';
import type {
  LifeCatalog,
  LifeNode,
  LifeStep,
  LifeTopic,
} from '../content/life';
import type { LearnText } from '../content/learn';
import { assembleScript, moveStep, stepAssets } from './learn';
import type { LearnScript, MoveStep, ScriptStep } from './learn';
import type { LifeSelection, ProfileSettings } from './settings';

/** Hayat Bilgisi kuralları (D-078, D-079): motor öğrenme modunundur. */

type LifeSettings = Pick<ProfileSettings, 'life' | 'learn'>;

/** Yalnız hazır olanlar: bölümü olan başlık, başlığı olan dal ve konu. */
export function readyTree({ tree, chapters }: LifeCatalog): LifeTopic[] {
  return tree.topics.flatMap((topic) => {
    const branches = topic.branches.flatMap((branch) => {
      const headings = branch.headings.filter((h) =>
        Object.hasOwn(chapters, h.id),
      );
      return headings.length > 0 ? [{ ...branch, headings }] : [];
    });
    return branches.length > 0 ? [{ ...topic, branches }] : [];
  });
}

/** Bilinmeyen ya da hazır olmayan seçim en yakın geçerli üst basamağa düşer. */
export function normalizeLife(
  raw: unknown,
  ready: readonly LifeTopic[],
): LifeSelection {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<
    Record<keyof LifeSelection, unknown>
  >;
  const topic = ready.find((t) => t.id === r.topic);
  const branch = topic?.branches.find((b) => b.id === r.branch);
  const heading = branch?.headings.find((h) => h.id === r.heading);
  return {
    topic: topic?.id ?? null,
    branch: branch?.id ?? null,
    heading: heading?.id ?? null,
  };
}

/** Seçimin altındaki başlıklar, ağaç sırasıyla (D-079). */
export function lifeHeadings(
  ready: readonly LifeTopic[],
  { topic, branch, heading }: LifeSelection,
) {
  return ready
    .filter((t) => topic === null || t.id === topic)
    .flatMap((t) => t.branches)
    .filter((b) => branch === null || b.id === branch)
    .flatMap((b) => b.headings)
    .filter((h) => heading === null || h.id === heading);
}

/**
 * Ayarda gösterilecek basamaklar: üstteki seçilince alttaki açılır. Üst seçim
 * değişince alttakini `normalizeLife` sıfırlar.
 */
export function lifeChoices(
  ready: readonly LifeTopic[],
  { topic, branch }: LifeSelection,
): { [level in keyof LifeSelection]: readonly LifeNode[] } {
  const branches = ready.find((t) => t.id === topic)?.branches ?? [];
  return {
    topic: ready,
    branch: branches,
    heading: branches.find((b) => b.id === branch)?.headings ?? [],
  };
}

function buildScript(
  { common, chapters }: LifeCatalog,
  headings: readonly string[],
  { learn }: LifeSettings,
): LearnScript {
  const { onEnd, letterSound } = learn;
  const place = <T extends LearnText>(line: T): T & { path: string } => ({
    ...line,
    path: line.from
      ? `assets/audio/${common.lang}/learn/${line.from}.mp3`
      : `assets/audio/${common.lang}/learn/life/age${common.age}/${line.id}.mp3`,
  });
  const step = (s: LifeStep): ScriptStep =>
    s.kind === 'question'
      ? { ...place(s), yes: place(s.yes), no: place(s.no) }
      : place(s);
  const moves: MoveStep[] = [];
  const sections = headings.map((id) => {
    const chapter = chapters[id]!;
    const move =
      learn.moves && chapter.move
        ? { ...moveStep(chapter.move, place), face: chapter.move.face }
        : undefined;
    if (move) moves.push(move);
    return { steps: chapter.steps.map(step), move };
  });
  return assembleScript({
    intro: { ...place(common.intro), kind: 'intro' },
    sections,
    onEnd,
    outro: { ...place(common.outro), kind: 'outro' },
    noAnswer: place(common.noAnswer),
    letterSound,
    instructions: {
      shapes: place(common.instructionShapes),
      keys: place(common.instructionKeys),
      triangle: place(common.instructionTriangle),
      halves: place(common.instructionHalves),
    },
    moves,
  });
}

const headingIds = (catalog: LifeCatalog, settings: LifeSettings) =>
  lifeHeadings(readyTree(catalog), settings.life).map((h) => h.id);

/**
 * Oyun sırası: giriş, sonra seçilen bölümler sırayla; hikâye bölünmez (karışık
 * tur yok). `next` seçimin içinde başa sarar.
 */
export function lifeScript(
  catalog: LifeCatalog,
  settings: LifeSettings,
): LearnScript {
  return buildScript(catalog, headingIds(catalog, settings), settings);
}

/**
 * İlk bölümün sesleri ana listede (çözülür), sonrakiler `pool`da (yalnız
 * istenir). Görsellerin hepsi ana listede.
 */
export function lifePreload(
  catalog: LifeCatalog,
  settings: LifeSettings,
): { images: string[]; audio: string[]; pool: string[] } {
  const headings = headingIds(catalog, settings);
  const assets = (list: readonly string[]) => {
    const script = buildScript(catalog, list, settings);
    const steps = [
      ...script.steps,
      ...(script.onEnd === 'stop' ? [script.outro] : []),
    ];
    return {
      ...stepAssets(steps, script, (line) => line.path!),
      faces: steps.flatMap((s) => (s.face ? [BEAR_FACES[s.face]] : [])),
    };
  };
  const first = assets(headings.slice(0, 1));
  const all = assets(headings);
  const audio = new Set(first.audio);
  return {
    images: [...new Set([...all.faces, ...all.images])],
    audio: [...audio],
    pool: [...new Set(all.audio)].filter((path) => !audio.has(path)),
  };
}
