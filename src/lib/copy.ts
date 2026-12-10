/**
 * 2 言語の文言の辞書。**日本語が正**。英語は 直訳でなく、英語として 自然な文に する。
 *
 * 言葉は アプリと そろえる: 宣言 Declaration / 鑑定 Appraisal / 契約 Contract / 試練 Trial /
 * 査定 Assessment / 昇格 Promotion / ランク Rank。アプリの文言（画面の言い回し・ランクの名前・規則）を
 * 変えたら ここも 合わせる（CLAUDE.md）。
 *
 * 事実の決まり: 価格・ダウンロード数・評価・公開日は 書かない（どれも 未定 / 無い）。
 * アプリが していないことを 書かない（例: ロック画面のウィジェットは 未検証なので 触れない）。
 *
 * 型の決まり: 数が決まっているものは タプルにする（`npm run build` = `astro check && astro build` が
 * ja / en の 片方の 入れ忘れ・数の 食い違いを 落とす）。
 * 見出しは 文節の配列（`Phrases`）。各要素は 途中で 折り返さない（ja は 詰めて、en は 空白で つなぐ）。
 */
import { APP_NAME, TAGLINE } from './site';

export type Lang = 'ja' | 'en';

/** 見出しの文節。各要素は途中で折り返さない */
export type Phrases = [string, ...string[]];

export interface Stage {
  /** 段階の 日本語名 / 英語名（大きく出す） */
  name: string;
  /** 1 行の説明 */
  line: string;
}

export interface RankRow {
  /** ランクの意味（アプリの RANK ROADMAP と 同じ言葉） */
  name: string;
  /** 例の目標での 条件 */
  criterion: string;
}

