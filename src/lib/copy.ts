/**
 * 2 言語の文言の辞書。**日本語が正**。英語は 直訳でなく、英語として 自然な文に する。
 *
 * 言葉は アプリと そろえる（アプリ D-254。日本語は ゲームで なじみのある言葉、英語は 前のまま）: 目標（宣言する）Declaration / 適性チェック Appraisal /
 * 契約 Contract / クエスト Trial / ランクアップクエスト Rank-Up Quest / ランクアップ Promotion / スキル Skill / Bランク Rank B。アプリの文言（画面の言い回し・ランクの名前・規則）を
 * 変えたら ここも 合わせる（CLAUDE.md）。
 *
 * 事実の決まり: 価格・ダウンロード数・評価・公開日は 書かない（どれも 未定 / 無い）。
 * アプリが していないことを 書かない（例: ロック画面のウィジェットは 未検証なので 触れない）。
 *
 * 型の決まり: 数が決まっているものは タプルにする（`npm run build` = `astro check && astro build` が
 * ja / en の 片方の 入れ忘れ・数の 食い違いを 落とす）。
 * 見出しは 文節の配列（`Phrases`）。各要素は 途中で 折り返さない（ja は 詰めて、en は 空白で つなぐ）。
 */
import { APP_NAME, APP_NAME_LONG, TAGLINE } from './site';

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

/** 長さ N の タプル（ja / en で 節の数が 食い違うと build が 落ちる） */
type Tuple<T, N extends number, R extends T[] = []> = R['length'] extends N ? R : Tuple<T, N, [...R, T]>;

/**
 * 長い文書の 段落（文字列）か 箇条書き。文の中の 差し込み（Rich.astro）:
 * `{operator}` 運営者の名前 / `{email}` 問い合わせ先 /
 * `{openai}` `{apple}` 各社の方針への リンク / `{privacy}` `{terms}` サイト内の ページへの リンク。
 * 知らない `{…}` は build が 落とす。
 */
export type LegalBlock = string | { list: [string, ...string[]] };

export interface LegalSection {
  heading: string;
  blocks: [LegalBlock, ...LegalBlock[]];
}

export interface LegalDoc<N extends number> {
  /** タイトルバーの 英字の題 */
  label: string;
  /** 見出し（h1）。<title> にも 使う */
  title: string;
  /** meta description */
  description: string;
  intro: string;
  /** 番号は 並び順で 振る（01, 02, …） */
  sections: Tuple<LegalSection, N>;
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
  /** 起動の演出（Boot.astro）。立ち上がる 順の 行（アプリの 窓の 名前。英字の ラベルなので 両方の言語で 同じ）と、飛ばす 合図 */
  boot: {
    lines: [string, string, string, string];
    skip: string;
  };
  hero: {
    voice: Phrases[];
    plain: string;
    platform: string;
    shotCaption: string;
    /** 最初の画面の 動画（起動 → 宣言 → 適性チェック → クエストの生成。D-241） */
    /** steps: 動画の 3 場面の 説明（App Store の 動画と 同じ文。アプリの scripts/store/compose_preview.py の COPY と そろえる） */
    demo: { alt: string; pause: string; play: string; caption: string; steps: { head: Phrases; sub: Phrases }[] };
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
  /** スキルツリー（アプリの D-244・D-253。SKILL TREE の画面） */
  skill: {
    heading: Phrases;
    body: string;
    note: string;
    /** スキルレベルの 図の 読み上げ（{n} = 灯った数） */
    levelAria: string;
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
    terms: string;
    support: string;
    navAria: string;
  };
  /** 利用規約・プライバシーポリシー・サポート（LegalPage.astro） */
  legal: {
    updated: string;
    back: string;
    /** OPERATOR_NAME / CONTACT_EMAIL（site.ts）が 空のあいだ 出す 目印 */
    unfilled: string;
    operator: string;
    contact: string;
    terms: LegalDoc<12>;
    privacy: LegalDoc<12>;
    support: LegalDoc<7>;
  };
  /** 画面の撮影の 代替テキスト */
  alt: {
    main: string;
    appraisal: string;
    contract: string;
    trial: string;
    rankupquest: string;
    rankup: string;
    roadmap: string;
    skilltree: string;
    widgets: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  ja: {
    meta: {
      title: `${APP_NAME} — ${TAGLINE.ja}`,
      description:
        '目標を宣言すると、SYSTEM が適性チェックをして、30日の契約と毎日のクエストを用意します。クエストの日数とランクアップクエストがそろうと、ランクは自動で上がります。iPhone 向けに開発中です。',
      ogAlt: `${APP_NAME} — ${TAGLINE.ja}`,
    },
    skipLink: '本文へ移動',
    header: { home: `${APP_NAME} トップ`, langName: 'English', langAria: 'English version' },
    cta: {
      soon: 'COMING SOON',
      soonNote: 'App Store 公開準備中',
      get: 'App Store で見る',
      getNote: 'iPhone 向け',
    },
    boot: { lines: ['STATUS', 'APPRAISAL', 'CONTRACT', 'DAILY QUEST'], skip: 'TAP TO SKIP' },
    hero: {
      voice: [['システムを', '起動します。'], ['あなたは、', '成長を望みますか？']],
      plain: '目標をひとつ宣言すると、あなたに合わせた30日の契約と、毎日のクエストが届きます。',
      platform: 'iPhone 向け',
      shotCaption: '開発中の画面',
      demo: {
        alt: 'アプリの最初の流れの録画。SYSTEM が「成長を望みますか？」と問い、目標「鋼の肉体を 手に入れる」を宣言すると、AI が 年代・道具・重視するものなどを問い、答えに合わせて30日のクエスト（スクワット・膝つき腕立て伏せ・ヒップリフト・デッドバグ・練習記録）を作る。静止画は そのクエストの一覧の画面。',
        pause: '動画を止める',
        play: '動画を再生する',
        caption: '開発中の画面の録画',
        steps: [
          { head: ['システムが、', 'あなたに問う。'], sub: ['『成長を望みますか？』', 'すべては、', 'ここから始まる。'] },
          {
            head: ['目標を宣言すれば、', 'クエストが届く。'],
            sub: ['いくつかの質問に', '答えるだけ。', 'AIが、', 'あなた専用の', '毎日のメニューを', '組み立てる。'],
          },
          { head: ['現実で、', 'レベルを上げろ。'], sub: ['クエストをこなして', 'EXPを積み、', '続ければ、', 'ランクは', '自動で上がる。'] },
        ],
      },
    },
    flow: {
      heading: ['目標も、', 'クエストも、', 'ひとつの画面で。'],
      intro: 'タブもメニューの奥もありません。質問も、契約も、報告も、同じ SYSTEM WINDOW に開きます。',
      stageLabel: 'STAGE',
      stages: [
        { name: '目標', line: 'なりたい姿を、自分の言葉で宣言する。' },
        { name: '適性チェック', line: '時間・経験・体の調子。質問に答えると、ゴールの案が出る。' },
        { name: '契約', line: '30日間・週に何日・1日何分。確かめてから、契約する。30日が終わったら、次の30日の強さを選ぶ。' },
        { name: 'クエスト', line: '今日のクエストは、回数か時間で示される。終えたら、報告する。' },
        { name: 'ランクアップクエスト', line: '次のランクが近づくと、特別なクエストが出る。力を試して、記録する。' },
        { name: 'ランクアップ', line: 'クエストの日数とランクアップクエストがそろった日に、ランクが自動で上がる。30日を待たず、申請もいらない。' },
      ],
      example: '腕立て伏せを連続30回できるようになる',
      exampleLabel: 'DECLARED',
    },
    rank: {
      heading: ['ランクは、', '続けた日々と', 'ランクアップ', 'クエストで', '上がる。'],
      body: 'DランクとCランクは、クエストを達成した日数で上がります。Bランクからは、日数に加えてランクアップクエストのクリアが必要です。Sランクは、宣言した最終目標の達成です。条件がそろった日に、申請なしで自動で上がります。EXPだけでは、ランクは動きません。Sランクに届いた後も、同じクエストを続けるキープ契約で、EXPを積めます。',
      levelText: '続けた記録。クエストを達成するたびにEXPが増え、ランクが上がるほど1回の量も増える。',
      rankText: 'クエストの日数とランクアップクエスト。そろった日に自動で上がる。',
      exampleLabel: '例：腕立て伏せを連続30回',
      rows: [
        { name: '新しい挑戦を開始', criterion: '契約を結んで、クエストを始める' },
        { name: '基礎を確立', criterion: 'クエスト 2日' },
        { name: '初期成果', criterion: 'クエスト 4日' },
        { name: '明確な向上', criterion: 'クエスト 10日 ＋ ランクアップクエスト' },
        { name: '高度な成果', criterion: 'クエスト 16日 ＋ ランクアップクエスト' },
        { name: '最終ゴール', criterion: '最終目標：続けてできる回数 30回' },
      ],
      rankAria: '{r}ランク',
      nowLabel: 'NOW',
    },
    skill: {
      heading: ['クエストをこなすと、', 'スキルツリーが', '育つ。'],
      body: '目標は、前提でつながったスキルツリーに分かれます。クエストを達成するたびに、つながるスキルのレベルが、自動で上がります。',
      note: '習得したかどうかは、練習の数ではなく、ランクアップクエストで確かめます。',
      levelAria: 'スキルレベル 5 のうち {n}',
    },
    widget: {
      heading: ['今日のクエストは、', 'ホーム画面から。'],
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
          text: 'AI は計画づくりの手助け役です。使えない端末や、通信できないときも、標準のクエストで動きます。',
        },
        {
          label: 'EXTERNAL AI',
          text: '「送る」を選んだときだけ、目標・適性チェックの答え・クエストの記録が Apple と外部の AI のサーバーへ送られます。送るかどうかは最初に選び、あとから設定で変えられます。',
        },
      ],
      honestyHeading: '測れないものは、測れないと言う。',
      honesty:
        '「マッチョになりたい」は、そのままでは測れません。あなたが選んだ、測れる代わりの目安で判定し、そのことを契約にはっきり書きます。',
    },
    closing: {
      voice: [['準備ができたら、', '宣言を。']],
      note: 'iPhone 向けに開発中です。公開日と価格は、まだ決まっていません。',
    },
    footer: {
      privacy: 'プライバシーポリシー',
      terms: '利用規約',
      support: 'サポート',
      navAria: 'サイトの情報',
    },
    legal: {
      updated: '最終更新日',
      back: '← トップページへ戻る',
      unfilled: '（公開前に 記入）',
      operator: '運営者',
      contact: 'お問い合わせ',
      terms: {
        label: 'TERMS OF USE',
        title: '利用規約',
        description: `iPhone アプリ「${APP_NAME_LONG.ja}」の利用規約。サブスクリプション、AI の機能、健康と安全、免責について。`,
        intro: `この利用規約（以下「本規約」）は、{operator}（以下「運営者」）が提供する iPhone 向けアプリ「${APP_NAME_LONG.ja}」（以下「本アプリ」）の利用条件を定めるものです。本アプリを利用する前に、お読みください。`,
        sections: [
          {
            heading: 'この規約について',
            blocks: [
              '本アプリを利用した時点で、本規約に同意したものとみなします。同意できない場合は、本アプリを利用しないでください。',
              '情報の扱いについては、{privacy}に定めます。',
            ],
          },
          {
            heading: '本アプリについて',
            blocks: [
              '本アプリは、目標を宣言し、適性チェック・30日の契約・毎日のクエスト・ランクアップという流れで、自分の成長を記録する自己啓発のための道具です。アカウントの登録なしで使えます。',
            ],
          },
          {
            heading: '健康と安全',
            blocks: [
              {
                list: [
                  '本アプリは、医療・法律・金融の助言を行いません。',
                  'AI が作ったクエストを含め、クエストの内容は、医師やトレーナーなどの専門家が確認したものではありません。',
                  '体調が悪いとき、痛みや不安があるときは、クエストを行わず、医師などの専門家に相談してください。',
                  'クエストを行うかどうか、どこまで行うかは、ご自身で判断してください。ご自身の健康と安全は、ご自身の責任で守ってください。',
                ],
              },
              '契約は、いつでも休止・中止できます。',
            ],
          },
          {
            heading: 'AI の機能',
            blocks: [
              '本アプリは、クエストや計画を作るために AI を使います。AI の機能は、通信の状況、端末の対応、利用の上限などによって、使えないことや、内容が変わることがあります。',
              'AI が作った内容は、不正確なことがあります。内容を確かめ、合わないと感じたときは行わないでください。',
            ],
          },
          {
            heading: '記録とバックアップ',
            blocks: [
              '記録は端末の中に保存され、写しがあなたの iCloud に残ります（iCloud にサインインしていて、設定で切にしていないとき）。写しから戻せないこともあります。端末の故障・紛失や、アプリの削除によって失われることがあります。必要に応じて、アプリ内の SYSTEM MENU から記録を書き出し、バックアップを保存してください。',
            ],
          },
          {
            heading: 'LV1 PRO（サブスクリプション）',
            blocks: [
              '本アプリで LV1 PRO を提供する場合、次のとおりとします。',
              {
                list: [
                  'LV1 PRO は、Apple の App 内課金による、自動更新のサブスクリプション（月額または年額）です。代金は Apple アカウントに請求されます。',
                  '価格は、購入するときにアプリ内に表示されます。',
                  '無料の体験期間を設けることがあります。その場合、体験期間が終わった時点で最初の請求が行われます。',
                  '期間が終わる 24 時間前までに解約しない限り、自動で更新されます。',
                  '解約は、iPhone の「設定」→「Apple アカウント」（いちばん上のお名前）→「サブスクリプション」から行えます。',
                  '返金は、Apple が Apple の規定に従って扱います。',
                  '解約しても、記録と結んだ契約は残ります。',
                  '購入によって、EXP・ランク・ランクアップの条件が変わることはありません。',
                ],
              },
            ],
          },
          {
            heading: '禁止事項',
            blocks: [
              '本アプリの利用にあたり、次のことをしてはいけません。',
              {
                list: [
                  '本アプリが使う中継サーバーを解析すること、リバースエンジニアリングすること、本アプリ以外から呼び出すこと。',
                  'AI の機能に過度な負荷をかけること、利用の上限を回避しようとすること、そのほか AI の機能を不正に使うこと。',
                  '法令に違反する目的や、他人の権利を侵害する目的で使うこと。',
                  '本アプリの提供を妨げること。',
                ],
              },
            ],
          },
          {
            heading: '知的財産',
            blocks: [
              '本アプリとこのサイトの文章・画像・紋章・デザイン・プログラムに関する権利は、運営者または正当な権利者に帰属します。あなたが入力した目標や記録の内容は、あなたのものです。',
            ],
          },
          {
            heading: '免責と責任の制限',
            blocks: [
              '運営者は、本アプリや AI が作った内容が正確であること、あなたの目的に合うこと、中断や不具合が起きないことを保証しません。',
              '運営者は、運営者の責めに帰すべき事由がある場合を除き、本アプリの利用によって生じた損害について責任を負いません。',
              '運営者が責任を負う場合でも、運営者に故意または重大な過失がある場合を除き、その範囲は通常生じる損害に限られ、その額は、損害が生じる前の 12 か月にあなたが本アプリのために支払った金額を上限とします。',
              '本規約のどの定めも、法令によって制限できない運営者の責任を制限するものではありません。',
            ],
          },
          {
            heading: '規約の変更',
            blocks: [
              '運営者は、本規約を変更することがあります。変更するときは、変更後の内容と、効力が生じる日を、その日より前にこのページでお知らせし、最終更新日を改めます。効力が生じた後に本アプリを利用した場合、変更後の規約に同意したものとみなします。',
            ],
          },
          {
            heading: '準拠法',
            blocks: ['本規約は、日本法に従って解釈されます。'],
          },
          {
            heading: '運営者とお問い合わせ',
            blocks: [{ list: ['運営者：{operator}', 'お問い合わせ：{email}'] }],
          },
        ],
      },
      privacy: {
        label: 'PRIVACY POLICY',
        title: 'プライバシーポリシー',
        description: `iPhone アプリ「${APP_NAME_LONG.ja}」のプライバシーポリシー。記録の保存場所、外部に送る情報と、送らない情報。`,
        intro: `このプライバシーポリシーは、{operator}（以下「運営者」）が提供する iPhone 向けアプリ「${APP_NAME_LONG.ja}」（以下「本アプリ」）で、情報をどう扱うかを説明するものです。`,
        sections: [
          {
            heading: '集めない情報',
            blocks: [
              {
                list: [
                  'アカウントの登録はありません。',
                  '運営者は、あなたの名前・メールアドレス・連絡先・広告用の識別子を集めません。',
                  '広告、利用状況の解析（アナリティクス）の SDK、追跡（トラッキング）、そのほかの第三者の SDK は使っていません。',
                ],
              },
            ],
          },
          {
            heading: '端末に保存する記録',
            blocks: [
              '目標、適性チェックの答え、契約、クエストの達成、測った結果、ビジョン（任意で書く、なりたい姿と避けたい姿）、設定は、あなたの端末の中に保存されます。',
              'アプリを入れ直したときや機種変更のときに続きから戻せるように、記録の写しを、あなたの iCloud に残します。運営者は、この写しを読めません。写しには、体重などの体の値、金額、痛みや体の制約の答え、ビジョンを入れません。目標の文、契約、クエストの達成、そのほかの測った結果、1 日に使える時間・曜日・道具・年代は入ります。目標の文にご自分で書いた数字は、そのまま入ります。',
              {
                list: [
                  '写しを残すかどうかは、SYSTEM MENU の「データ」で、いつでも変えられます。切にすると、その端末の写しは iCloud から消えます。',
                  '「すべてのデータを削除する」を選ぶと、iCloud の写しも消えます。ほかの端末で本アプリを使うと、その端末の記録は、また iCloud に残ります。',
                  'アプリを削除しても、iCloud の写しは消えません。消したいときは、アプリを削除する前に、上の操作をしてください。',
                ],
              },
              '記録は、次の方法でも扱えます。',
              {
                list: [
                  'アプリ内の SYSTEM MENU の「データ」から、記録をバックアップのファイル（JSON）として書き出せます。',
                  '書き出したファイルは、同じ「データ」から取り込めます。取り込みは追加だけで、いまの記録を上書き・削除しません。',
                  '同じ「データ」から、すべてのデータを削除できます。',
                  'アプリを削除すると、端末の中のデータも削除されます。',
                ],
              },
            ],
          },
          {
            heading: 'AI と、送るかどうかの選択',
            blocks: [
              '既定では、クエストは端末の中の AI（Apple Intelligence）か、本アプリに組み込んだ標準のひな形で作ります。端末の中の AI は、データを端末の外へ送りません。',
              '初めて使うとき、あなたに合わせたクエストを作るために、データを端末の外へ送るかどうかをお尋ねします。「送る」を選ばない限り、何も送られません。',
              {
                list: [
                  'アプリ内の SYSTEM MENU の「AI とプライバシー」で、Apple の Private Cloud Compute と外部の AI（OpenAI）を、それぞれいつでも切にできます。',
                  '「AI を使う」を切にすると、AI は使わず、標準の候補だけでクエストを作ります。',
                  '送る内容の説明を変えたときは、改めて同意をいただくまで、端末の外へは送りません。',
                  '日々の達成、EXP、ランクの判定には、AI を使いません。',
                ],
              },
            ],
          },
          {
            heading: '「送る」を選んだときに送る情報',
            blocks: [
              'Apple の Private Cloud Compute に送るもの：',
              {
                list: [
                  '適性チェックとクエストの作成：目標の文、適性チェックの答え（年代・経験・使える時間・道具・場所・体の制約）、ほかの契約の曜日ごとの時間。',
                  '成長レポート：クエストごとの達成の回数、未達成の多い曜日、測定の結果、成長レポートで答えたきつさ・続けにくい理由・痛みの報告、前回の成長レポートのコメント。',
                  '契約の更新：成長レポートと同じ記録、前の 30 日のクエストごとの達成の回数と量、習得したスキルや続いた練習などの成長の記録。',
                  '送らないもの：入力した金額・体重などの体の数値（測定は、値を送らず、基準からの変化の割合だけを送ります）、名前、ビジョン。',
                ],
              },
              '始めの短い成長レポートは、端末の中の AI を先に使います。通信できないとき、1 日の上限に達したときは、端末の中の AI で作ります。',
              '運営者の中継サーバーを通して OpenAI の API に送るもの：',
              {
                list: [
                  '練習メニュー（種目・手順・回数）の作成：目標の文、適性チェックの答え（年代・経験・使える時間・道具・場所・体の制約）、それらをもとにした計画の要約、ほかの契約の曜日ごとの時間。',
                  '契約の更新：前の 30 日のクエストごとの達成の回数と量、記録から分かる習得したスキル、次の 30 日の重点と方針。',
                  '送らないもの：金額、体の数値、測定の結果、成長レポートの答え、ビジョン、名前や連絡先。',
                ],
              },
              '中継サーバーに届かないとき、上限に達したときは、Apple の AI で作ります。外部の AI が作った練習も、ほかの AI と同じ検査を通します。',
            ],
          },
          {
            heading: '中継サーバー',
            blocks: [
              '中継サーバーは、依頼と応答の内容を保存せず、ログにも書きません。',
              '中継サーバーは、Apple の App Attest を使って、依頼が正規の本アプリから届いたものであることを確かめます。このために、インストールごとに作られる鍵の ID が依頼に付きます。この ID は、名前や連絡先とは結び付きません。アプリを入れ直すと、新しいものに変わります。',
              '依頼を確かめ、使いすぎを防ぐために、中継サーバーは次の記録だけを保存します。',
              {
                list: [
                  '鍵の ID と、その鍵で確かめるための公開鍵（最後に使われてから 400 日で消します）',
                  '鍵の ID ごとの、依頼の日時、機能の名前、処理した量（トークン数）、結果の名前（最長 400 日）',
                ],
              },
              'IP アドレスは保存しません。短い時間の回数を数えるために、メモリの中で一時的に使うだけです。',
            ],
          },
          {
            heading: 'Apple と OpenAI での扱い',
            blocks: [
              '送られた情報が Apple と OpenAI の側でどう扱われるかは、それぞれの方針に従います。',
              'OpenAI の公開している説明によると、API に送られた内容は、不正利用を監視するために最長 30 日間 OpenAI に保持されることがあり、OpenAI のモデルの学習には使われません（2026 年 12 月に確認）。運営者は、OpenAI に内容を保存させる設定を使っていません。',
              { list: ['{openai}', '{apple}'] },
            ],
          },
          {
            heading: '通知',
            blocks: [
              '通知は、端末の中で予定するローカル通知だけです。通知の文は決まった文で、目標やクエストの内容は含みません。',
            ],
          },
          {
            heading: '購入',
            blocks: [
              'LV1 PRO（サブスクリプション）を提供する場合、購入の手続きは Apple が行います。運営者は、カード番号などの支払いの情報を受け取りません。加入の状態は、端末の中から Apple に確かめます。',
              'LV1 PRO に加入していて、外部の AI に送ることを選んでいる場合、利用の上限を分けるために、Apple が署名した購入の証明（取引の ID、商品、期限、価格と通貨、購入した国や地域などを含みます。名前や Apple アカウントは含みません）を、依頼と一緒に中継サーバーへ送ります。中継サーバーは、証明そのものを保存せず、取引の ID から作った照合用の値だけを、最長 400 日保存します。',
            ],
          },
          {
            heading: '未成年の方について',
            blocks: [
              '未成年の方は、保護者の方と一緒にこのポリシーを読み、同意を得たうえで使ってください。',
              'アプリは、適性チェックの中で年代（小学生、中学生、高校生など）を確かめます。生年月日や名前は聞きません。',
              '年代が未成年（小学生・中学生・高校生）のとき、および年代が分からないときは、外部の AI に送ることを選んでいても、目標と答えを OpenAI には送りません。この場合、練習メニューは Apple の AI だけで作ります。',
              '保護者の方で、お子さまの利用についてご質問があるときは、サポートのページの連絡先までお知らせください。',
            ],
          },
          {
            heading: 'このポリシーの変更',
            blocks: ['このポリシーを変更したときは、このページに掲載し、最終更新日を改めます。'],
          },
          {
            heading: '利用規約',
            blocks: ['本アプリの利用条件は、{terms}に定めます。'],
          },
          {
            heading: '運営者とお問い合わせ',
            blocks: [{ list: ['運営者：{operator}', 'お問い合わせ：{email}'] }],
          },
        ],
      },
      support: {
        label: 'SUPPORT',
        title: 'サポート',
        description: `iPhone アプリ「${APP_NAME_LONG.ja}」のサポート。お問い合わせ、記録の書き出し・取り込み・削除、契約の休止と中止、通知、AI の設定、サブスクリプション。`,
        intro: '困ったときは、まずここをご覧ください。',
        sections: [
          {
            heading: 'お問い合わせ',
            blocks: [
              '不具合やご質問は、メールでお送りください：{email}',
              'お使いの iPhone の機種、iOS とアプリの版（SYSTEM MENU の「このアプリについて」に出ます）、起きたことを書いていただけると、調べやすくなります。',
            ],
          },
          {
            heading: '記録の保存と、続きからの復元',
            blocks: [
              '記録はあなたの端末の中に保存され、写しがあなたの iCloud に残ります（iCloud にサインインしているとき）。アプリを入れ直すと、前の記録から続けるかをたずねます。写しには、体重などの体の値、金額、痛みや体の制約の答え、ビジョンは入りません。本アプリの運営者は、あなたの記録を見ることも、元に戻すこともできません。機種変更や万一に備えて、バックアップを書き出しておいてください。',
            ],
          },
          {
            heading: '記録の書き出し・取り込み・削除',
            blocks: [
              {
                list: [
                  '書き出し：アプリ内の SYSTEM MENU の「データ」から、記録をバックアップのファイル（JSON）として保存できます。',
                  '取り込み：同じ「データ」の「バックアップを取り込む」から、書き出したファイルを読み込めます。取り込みは追加だけで、いまの記録を上書き・削除しません。機種変更のときは、前の端末で書き出し、新しい端末で取り込んでください。',
                  '削除：同じ「データ」から、すべてのデータを削除できます。この操作は取り消せません。',
                  'アプリを削除すると、端末の中のデータも削除されます。',
                ],
              },
            ],
          },
          {
            heading: '契約の休止と中止',
            blocks: [
              '契約は、SYSTEM MENU の「契約」か、契約の画面から、いつでも休止・再開・中止できます。理由はいりません。',
              {
                list: [
                  '休止した日は、未達成に数えません。契約の期限は延びません。',
                  '中止しても、これまでの EXP・レベル・ランクは残ります。',
                ],
              },
            ],
          },
          {
            heading: '通知',
            blocks: [
              'SYSTEM MENU の「通知」で、1 日 1 回の通知の入・切と時刻を選べます。通知に、目標やクエストの内容は出しません。',
              '通知が届かないときは、iPhone の「設定」→「通知」で、本アプリの通知が許可されているかを確かめてください。',
            ],
          },
          {
            heading: 'AI と、端末の外へ送る設定',
            blocks: [
              'SYSTEM MENU の「AI とプライバシー」で、AI を使うかどうか、Apple の Private Cloud Compute と外部の AI（OpenAI）に送るかどうかを、いつでも変えられます。送る内容は「送る内容をくわしく見る」と{privacy}に書いてあります。',
              'AI を切にしても、標準のクエストで、目標の宣言からランクアップまで進められます。',
            ],
          },
          {
            heading: 'サブスクリプション（LV1 PRO）',
            blocks: [
              'LV1 PRO を提供している場合の手続きです。',
              {
                list: [
                  '解約：iPhone の「設定」→「Apple アカウント」（いちばん上のお名前）→「サブスクリプション」から行えます。期間が終わる 24 時間前までに解約すると、次の更新は行われません。',
                  '復元：機種変更や入れ直しの後は、アプリ内の LV1 PRO の画面の「購入を復元する」を押してください。',
                  '解約しても、記録と結んだ契約は残ります。返金は、Apple が Apple の規定に従って扱います。',
                ],
              },
            ],
          },
        ],
      },
    },
    alt: {
      main: 'メインの SYSTEM WINDOW。レベル14、称号「探求者」、今日のクエスト「膝つき腕立て伏せ 18回」と全達成のボーナス、目標「腕立て伏せを連続30回できるようになる」と Cランクの紋章、契約の10日目。目標の下に「Bランクまで クエスト あと 6 日」「連続 5 日」。',
      appraisal:
        '適性チェックの質問の画面。「使える道具を すべて 選択してください」と、自重・ダンベル・バーベル・トレーニングマシン・懸垂バー・該当なしの選択肢。答えた質問の画面が後ろに重なっている。',
      contract:
        '契約の画面。目標「腕立て伏せを連続30回できるようになる」、EランクからDランクへ、30日間・週4日・1日6分。クエストは「膝つき腕立て伏せ」と「1週間を振り返る」。規則は、契約後は変更できない、休止・中止はいつでも、未達成でもEXPは減らない、の3つ。',
      trial: 'クエストの詳細の画面。「ストレッチ 7分」、反動をつけず痛みのない範囲でゆっくり伸ばすという説明、7分のタイマー、「達成を報告する」ボタンと「未達成として記録する」。',
      rankupquest:
        'ホームの DAILY QUEST。「膝つき腕立て伏せ 21回」の下に、紫の枠と Bランクの紋章が付いた「ランクアップクエスト」の札。「続けてできる腕立て伏せ 21回 以上」「クリアで Bランクへ」「測る」。',
      rankup: 'ランクアップの演出。紫の Bランクの紋章と「Bランクに 上がりました」「STATUS の枠が 進化しました」の文字。',
      roadmap:
        'RANK の画面。目標「腕立て伏せを連続30回できるようになる」、E から S まで並んだ紋章のうち C が光り、「Bランクまで クエスト あと 6 日」。条件は、クエスト達成日数 4／10日と、続けてできる腕立て伏せ 21回以上（いま11回。クエスト あと 4 日で挑める）。最終ゴールは「続けてできる腕立て伏せ 30回」。',
      skilltree:
        'SKILL TREE の画面。目標「腕立て伏せを連続30回できるようになる」からスキルが枝分かれした木。「フォームの安定」と、その先の「反復の土台」は習得済み、その先の「持続する力」と「ゴール」はまだ閉じている。目標の根からは「継続の土台」も伸びている。各スキルに、スキルレベルを示す5つの菱形とランクの文字が付く。',
      widgets:
        'ホーム画面のウィジェット。小（レベル27の STATUS と、NEXT QUEST「ストレッチ 7分」の達成ボタン）、中（レベルと今日のクエスト2つ）、大（レベル・称号・Cランクの紋章と今日のクエスト3つ）。',
    },
  },