export interface Copy {
  meta: { title: string; description: string; ogAlt: string };
  skipLink: string;
  header: { home: string; langName: string; langAria: string };
  cta: {
    /** APP_STORE_URL が空のときの 表示 */
    soon: string;
    soonNote: string;
    /** APP_STORE_URL が入ったときの リンク */
    get: string;
    getNote: string;
  };
  hero: {
    voice: Phrases[];
    plain: string;
    platform: string;
    shotCaption: string;
  };
  flow: {
    heading: Phrases;
    intro: string;
    stageLabel: string;
    stages: [Stage, Stage, Stage, Stage, Stage, Stage];
    /** 01 宣言の 例（アプリの画面に出てくる 目標） */
    example: string;
    exampleLabel: string;
  };
  rank: {
    heading: Phrases;
    body: string;
    levelText: string;
    rankText: string;
    exampleLabel: string;
    /** E → S の順 */
    rows: [RankRow, RankRow, RankRow, RankRow, RankRow, RankRow];
    /** 紋章の読み上げ（{r} を E〜S に 置き換える） */
    rankAria: string;
    nowLabel: string;
  };
  widget: { heading: Phrases; body: string; note: string };
  rules: {
    heading: Phrases;
    items: [string, string, string];
    footnote: string;
    /** 30 日の記録の 図の 凡例（達成 / 未達成 / 休息日 / 休止） */
    legend: [string, string, string, string];
    gridAria: string;
  };
  privacy: {
    heading: Phrases;
    items: [
      { label: string; text: string },
      { label: string; text: string },
      { label: string; text: string },
      { label: string; text: string },
    ];
    honestyHeading: string;
    honesty: string;
  };
  closing: { voice: Phrases[]; note: string };
  footer: {
    privacy: string;
    support: string;
    soon: string;
    navAria: string;
  };
  /** 画面の撮影の 代替テキスト */
  alt: {
    main: string;
    appraisal: string;
    contract: string;
    trial: string;
    rankup: string;
    roadmap: string;
    widgets: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  ja: {
    meta: {
      title: `${APP_NAME} — ${TAGLINE.ja}`,
      description:
        '目標を宣言すると、SYSTEM があなたを鑑定し、30日の契約と毎日の試練を用意します。ランクが上がるのは、測った結果が条件に届いたときだけ。iPhone 向けに開発中です。',
      ogAlt: 'SYSTEM — 現実世界の、自己成長 RPG',
    },
    skipLink: '本文へ移動',
    header: { home: 'SYSTEM トップ', langName: 'English', langAria: 'English version' },
    cta: {
      soon: 'COMING SOON',
      soonNote: 'App Store 公開準備中',
      get: 'App Store で見る',
      getNote: 'iPhone 向け',
    },
    hero: {
      voice: [['システムを', '起動します。'], ['あなたは、', '成長を望みますか？']],
      plain: '目標をひとつ宣言すると、あなたに合わせた30日の契約と、毎日の試練が届きます。',
      platform: 'iPhone 向け',
      shotCaption: '開発中の画面',
    },
    flow: {
      heading: ['宣言から昇格まで、', 'ひとつの窓で。'],
      intro: 'タブもメニューの奥もありません。問いも、契約も、報告も、同じ SYSTEM WINDOW に開きます。',
      stageLabel: 'STAGE',
      stages: [
        { name: '宣言', line: 'なりたい姿を、自分の言葉で。' },
        { name: '鑑定', line: '時間・経験・体の調子。問いに答えると、到達点の案が出る。' },
        { name: '契約', line: '30日間・週に何日・1日何分。確かめてから、締結する。' },
        { name: '試練', line: '今日の試練は、回数か時間で示される。終えたら、報告する。' },
        { name: '査定', line: '30日が満ちたら、記録と測った結果で査定する。' },
        { name: '昇格', line: '条件に届けば、ランクがひとつ上がる。そして次の契約へ。' },
      ],
      example: '腕立て伏せを連続30回できるようになる',
      exampleLabel: 'DECLARED',
    },
    rank: {
      heading: ['ランクは、', '積んだ量では', '上がらない。'],
      body: 'EXPや日数をいくら重ねても、ランクは動きません。宣言した目標に向けて測った結果が、条件に届いたときだけ上がります。',
      levelText: '続けた記録。試練を終えるたびに増える。',
      rankText: '測った結果。条件に届いたときだけ上がる。',
      exampleLabel: '例：腕立て伏せを連続30回',
      rows: [
        { name: '新しい挑戦を開始', criterion: '契約を締結して、試練を始める' },
        { name: '基礎を確立', criterion: '続けてできる回数 11回以上' },
        { name: '初期成果', criterion: '続けてできる回数 16回以上' },
        { name: '明確な向上', criterion: '続けてできる回数 21回以上' },
        { name: '高度な成果', criterion: '続けてできる回数 26回以上' },
        { name: '最終到達点', criterion: '30回以上を、別の日に2回' },
      ],
      rankAria: '{r}級',
      nowLabel: 'NOW',
    },
    widget: {
      heading: ['今日の試練は、', 'ホーム画面から。'],
      body: 'ウィジェットのボタンを押せば、アプリを開かずに達成を報告できます。',
      note: '小・中・大の3サイズ。',
    },
    rules: {
      heading: ['休んでも、', '失うものはない。'],
      items: [
        '未達成でも、EXPとレベルは減りません。',
        '休息日も、計画のうちです。',
        '休止も中止も、いつでも。理由はいりません。休止した日は未達成に数えません。',
      ],
      footnote: '未達成は、人としての評価ではありません。',
      legend: ['達成', '未達成', '休息日', '休止'],
      gridAria: '30日の記録の例。達成の日が多く、未達成の日・休息日・休止した日も混ざっている。',
    },
    privacy: {
      heading: ['記録は、', 'このiPhoneの中に。'],
      items: [
        { label: 'ACCOUNT', text: 'アカウント登録はいりません。広告も、追跡もありません。' },
        { label: 'DATA', text: '記録はこの iPhone の中に保存されます。書き出しも、すべての消去もできます。' },
        {
          label: 'AI',
          text: 'AI は計画づくりの手助け役です。使えない端末や、通信できないときも、検証済みの試練で動きます。',
        },
        {
          label: 'EXTERNAL AI',
          text: '外部の AI で練習メニューを作るときは、目標の文と鑑定の答えがサーバーへ送られます。使うかどうかは、最初に起動したときに選べます。',
        },
      ],
      honestyHeading: '測れないものは、測れないと言う。',
      honesty:
        '「マッチョになりたい」は、そのままでは測れません。あなたが選んだ、測れる代わりの指標で判定し、そのことを契約にはっきり書きます。',
    },
    closing: {
      voice: [['準備ができたら、', '宣言を。']],
      note: 'iPhone 向けに開発中です。公開日と価格は、まだ決まっていません。',
    },
    footer: {
      privacy: 'プライバシーポリシー',
      support: 'サポート',
      soon: '準備中',
      navAria: 'サイトの情報',
    },
    alt: {
      main: 'メインの SYSTEM WINDOW。レベル9、称号「挑戦者」、今日の試練3つ（腕立て伏せ17回・プランク58秒・ストレッチ7分）、目標「腕立て伏せを連続30回できるようになる」と C級の紋章。',
      appraisal:
        '鑑定の問いの窓。「いまの所属に最も近いものを選択してください」と4つの選択肢。答えた問いの窓が後ろに重なっている。',
      contract:
        '締結済みの契約の窓。目標「腕立て伏せを連続30回できるようになる」、E級からD級へ、30日間・週4日・1日6分。規則として、締結後30日間は内容を変更できないこと、休止・中止はいつでも理由なしでできること、未達成でもEXPとレベルは失われないことが書かれている。',
      trial: '試練の詳細の窓。「ストレッチ 7分」、やり方の説明、7分のタイマー、「達成を報告する」ボタン。',
      rankup: 'ランクアップの演出。紫の B級の紋章と「明確な能力・成果の向上」の文字。',
      roadmap:
        'RANK ROADMAP の窓。S級からE級まで6段の条件が、続けてできる腕立て伏せの回数で並び、いまはD級。',
      widgets:
        'ホーム画面のウィジェット。小（STATUS と NEXT QUEST の達成ボタン）、中（今日の試練2つ）、大（レベルと今日の試練3つ）。',
    },
  },

  en: {
    meta: {
      title: `${APP_NAME} — ${TAGLINE.en}`,
      description:
        'Declare a real goal. The SYSTEM appraises you, then sets a 30-day contract and a trial for every day. Your rank only rises when a measured result meets the bar. In development for iPhone.',
      ogAlt: 'SYSTEM — A self-growth RPG for the real world',
    },
    skipLink: 'Skip to content',
    header: { home: 'SYSTEM home', langName: '日本語', langAria: '日本語版' },
    cta: {
      soon: 'COMING SOON',
      soonNote: 'Not on the App Store yet',
      get: 'View on the App Store',
      getNote: 'For iPhone',
    },
    hero: {
      voice: [['SYSTEM online.'], ['Do you wish', 'to grow?']],
      plain: 'Declare one real goal. You get a 30-day contract built around you, and a trial for every day.',
      platform: 'For iPhone',
      shotCaption: 'Screens from the current build',
    },
    flow: {
      heading: ['From declaration', 'to promotion,', 'in one window.'],
      intro:
        'No tabs, no menus to dig through. Questions, the contract and your reports all open in the same SYSTEM WINDOW.',
      stageLabel: 'STAGE',
      stages: [
        { name: 'Declaration', line: 'Say what you want to become, in your own words.' },
        {
          name: 'Appraisal',
          line: 'Answer a few questions — time, experience, physical limits. The SYSTEM proposes where this can lead.',
        },
        { name: 'Contract', line: '30 days, which weekdays, how many minutes. Read it, then seal it.' },
        { name: 'Trial', line: 'Each trial comes with a count or a time. Finish it, then report it.' },
        { name: 'Assessment', line: 'When the 30 days are up, the SYSTEM assesses your record and measured results.' },
        { name: 'Promotion', line: 'Meet the bar and your rank goes up one step. Then on to the next contract.' },
      ],
      example: 'Do 30 push-ups in a row',
      exampleLabel: 'DECLARED',
    },
    rank: {
      heading: ['Rank isn’t farmed.', 'It’s measured.'],
      body: 'Piling up EXP or days won’t move your rank. It rises only when a measured result toward your declared goal meets the bar.',
      levelText: 'How consistently you show up. Grows with every trial.',
      rankText: 'What you can actually do. Rises only when you meet the bar.',
      exampleLabel: 'Example: 30 push-ups in a row',
      rows: [
        { name: 'A new challenge begins', criterion: 'Seal the contract and start the trials' },
        { name: 'Foundation set', criterion: '11+ push-ups in a row' },
        { name: 'First results', criterion: '16+ push-ups in a row' },
        { name: 'Clear progress', criterion: '21+ push-ups in a row' },
        { name: 'Advanced results', criterion: '26+ push-ups in a row' },
        { name: 'Final goal', criterion: '30+ in a row, on two separate days' },
      ],
      rankAria: 'Rank {r}',
      nowLabel: 'NOW',
    },
    widget: {
      heading: ['Today’s trials,', 'on your Home Screen.'],
      body: 'Tap the button on the widget to report a trial done — without opening the app.',
      note: 'Small, medium and large.',
    },
    rules: {
      heading: ['Missing a day', 'costs you nothing.'],
      items: [
        'Miss a trial and you keep your EXP and level.',
        'Rest days are part of the plan.',
        'Pause or end a contract any time, no reason needed. Paused days don’t count as misses.',
      ],
      footnote: 'A missed trial is not a verdict on you.',
      legend: ['Done', 'Missed', 'Rest day', 'Paused'],
      gridAria: 'An example 30-day record: mostly completed days, with some missed days, rest days and paused days mixed in.',
    },
    privacy: {
      heading: ['Your record stays', 'on this iPhone.'],
      items: [
        { label: 'ACCOUNT', text: 'No sign-up. No ads. No tracking.' },
        { label: 'DATA', text: 'Your record is stored on this iPhone. You can export it, or erase all of it.' },
        {
          label: 'AI',
          text: 'AI helps build the plan, but nothing depends on it. On devices without it, or offline, the SYSTEM uses its own vetted trials.',
        },
        {
          label: 'EXTERNAL AI',
          text: 'If you use an external AI model to build practice plans, your goal text and appraisal answers are sent to a server. You choose whether to use it when you first open the app.',
        },
      ],
      honestyHeading: 'What can’t be measured, it says so.',
      honesty:
        '“Get ripped” can’t be measured as it stands. You pick measurable stand-ins, the SYSTEM judges by those — and the contract says so plainly.',
    },
    closing: {
      voice: [['When you’re ready,', 'declare.']],
      note: 'In development for iPhone. Release date and pricing are not set yet.',
    },
    footer: {
      privacy: 'Privacy Policy',
      support: 'Support',
      soon: 'Coming soon',
      navAria: 'Site information',
    },
    alt: {
      main: 'The main SYSTEM WINDOW (in Japanese): level 9 with the title “Challenger”, three trials for today (17 push-ups, a 58-second plank, 7 minutes of stretching), and the goal “Do 30 push-ups in a row” with a rank C emblem.',
      appraisal:
        'An appraisal question window (in Japanese) asking which group you currently belong to, with four choices. Windows for questions already answered are stacked behind it.',
      contract:
        'A sealed contract window (in Japanese): the goal “Do 30 push-ups in a row”, rank E to D, 30 days, 4 days a week, 6 minutes a day. Its rules: the contract can’t be changed for 30 days once sealed, you can pause or end it any time without a reason, and missed trials never cost EXP or levels.',
      trial: 'A trial detail window (in Japanese): “Stretch, 7 minutes”, how to do it, a 7-minute timer and a “Report done” button.',
      rankup: 'The rank-up moment: a violet rank B emblem and the words “Clear progress in ability and results” (in Japanese).',
      roadmap:
        'The RANK ROADMAP window (in Japanese): six steps from S down to E, each set as a number of push-ups in a row. The current rank is D.',
      widgets:
        'Home Screen widgets (in Japanese): small ones for status and the next trial with a Done button, a medium one with two trials, and a large one with the level and three trials.',
    },
  },
};