  en: {
    meta: {
      title: `${APP_NAME} — ${TAGLINE.en}`,
      description:
        'Declare a real goal. The SYSTEM appraises you, then sets a 30-day contract and a trial for every day. Once you have the practice days and clear the Rank-Up Quest, your rank rises on its own. In development for iPhone.',
      ogAlt: `${APP_NAME} — ${TAGLINE.en}`,
    },
    skipLink: 'Skip to content',
    header: { home: `${APP_NAME} home`, langName: '日本語', langAria: '日本語版' },
    cta: {
      soon: 'COMING SOON',
      soonNote: 'Not on the App Store yet',
      get: 'View on the App Store',
      getNote: 'For iPhone',
    },
    boot: { lines: ['STATUS', 'APPRAISAL', 'CONTRACT', 'DAILY QUEST'], skip: 'TAP TO SKIP' },
    hero: {
      voice: [['SYSTEM online.'], ['Do you wish', 'to grow?']],
      plain: 'Declare one real goal. You get a 30-day contract built around you, and a trial for every day.',
      platform: 'For iPhone',
      shotCaption: 'Screens from the current build',
      demo: {
        alt: 'A recording of the app’s opening flow. The SYSTEM asks “Do you seek growth?”, the goal “Forge a body of steel” is declared, the AI asks about age, equipment and what matters most, then builds 30 days of trials from the answers (stretching, push-ups, squats, glute bridges, lunges, plank). The still image shows that list of trials.',
        pause: 'Pause video',
        play: 'Play video',
        caption: 'Recorded from the current build',
        steps: [
          { head: ['One question', 'starts it all.'], sub: ['The SYSTEM asks:', '“Do you seek growth?”'] },
          {
            head: ['Declare a Goal.', 'Receive your Trials.'],
            sub: ['Answer a few questions,', 'and AI builds', 'a daily plan', 'made just for you.'],
          },
          {
            head: ['Level up', 'in real life.'],
            sub: ['Clear Trials', 'to earn EXP.', 'Keep at it,', 'and your rank', 'rises on its own.'],
          },
        ],
      },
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
        { name: 'Contract', line: '30 days, which weekdays, how many minutes. Read it, then seal it. When the 30 days are up, choose how hard to push next.' },
        { name: 'Trial', line: 'Each trial comes with a count or a time. Finish it, then report it.' },
        { name: 'Rank-Up Quest', line: 'As the next rank comes into reach, a special quest appears. Test yourself, then record it.' },
        { name: 'Promotion', line: 'The day you have both the practice days and the Rank-Up Quest, your rank goes up on its own. No waiting for day 30, no application.' },
      ],
      example: 'Do 30 push-ups in a row',
      exampleLabel: 'DECLARED',
    },
    rank: {
      heading: ['Rank rises with', 'the days you practice', 'and the progress you prove.'],
      body: 'Ranks D and C come from practice days. From rank B on, you also clear a Rank-Up Quest, and rank S means reaching the final goal you declared. The day the conditions are met, you’re promoted automatically — no application needed. EXP alone never moves your rank. Once you reach rank S, a maintenance contract keeps the same trials going — and keeps the EXP coming.',
      levelText: 'How consistently you show up. Grows with every trial — and each trial is worth more as you get promoted.',
      rankText: 'Practice days plus a Rank-Up Quest. Rises on its own once you have both.',
      exampleLabel: 'Example: 30 push-ups in a row',
      rows: [
        { name: 'A new challenge begins', criterion: 'Seal the contract and start the trials' },
        { name: 'Foundation set', criterion: '2 practice days' },
        { name: 'First results', criterion: '4 practice days' },
        { name: 'Clear progress', criterion: '10 practice days + Rank-Up Quest' },
        { name: 'Advanced results', criterion: '16 practice days + Rank-Up Quest' },
        { name: 'Final goal', criterion: 'Final goal: 30 push-ups in a row' },
      ],
      rankAria: 'Rank {r}',
      nowLabel: 'NOW',
    },
    skill: {
      heading: ['Clear your trials.', 'Watch the skill tree', 'grow.'],
      body: 'Your goal branches into a tree of skills, linked by what each one builds on. Every trial you complete raises the level of the skills it trains — automatically.',
      note: 'Practice alone never marks a skill as mastered. Mastery is confirmed by a Rank-Up Quest.',
      levelAria: 'Skill level {n} of 5',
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
          text: 'Only if you choose “send”, your goal, appraisal answers and trial record go to Apple’s and an external AI’s servers. You choose when you start, and can change it in Settings later.',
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
      terms: 'Terms of Use',
      support: 'Support',
      navAria: 'Site information',
    },
    legal: {
      updated: 'Last updated',
      back: '← Back to the top page',
      unfilled: '(to be filled in before publishing)',
      operator: 'Operator',
      contact: 'Contact',
      terms: {
        label: 'TERMS OF USE',
        title: 'Terms of Use',
        description: `Terms of Use for ${APP_NAME_LONG.en}, an iPhone app: subscriptions, AI features, health and safety, and liability.`,
        intro: `These Terms of Use (the “Terms”) set out the conditions for using ${APP_NAME_LONG.en} (the “App”), an iPhone app provided by {operator} (the “Operator”). Please read them before using the App.`,
        sections: [
          {
            heading: 'About these Terms',
            blocks: [
              'By using the App, you agree to these Terms. If you do not agree, please do not use the App.',
              'How information is handled is described in the {privacy}.',
            ],
          },
          {
            heading: 'What the App is',
            blocks: [
              'The App is a self-improvement tool. You declare a goal, then record your growth through appraisal, a 30-day contract, daily trials, assessment and promotion. It works without an account.',
            ],
          },
          {
            heading: 'Health and safety',
            blocks: [
              {
                list: [
                  'The App does not give medical, legal or financial advice.',
                  'Trials, including those generated by AI, are not reviewed by doctors, trainers or other experts.',
                  'If you feel unwell, or have pain or concerns, do not do the trials, and consult a doctor or another professional.',
                  'You decide whether to do a trial and how far to take it. You are responsible for your own health and safety.',
                ],
              },
              'You can pause or end a contract at any time.',
            ],
          },
          {
            heading: 'AI features',
            blocks: [
              'The App uses AI to build trials and plans. AI features may be unavailable or may change, depending on your network, device support, usage limits and other factors.',
              'Content generated by AI may be inaccurate. Check it, and skip anything that doesn’t feel right for you.',
            ],
          },
          {
            heading: 'Your records and backups',
            blocks: [
              'Your records are stored on your device, and a copy is kept in your iCloud (when you are signed in and have not turned it off). Restoring from the copy is not guaranteed. Records can be lost if the device breaks or is lost, or if you delete the App. Export a backup from the SYSTEM MENU in the App when you need one.',
            ],
          },
          {
            heading: 'LV1 PRO (subscription)',
            blocks: [
              'If LV1 PRO is offered in the App, the following applies.',
              {
                list: [
                  'LV1 PRO is an auto-renewing subscription (monthly or yearly) sold through Apple’s in-app purchase. Payment is charged to your Apple Account.',
                  'The price is shown in the App at the time of purchase.',
                  'A free trial may be offered. If so, the first charge occurs when the trial ends.',
                  'The subscription renews automatically unless you cancel at least 24 hours before the end of the current period.',
                  'To cancel, go to Settings on your iPhone → Apple Account (your name at the top) → Subscriptions.',
                  'Refunds are handled by Apple under Apple’s rules.',
                  'If you cancel, your records and sealed contracts stay.',
                  'Purchases never change EXP, rank or promotion conditions.',
                ],
              },
            ],
          },
          {
            heading: 'Acceptable use',
            blocks: [
              'When using the App, you must not:',
              {
                list: [
                  'analyse or reverse engineer the relay server the App uses, or call it from anything other than the App;',
                  'put excessive load on the AI features, try to get around usage limits, or otherwise misuse the AI features;',
                  'use the App to break the law or to infringe the rights of others;',
                  'interfere with the operation of the App.',
                ],
              },
            ],
          },
          {
            heading: 'Intellectual property',
            blocks: [
              'Rights in the App and this website — including text, images, emblems, design and software — belong to the Operator or to their rightful owners. The goals and records you enter are yours.',
            ],
          },
          {
            heading: 'Disclaimer and limitation of liability',
            blocks: [
              'The Operator does not guarantee that the App or AI-generated content is accurate, suits your purpose, or will run without interruption or errors.',
              'The Operator is not liable for damage arising from your use of the App, except where the Operator is at fault.',
              'Where the Operator is liable, except in cases of the Operator’s intent or gross negligence, liability is limited to damage that would ordinarily arise, up to the amount you paid for the App in the 12 months before the damage occurred.',
              'Nothing in these Terms limits any liability of the Operator that cannot be limited by law.',
            ],
          },
          {
            heading: 'Changes to these Terms',
            blocks: [
              'The Operator may change these Terms. Before a change takes effect, the new Terms and the date they take effect will be posted on this page, with the last-updated date revised. If you use the App after the change takes effect, you agree to the revised Terms.',
            ],
          },
          {
            heading: 'Governing law',
            blocks: ['These Terms are governed by the laws of Japan.'],
          },
          {
            heading: 'Operator and contact',
            blocks: [{ list: ['Operator: {operator}', 'Contact: {email}'] }],
          },
        ],
      },
      privacy: {
        label: 'PRIVACY POLICY',
        title: 'Privacy Policy',
        description: `Privacy Policy for ${APP_NAME_LONG.en}, an iPhone app. Where your records are stored, what is sent, and what never is.`,
        intro: `This Privacy Policy explains how information is handled in ${APP_NAME_LONG.en} (the “App”), an iPhone app provided by {operator} (the “Operator”).`,
        sections: [
          {
            heading: 'What is not collected',
            blocks: [
              {
                list: [
                  'There is no account and no sign-up.',
                  'The Operator does not collect your name, email address, contact details or advertising identifiers.',
                  'There are no ads, no analytics SDKs, no tracking, and no other third-party SDKs.',
                ],
              },
            ],
          },
          {
            heading: 'Records stored on your device',
            blocks: [
              'Your goals, appraisal answers, contracts, trial completions, measurements, vision (the optional note on who you want to become and who you want to avoid becoming) and settings are stored on your device.',
              'So that you can continue after reinstalling the App or changing phones, a copy of your records is kept in your own iCloud. The Operator cannot read it. The copy leaves out body values such as weight, money amounts, your answers about pain and physical limits, and your vision. It includes your goal text, contracts, trial completions, other measurements, and your available time, days, equipment and age group. Numbers you typed in your goal text are kept as they are.',
              {
                list: [
                  'You can turn the copy on or off at any time under DATA in the SYSTEM MENU. Turning it off removes that device’s copy from iCloud.',
                  'Deleting all data also deletes the iCloud copies. If you use the App on another device, that device’s records will be saved to iCloud again.',
                  'Deleting the App does not delete the iCloud copy. To remove it, use one of the options above before deleting the App.',
                ],
              },
              'You can also manage your records in these ways.',
              {
                list: [
                  'You can export your records as a backup file (JSON) under DATA in the SYSTEM MENU in the App.',
                  'You can import an exported file under the same DATA section. Importing only adds records; it never overwrites or deletes your current ones.',
                  'You can delete all data under the same DATA section.',
                  'Deleting the App deletes the data on your device.',
                ],
              },
            ],
          },
          {
            heading: 'AI, and your choice to send',
            blocks: [
              'By default, trials are built by on-device AI (Apple Intelligence) or by vetted templates built into the App. On-device AI does not send data off your device.',
              'When you start using the App, it asks whether to send data off your device to build trials tailored to you. Nothing is sent unless you choose “send”.',
              {
                list: [
                  'Under AI & PRIVACY in the SYSTEM MENU in the App, you can turn Apple’s Private Cloud Compute and the external AI (OpenAI) off at any time, each on its own.',
                  'If you turn “Use AI” off, no AI is used and trials are built only from vetted options.',
                  'If the description of what is sent changes, nothing is sent off your device until you agree again.',
                  'AI is never used to judge daily completions, EXP or rank.',
                ],
              },
            ],
          },
          {
            heading: 'What is sent if you choose “send”',
            blocks: [
              'Sent to Apple’s Private Cloud Compute:',
              {
                list: [
                  'Appraisal and building trials: your goal text, appraisal answers (age range, experience, available time, equipment, place and physical constraints), and the minutes per weekday of your other contracts.',
                  'Growth observations: completions per trial, the weekdays with the most misses, measurement results, the load, obstacles and pain you report in observations, and comments from the previous observation.',
                  'Contract renewal: the same record as for observations, completions and amounts per trial over the previous 30 days, and your growth record, such as skills acquired and practices you kept up.',
                  'Not sent: amounts of money and body values such as weight that you enter (for measurements, only the percentage change from your baseline is sent, not the values), your name, and your vision.',
                ],
              },
              'Short early observations use on-device AI first. When there is no connection, or the daily limit is reached, on-device AI is used instead.',
              'Sent through the Operator’s relay server to OpenAI’s API:',
              {
                list: [
                  'Building practice menus (exercises, steps and counts): your goal text, appraisal answers (age range, experience, available time, equipment, place and physical constraints), a summary of the plan based on them, and the minutes per weekday of your other contracts.',
                  'Contract renewal: completions and amounts per trial over the previous 30 days, skills acquired according to your records, and the focus and approach for the next 30 days.',
                  'Not sent: amounts of money, body values, measurement results, observation answers, your vision, and your name or contact details.',
                ],
              },
              'If the relay server can’t be reached, or a limit is reached, Apple’s AI is used instead. Practices built by the external AI go through the same checks as those built by any other AI.',
            ],
          },
          {
            heading: 'The relay server',
            blocks: [
              'The relay server does not store the content of requests or responses, and does not write it to its logs.',
              'The relay server uses Apple’s App Attest to verify that each request comes from a genuine copy of the App. For this, the ID of a key created for each installation is attached to requests. This ID is not linked to your name or contact details, and it changes if you reinstall the App.',
              'To verify requests and prevent overuse, the relay server stores only the following records.',
              {
                list: [
                  'The key ID, and the public key used to verify that key (deleted 400 days after it was last used)',
                  'For each key ID: the date and time of each request, the feature name, the amount processed (token counts) and the result name (for up to 400 days)',
                ],
              },
              'IP addresses are not stored. They are used only temporarily, in memory, to count requests over a short period.',
            ],
          },
          {
            heading: 'How Apple and OpenAI handle data',
            blocks: [
              'How the information is handled on Apple’s and OpenAI’s side is governed by their own policies.',
              'According to OpenAI’s published documentation, content sent to its API may be retained by OpenAI for up to 30 days to monitor for abuse, and is not used to train OpenAI’s models (checked in December 2026). The Operator does not use the setting that asks OpenAI to store the content.',
              { list: ['{openai}', '{apple}'] },
            ],
          },
          {
            heading: 'Notifications',
            blocks: [
              'Notifications are local only: they are scheduled on your device. They use fixed text and never include your goal or trial content.',
            ],
          },
          {
            heading: 'Purchases',
            blocks: [
              'If LV1 PRO (a subscription) is offered, purchases are processed by Apple. The Operator does not receive your payment card information. The App checks your subscription status with Apple from your device.',
              'If you subscribe to LV1 PRO and have chosen to send data to the external AI, the App sends a proof of purchase signed by Apple (including the transaction ID, the product, its expiry, the price and currency, and the country or region of purchase, but not your name or Apple Account) to the relay server with each request, so that usage limits can be set by plan. The relay server does not store the proof itself. It stores only a matching value derived from the transaction ID, for up to 400 days.',
            ],
          },
          {
            heading: 'Minors',
            blocks: [
              'If you are a minor, please read this policy with a parent or guardian and use the App with their consent.',
              'During the appraisal the App asks for an age group (elementary school, middle school, high school and so on). It does not ask for a date of birth or a name.',
              'When the age group is under 18 (elementary, middle or high school age), or is not known, the goal and answers are not sent to OpenAI, even if sending to the external AI has been chosen. In that case practice plans are built with Apple\'s AI only.',
              'Parents and guardians who have questions about a child\'s use can reach us through the contact on the Support page.',
            ],
          },
          {
            heading: 'Changes to this policy',
            blocks: ['Any changes to this policy will be posted on this page, with the last-updated date revised.'],
          },
          {
            heading: 'Terms of Use',
            blocks: ['The conditions for using the App are set out in the {terms}.'],
          },
          {
            heading: 'Operator and contact',
            blocks: [{ list: ['Operator: {operator}', 'Contact: {email}'] }],
          },
        ],
      },
      support: {
        label: 'SUPPORT',
        title: 'Support',
        description: `Support for ${APP_NAME_LONG.en}, an iPhone app: contact, exporting, importing and deleting your records, pausing and ending contracts, notifications, AI settings and subscriptions.`,
        intro: 'If something isn’t working, start here.',
        sections: [
          {
            heading: 'Contact',
            blocks: [
              'For bugs or questions, please email: {email}',
              'It helps if you include your iPhone model, your iOS and App versions (the App version is under ABOUT in the SYSTEM MENU), and what happened.',
            ],
          },
          {
            heading: 'Storing and restoring your records',
            blocks: [
              'Your records are stored on your device, and a copy is kept in your iCloud when you are signed in. When you reinstall the App, it asks whether to continue from the previous record. The copy leaves out body values such as weight, money amounts, your answers about pain and physical limits, and your vision. The App’s operator cannot see them or restore them. Export a backup in case you change phones or something goes wrong.',
            ],
          },
          {
            heading: 'Exporting, importing and deleting your records',
            blocks: [
              {
                list: [
                  'Export: in the SYSTEM MENU in the App, under DATA, you can save your records as a backup file (JSON).',
                  'Import: in the same DATA section, “Import backup” reads a file you exported. Importing only adds records; it never overwrites or deletes your current ones. To move to a new phone, export on the old one and import on the new one.',
                  'Delete: in the same DATA section, you can delete all data. This cannot be undone.',
                  'Deleting the App deletes the data on your device.',
                ],
              },
            ],
          },
          {
            heading: 'Pausing and ending a contract',
            blocks: [
              'You can pause, resume or end a contract at any time, from CONTRACT in the SYSTEM MENU or from the contract window. No reason needed.',
              {
                list: [
                  'Paused days don’t count as misses. The contract’s end date does not move.',
                  'If you end a contract, you keep the EXP, level and rank you have earned.',
                ],
              },
            ],
          },
          {
            heading: 'Notifications',
            blocks: [
              'Under NOTIFICATIONS in the SYSTEM MENU, you can turn the daily notification on or off and choose its time. Notifications never show your goal or trial content.',
              'If notifications don’t arrive, check that they are allowed for the App in Settings → Notifications on your iPhone.',
            ],
          },
          {
            heading: 'AI, and sending data off your device',
            blocks: [
              'Under AI & PRIVACY in the SYSTEM MENU, you can change at any time whether AI is used, and whether data is sent to Apple’s Private Cloud Compute and to the external AI (OpenAI). What is sent is listed under “See what is sent” in the App and in the {privacy}.',
              'With AI turned off, you can still go from declaration to promotion with vetted trials.',
            ],
          },
          {
            heading: 'Subscription (LV1 PRO)',
            blocks: [
              'This applies when LV1 PRO is offered.',
              {
                list: [
                  'Cancel: go to Settings on your iPhone → Apple Account (your name at the top) → Subscriptions. Cancel at least 24 hours before the current period ends, and it won’t renew.',
                  'Restore: after changing phones or reinstalling, tap “Restore purchases” in the LV1 PRO window in the App.',
                  'If you cancel, your records and sealed contracts stay. Refunds are handled by Apple under Apple’s rules.',
                ],
              },
            ],
          },
        ],
      },
    },
    alt: {
      main: 'The main SYSTEM WINDOW: level 14 with the title “Seeker”, today’s trial “Knee push-ups, 18 reps” with a bonus for clearing all, and the goal “Do 30 push-ups in a row” with a rank C emblem, on day 10 of the contract. Under the goal: “6 more practice days to Rank B” and “Streak: 5 days”.',
      appraisal:
        'An appraisal question window asking you to select every tool you can use: bodyweight, dumbbells, barbell, pull-up bar, gym machines, or none of these. Windows for questions already answered are stacked behind it.',
      contract:
        'A contract window: the goal “Do 30 push-ups in a row”, rank E to D, 30 days, 4 days a week, 6 minutes a day. Its trials are knee push-ups and a weekly review. Its three rules: locked once signed, pause or quit any time, and misses never cost EXP.',
      trial: 'A trial detail window: “Stretching, 7 min”, stretch slowly without bouncing, within a pain-free range, a 7-minute timer, a “Report complete” button and an option to record it as not completed.',
      rankupquest:
        'The DAILY QUEST window. Below “Knee push-ups, 21 reps” sits a violet card with a rank B emblem: “Rank-Up Quest”, “Push-ups in a row: 21 reps or more”, “Clear it to reach Rank B” and “Measure”.',
      rankup: 'The rank-up moment: a violet rank B emblem with “Promoted to Rank B” and “Your STATUS frame evolved”.',
      roadmap:
        'The RANK window: the goal “Do 30 push-ups in a row”, a row of emblems from E to S with C lit, and “6 more practice days to Rank B”. Criteria: practice days 4 of 10, and 21 or more push-ups in a row (now 11; the check appears after 4 more practice days). The final goal is 30 push-ups in a row.',
      skilltree:
        'The SKILL TREE: skills branching from the goal “Do 30 push-ups in a row”. “Stable form” and the “Repetition base” after it are acquired; “Staying power” and the final target beyond them are still locked. A “Consistency base” also grows from the goal. Each skill shows five diamonds for its level and a rank letter.',
      widgets:
        'Home Screen widgets: small ones for status (level 27) and the next trial (7 minutes of stretching) with a Complete button, a medium one with the level and two trials, and a large one with the level, title, rank C emblem and three trials.',
    },
  },
};
