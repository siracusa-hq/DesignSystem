# Changelog

## 0.28.0

### Minor Changes

- b28c45d: EmailChangePanel: 本人がログイン用のメールアドレスを変更する画面を足す。ログインから 10 分を過ぎているときの確認、新しいアドレスと確認コードの入力、断られたときの文、変わったか分からないときの案内、完了と自動のログアウトまでを 1 つの部品が持ち、アプリは「ログインし直す」「コードを送る」「コードを確かめる」の 3 つの処理と、戻る先を渡すだけで使える。

## 0.27.0

### Minor Changes

- b862b5d: FileUpload: 業務画面向けに詰めた形にする（枠は 2 行・一覧は 1 ファイル 1 行・文と読み上げの名前は日本語が既定。見た目が変わる）。枠の中の［ファイルを選択］（FileUploadTrigger）でキーボードからも開けるようにし（これまでは枠がフォーカスを受けず、キーボードで開けなかった）、受け付けるファイルの案内を accept・maxSize・maxFiles から作る。追加できなかったファイルと理由を出す FileUploadErrors を足す。同じファイルは 1 つにまとめ、maxFiles は選んであるファイルと合わせて数え、上限までは入れて超えた分だけを too-many-files で onReject に渡す（これまでは 1 回のドロップの中でしか数えず、超えると全部を受け付けなかった）。

## 0.26.0

### Minor Changes

- f515ede: DataTable: 並べ替えを有効にしていない表では、見出しを押せないようにする（これまでは押せるのに行が並ばなかった）。並べ替えの既定の比べ方を、数は大きさ、文字は利用者の言語の辞書の順（中の数字は数の大きさ）にし、見出しはどの列も 1 回目で昇順にする（これまでは行が 10 行以下だと '10' が '9' より前に来るなど行数で並び方が変わり、数の列は降順から始まった）。並べた列は ↑／↓ の印と aria-sort で示す（DataTableColumnHeader の印も同じ）。

## 0.25.1

### Patch Changes

- f152c99: SpreadsheetGrid: 外から列が増減・並べ替えされても、選んでいた列を key で追いかける（行の ID と同じ）。選んでいたセル・行・範囲の列が消えると描画で落ちていたのと、消えた列の編集中にキー操作が効かなくなっていたのを直す。

## 0.25.0

### Minor Changes

- 729d6d8: SpreadsheetGrid に、手入力を助ける指定を足した。

  - `autoFill`: 空のセルに自動で入れる値。`on: 'click'` は空のセルを押したとき、`'edit'` は空のセルで編集を始めたとき（ダブルクリック・Enter・F2）に入れる
  - `setValue` の 3 つめの引数 `{ source }`: 書き込みのきっかけ（`'edit'`・`'auto'`・`'paste'`・`'fill'`・`'clear'`）。手で入れたときだけほかの項目を整える、といった使い分けに使う
  - `minDate`・`maxDate`（type: 'date'）: 選べる日の範囲。範囲の外はカレンダーで選べず、貼り付けても入らない
  - `initialOption`（autocomplete）: 文字を打たずに候補を開いたときに選んでおく候補。その候補まで一覧を送る
  - date 列の貼り付けで、`2026/12/5`・`2026年12月5日` も読む（暦に無い日は入れない）
  - autocomplete で今の値と同じ候補を選んだだけなら、書かない（貼り付けなどと同じ）
  - Cmd/Ctrl+矢印で、値の続く端・次の値・表の端へ移る（Excel・Google スプレッドシートと同じ。Shift も押すと範囲を広げる）

## 0.24.0

### Minor Changes

- bcb8216: `DrawerContent` の `size="wide"` を広げた（#236）。画面の 60%、800px より狭くせず 1200px より広くしない（`clamp(800px, 60vw, 1200px)`）。

  - これまでは画面の半分・640〜1100px で、ノートパソコン（ブラウザの幅 1280px 以下）では `lg`（640px）と同じ幅にしかならなかった
  - 画面が 800px より狭いときは、これまでどおり画面いっぱい

  | 画面の幅 | これまで | これから |
  | -------- | -------- | -------- |
  | 1280px   | 640px    | 800px    |
  | 1470px   | 735px    | 882px    |
  | 1920px   | 960px    | 1152px   |
  | 2000px〜 | 1100px   | 1200px   |

## 0.23.0

### Minor Changes

- 616b42e: `DrawerContent` に `size="wide"` を足した（#233）。

  - 画面の半分の幅。640px より狭くせず、1100px より広くしない（`clamp(640px, 50vw, 1100px)`）。画面が 640px より狭いときは画面いっぱい
  - 明細の表など、640px では窮屈な中身向け。`className` で幅を上書きしている場合は `size="wide"` に切り替えられる
  - 固定表示（`pinned`）の引き出しにも `max-w-full` を付け、狭い画面ではみ出さないようにした

## 0.22.0

### Minor Changes

- 64b479f: 業務ツールのブランド（`out-reacher`・`ad-operator`・`content-maker`）を登録した（spec §12 Q16）。

  - `<html data-brand="out-reacher">` などで、primary の段・選択中の面・グラフの色・装飾が切り替わる。各ツールの `index.css` での書き写しは要らなくなる
  - ロゴがまだないので全段を生成する。500 は書き写していた色とほぼ同じ（Out Reacher `#673ab7` → `#6445a6`、AdOperator `#0b78cf` → `#1675c6`、Content Maker `#b94047` → `#b64349`）。彩度を操作段の契約帯に収めたため、わずかに落ち着く
  - グラフの色: 決まった順のまま飛ばした並びが検査に通らないときだけ、順を保って飛ばす色を増やす規則を足した。既存ブランドの並びは変わらない
  - ui-web: `PAGE_BRANDS` に 3 つを足した

### Patch Changes

- Updated dependencies [64b479f]
  - @siracusahq/tokens@0.7.0

## 0.21.0

### Minor Changes

- d86e26b: グラフの色（chart-1〜5）をブランドに合わせて決め、見分けやすさの検査に通るようにした（spec §12 Q15）。

  - 1 色目はブランドの色相。2 色目以降は決まった順の候補（スレートの青・琥珀・ローズ・スミレ・ティール・橙・マゼンタ）から、ブランドの色相に近い色を飛ばして使う。`data-brand` で切り替わる
  - どのブランドも、明るい画面・暗い画面の両方で、隣り合う色が色覚の多様性でも見分けられ（ΔE≥8）、地とのコントラストが 3:1 以上
  - 既定（コーポレート）の色も変わる: 明るい画面 `#038e7d・#026abe・#a87502・#be425f・#733699`、暗い画面 `#039583・#3c95f0・#a87502・#e1627c・#9d60c6`。以前の色は検査に通っていなかった（スレートの青とティールが見分けにくい・琥珀が白地で薄すぎる・暗い画面で明るすぎる）
  - `chartColors.semantic` を状態の色（成功・エラー・注意の 600）にした。系列の色はブランドで並びが変わるため
  - 系列の色は `semantic.css` から `generated-brand.css` に移った。`semantic.css` を個別に読む消費側は `generated-brand.css` も読む
  - tokens: `chartPaletteFor`・`checkCategorical`・`CHART_POOL` などを追加

### Patch Changes

- Updated dependencies [d86e26b]
  - @siracusahq/tokens@0.6.0

## 0.20.0

### Minor Changes

- 48babc8: ブランドの段を「数字が大きいほど暗い」に統一し、全ブランドを生成＋アンカー（ロゴに使っている色だけを固定）にした。

  - Polastack・Proofline・ピアデスク・タックスピアの 600〜950 を、500 より暗い順に並べ直した（ホバー・押下が暗くなる）。ホバーはどのブランドも 600、押下は 700
  - コーポレートを生成に移した。操作色 #008575 は変わらない。装飾段 300 は #13c3a0 → #15c2ab、primary-50〜200・400・600〜950 もわずかに変わる
  - タックスピアの 50・800、ピアデスクの 50・600・900 もロゴの色ではないので生成に変わる
  - 値を手で書く登録（explicit）・`slotOverrides`・`EXPLICIT_L_TOLERANCE` を廃止。`anchors`・`stepLightness` を追加

- d732629: 業務 UI もブランドを持つようにした。`<html data-brand="proofline">` などで、primary の段・選択中の面・グラフの 1 色目・ログインの画面の装飾がそのブランドに切り替わる（属性なしはコーポレートで、今までと同じ）。

  - 生成物 `styles/generated-brand.css` を足し、`globals.css` が読み込む（`tokens.css`・`semantic.css` を個別に読む場合は、そのあとに読む）
  - `AuthLayout`・`AuthVisualContent` は装飾用 brand スケールの JS 定数をやめ、CSS 変数（`--color-bg-brand-deep`・`--color-decor-brand`・`--color-decor-brand-strong`・`--color-text-brand-on-dark`）を使う
  - Storybook にブランドの切り替え（ツールバーの Brand）を足した

### Patch Changes

- Updated dependencies [48babc8]
  - @siracusahq/tokens@0.5.0

## 0.19.1

### Patch Changes

- Updated dependencies [8562466]
  - @siracusahq/tokens@0.4.0

## 0.19.0

### Minor Changes

- edfb26a: `DialogContent` / `AlertDialogContent` が子要素の間隔（`flex flex-col gap-6`）を持つようになった。見出し・本文・フッターを並べるだけで間隔が揃う。**本文の上下に付けていた余白（`pt-*` / `mt-*` / `py-*` など）や、`flex flex-col gap-*` の上書きは外すこと**（外さないと間隔が二重になる）。`AlertDialogFooter` が持っていた `mt-6` は削除した（見出し＋フッターだけの構成なら見た目は変わらない。フッターに `mt-*` を付けて調整していた場合は外す）。あわせて、見出しとフッターを固定して本文だけをスクロールさせる `DialogBody` / `AlertDialogBody` を追加し、デスクトップでは高さを画面内（`100dvh - 2rem`）に収めるようにした。

## 0.18.0

### Minor Changes

- 30e5c02: FilterChipSelect に `allLabel`（すべての候補が選択されているときの表示）と `formatCount`（3 つ以上選択されているときの件数の表示）を足す。既定の表示（`n selected`）は変わらない

## 0.17.0

### Minor Changes

- 78faa52: `InfoTip` を追加。i アイコンにホバー / フォーカスすると説明を表示し、タッチ端末ではタップで開閉する。説明文向けに、既定は Popover と同じ明るい面（白背景・枠線・影）で表示する。`appearance="inverse"` で Tooltip と同じ黒背景にもできる。

## 0.16.1

### Patch Changes

- edde0c4: DescriptionList の `direction="horizontal"`（既定値）で、項目名と値が横に並ばなかった不具合を直した（`dl` に `group/dl` を付けた）。縦に積む表示にしたい場合は `direction="vertical"` を指定する。

## 0.16.0

### Minor Changes

- f764e56: SpreadsheetGrid に Cmd/Ctrl+D（下へコピー）と Cmd/Ctrl+R（右へコピー）を追加。Excel と同じく範囲の先頭行・列を残りへ写し、1行・1列の範囲なら上・左のセルを写す。入力できないセル・型の合わない値は変えない。
- 92cb048: SpreadsheetGrid にフィルハンドルを追加。選択範囲の右下のつまみを引っぱると、縦か横（遠いほう）へ範囲を広げて値を繰り返しコピーする（Excel と同じ。連番にはしない）。上・左へも引っぱれ、Undo 1回で戻る。コピーの規則は Cmd/Ctrl+D・R と同じ。

## 0.15.0

### Minor Changes

- 64f92e8: SpreadsheetGrid に2段セル（fields）を追加。列定義に fields: [上段, 下段] を指定すると、その列は1レコードが上下2段で描画される（会計システムの仕訳入力の借方/貸方など）。fields を持たない列は rowSpan=2 で1段のまま。矢印キー・Enter は上段→下段→次レコードの順に移動し、コピー&ペーストは1レコード=2行の TSV で Excel と相互運用できる。バリデーション・未保存マーカーは段ごと、行操作・D&D・Undo はレコード単位。階層（getRowDepth）とは同時に使えない。あわせて、値が空の select セルで選択肢を選んでも確定されないことがある不具合を修正。

## 0.14.0

### Minor Changes

- d25950c: SpreadsheetGrid: アプリと分け合う口を追加。選択の通知（onSelectionChange）、ref.select／ref.focus、グリッドより先に呼ぶキー操作（onKeyDown）、右クリックの項目（contextMenu・rowActions。合計行の右クリックも届く）、アプリ側で持つ元に戻す（history={false}）、貼り付けの差し替え（onPaste）、複製の作り方（duplicateRow）。Excel と同じ操作として、編集中の Ctrl/Cmd+Enter で範囲にまとめて入力、1 つの値を範囲に貼ると範囲すべてに入る、Ctrl/Cmd+X、列見出しで列を選ぶ、打ち始めの ↑↓ で確定して移動、Shift+Enter／Shift+Tab、範囲の外の右クリックでそのセルを選ぶ、を追加。外から rows が変わったときは、選んでいた行を行 ID で追いかける。表の外で貼り付け・コピーを扱うアプリ向けに、SpreadsheetGrid と同じ読み方の parseClipboardTable・formatClipboardTable・parseNumberText を公開。
- 8cea693: SpreadsheetGrid に候補つきの入力列（type: 'autocomplete'）を追加。決まった候補（options）は打った文字で絞り込み（全角/半角・ひらがな/カタカナ・大文字/小文字の違いを吸収）、関数で出す候補（getOptions）は 2 文字以上の前方一致か完全一致のときだけ先頭を選ぶ。renderOption・optionsHeader・optionsWidth で表示を変え、onSelectOption で行のほかの項目も書き換え、focusAfterSelect で選んだあとに移る列を決める。候補にない文字も確定でき（allowFreeText）、freeTextOption で「打った文字をそのまま入れる」行を出せる。日本語入力の変換中は候補を選ばない。候補つき入力列と Excel の貼り付けの読み取りで大きくなったため、サイズ枠（SpreadsheetGrid のみ）を 60 kB に上げた。
- 0cf7226: SpreadsheetGrid: セル単位の入力可否（isCellEditable / onEditBlocked）、表示の差し替え（column.render）、書き込み口（column.setValue）、行の class（rowClassName）、行番号（renderRowHeader / rowHeaderWidth）、左の列の固定（stickyColumns）、合計行（column.footer）、column.align / column.className、行 ID（getRowId）を追加。行の型はセル以外の項目（入れ子のオブジェクトなど）も持てるようにした。行は部品に分けて memo 化し、変わった行だけを描き直す。
- 906edaf: SpreadsheetGrid に階層を追加。getRowDepth を渡すと階層つきの表（treegrid）になり、データは平らな配列のまま行の深さで親子を決める。treeColumnKey の列に字下げと ▼／▶ を出して畳む・開く（collapsedRowIds / onCollapsedRowIdsChange で外からも持てる）。矢印キーの移動・範囲・コピーは畳んだ配下を飛ばし、選んでいた行が隠れたら見えている親へ移る。行のドラッグと右クリックの上下移動は配下ごと動き、同じ親の兄弟の間にしか落とせない。既定の削除・複製は配下ごと、挿入は同じ深さ（createRow に depth が渡る）。行には aria-level・aria-expanded を付ける。

### Patch Changes

- 4f14957: SpreadsheetGrid: 選んだセルに打ち始めたときに 1 文字目が消える不具合と、日本語入力（IME）で打ち始められない不具合を修正。数値列で全角数字・全角/数学記号のマイナス・桁区切り・「円」「¥」を読み、16 進数・指数表記・Infinity は読まないように修正。読めない値を貼り付けたときはセルを空にせず元の値を残すように修正。select 列の貼り付けで全角/半角・ひらがな/カタカナ・大文字/小文字の違いを吸収するように修正。Excel・スプレッドシートからの貼り付けで、CR だけの改行と、セル内の改行やタブ（"…" で囲まれたセル）を正しく読むように修正し、数値列で ▲1,200・△1,200・(1,200) を負数として読むように修正。コピーでは改行やタブを含むセルを "…" で囲み、Excel に貼っても 1 つのセルになるように修正。

## 0.13.0

### Minor Changes

- 7384626: スプレッドシート風の一括入力グリッド SpreadsheetGrid を追加。見積明細のような複数行×複数列の編集を想定し、矢印/Tab/Enter のセル移動、F2・文字入力・ダブルクリックでの編集、Shift+矢印/ドラッグでの範囲選択、Excel/Google Sheets との TSV コピー&ペースト、右クリックでの行操作（挿入/複製/移動/削除）に対応。バリデーションエラーはセル入力中にリアルタイム表示される。列型は text / number / select / date / checkbox / readonly（計算列）をサポート。getSpreadsheetErrors で全セルのエラーを集計できる。

## 0.12.0

### Minor Changes

- bd1c11f: 設定画面などの2階層目ナビゲーション SecondaryNav を追加。1階層目のサイドバーで選んだ項目に紐づく縦並びナビ（SecondaryNav / SecondaryNavHeader / SecondaryNavSection / SecondaryNavItem）で、md 未満では上部の横スクロールバーに自動で切り替わる。

## 0.11.0

### Minor Changes

- ac7beb8: 会社名の入力補完 `CompanyLookupField` と、その基盤になる非同期の入力補完 `Autocomplete` を追加。`Autocomplete` は Combobox と違い自由入力を保ったまま候補を出す（間引き・最低文字数・直前照会の abort・同一文字列の再利用・WAI-ARIA combobox のキーボード操作）。`CompanyLookupField` は候補に社名・法人番号・所在地だけを出し、選ぶと `onCompanySelect` で候補をそのまま呼び出し側へ渡す（フォーム側が法人番号欄・住所欄に入れる。候補の供給は `searchCompanies` で外から注入。Polastack では `@polastack/sdk` の `client.registry.searchCorporations` + `toCompanyCandidate`）。

## 0.10.0

### Minor Changes

- 28dbc05: FilterBar の選択UIを刷新。

  - `FilterChipSelect` を新規追加: チップをクリックすると値の候補（例: Role → Owner/Admin/User/Guest）をマルチセレクトできる Linear 型のフィルターチップ
  - `FilterSelector` を Radix DropdownMenu ベースに再構築: チェックボックスがネイティブ表示（黒）からブランドカラー（primary）になり、矢印キー・Esc などのキーボード操作に対応
  - `FilterSelector` / `FilterChipSelect` をパッケージルートから export

- b6bb09a: 検索付きマルチセレクト `MultiSelect` を追加。Combobox と同じ cmdk ベースで、開くと検索入力欄で絞り込みながら複数選択できる。選択済みはトリガー内にタグ表示（`maxDisplay` 超過分は「+N」に集約）、リスト項目はブランドカラーのチェックボックス表示で、選択してもメニューは閉じない。

### Patch Changes

- 114e515: FilterBar コンテナの枠線色を修正。誤ってテキスト用トークン `--color-on-surface`（ライトでほぼ黒・ダークでほぼ白）が使われていたのを、他のコンテナ系コンポーネントと同じ `--color-border` に統一。

## 0.9.0

### Minor Changes

- 6832ee1: NumberInput に `thousandSeparator` prop を追加。有効にすると blur 時に整数部へ3桁区切りのカンマを表示し、フォーカス中はカンマなしの生の数字で編集できる。カンマを含む文字列の貼り付け・入力も正しくパースされる。

## 0.8.0

### Minor Changes

- 0c61f9c: 認証画面パターンを拡充。中央1カラムの AuthLayoutCentered（plain = Linear型 / card = SmartHR型）を追加。AuthLayoutVisual 内の製品訴求を組み立てる AuthVisual* コンポーネント群を追加。基本セット（Content / Title / Accent / Description / Features / Feature）に加え、装飾背景の AuthVisualBackdrop（brand グロー + 罫グリッド）と、trust wall 用の AuthVisualQuote / AuthVisualLogos / AuthVisualStat を提供。Login Screen ストーリーのローカル実装を置き換え、SocialProof バリアントを追加。

## 0.7.0

### Minor Changes

- 47130e2: AuthLayout を追加: 認証画面用の縦2分割レイアウト（左=フォーム / 右=製品ビジュアル、lg 未満は1カラム）。Visual パネルは brand-950 の暗色単色背景で、Examples/Login Screen ストーリー（通常・エラー・SSO・左右反転・1カラム）を同梱。

## 0.6.1

### Patch Changes

- Updated dependencies [7426843]
- Updated dependencies [592ede3]
- Updated dependencies [635b68f]
- Updated dependencies [56ac3f1]
  - @siracusahq/tokens@0.3.0

## 0.6.0

### Minor Changes

- dd97e7c: npm スコープを `@polastack/*` から `@siracusahq/*` へ変更した。

  | 旧                             | 新                              |
  | ------------------------------ | ------------------------------- |
  | `@polastack/tokens`            | `@siracusahq/tokens`            |
  | `@polastack/design-system`     | `@siracusahq/design-system`     |
  | `@polastack/gtm-design-system` | `@siracusahq/gtm-design-system` |

  このデザインシステムはコーポレート / Polastack / ピアデスクシリーズの
  3ブランドを支える会社インフラであり、単一プロダクト名のスコープは実態と
  合わなくなったため（Polastack は製品ブランドとして存続する）。

  **利用側の移行**: `package.json` の依存名と import 文の `@polastack/` を
  `@siracusahq/` に置換するだけ。エクスポート名・API・値は一切変わらない。
  旧パッケージは deprecated 化し、今後の更新は新スコープでのみ行う。

### Patch Changes

- 7e20989: README 記載の Storybook URL を新サイト名 `siracusa-design-system.netlify.app` に更新した
  （Netlify サイト改名に伴う変更。旧 URL `polastack-design-system.netlify.app` は改名時点で無効になる）。
- Updated dependencies [dd97e7c]
  - @siracusahq/tokens@0.2.0

## 0.5.0

### Minor Changes

- 6bd6f27: tree-shaking を修正し、使わない依存を配布物から外した。

  ## 効果（利用者が実際に配信するサイズ）

  | import                                       |   変更前 |      変更後 |
  | -------------------------------------------- | -------: | ----------: |
  | `Button` のみ                                | 137.0 kB |  **8.2 kB** |
  | `Button/Input/Card/Dialog/Select/Toast/Tabs` | 137.0 kB | **40.2 kB** |
  | `DataTable` のみ                             | 137.0 kB | **48.6 kB** |
  | `MarketingButton` のみ（Web/LP）             |  20.8 kB |  **8.2 kB** |

  ## 何が起きていたか

  tsup が全コンポーネントを1つの `dist/index.js` に固めていたため、
  トップレベルの `cva()` / `forwardRef()` 呼び出しをバンドラが副作用ありと判断し、
  未使用コードを落とせなかった。結果として **`Button` を1つ使うだけで
  全70コンポーネント分（137kB）が配信されていた。**

  コンポーネント単位のエントリ + `splitting: true` に変更し、
  `dist/index.js` を薄い再エクスポート（298kB → 7.6kB）にした。
  公開 API・エクスポート名・型定義は一切変えていない。

  ## 依存関係の整理（破壊的変更を含む）

  ライブラリのコードから一度も import されていない依存が
  `dependencies` に入っており、利用者全員がインストールしていた。

  - `@polastack/design-system`: **`recharts` を削除**（8.4MB）。
    `ChartContainer` は枠を描くだけ、`chartColors` は CSS 変数名を返すだけで、
    どちらも recharts に依存していない。チャート本体は利用者が自分で組む設計のため、
    optional な `peerDependencies` に移した
  - `@polastack/gtm-design-system`: **`spectacle` を optional peerDependency に変更**（5.8MB）。
    `/slides` サブパスでしか使わない。README は以前から
    「スライドコンポーネントを使用する場合 `pnpm add spectacle`」と案内しており、
    package.json の分類だけが設計意図とズレていた

  **`@polastack/gtm-design-system/slides` を使っている場合は、
  `pnpm add spectacle` を明示的に実行する必要がある。**

  ## サイズ計測の改善

  `pnpm size` が「全エクスポートを一度に import した場合」しか測っておらず、
  上記の tree-shaking 破綻を検知できていなかった。
  利用者の使い方ごとの計測枠を追加し、特に「単一コンポーネントのみ」の枠を
  tree-shaking の番人として置いた。

## 0.4.0

### Minor Changes

- fb77d6b: デザイントークンの正本を `@polastack/tokens` に一本化した。

  両パッケージの `src/tokens/*.ts` は値を複製せず、`@polastack/tokens` を再エクスポートし、
  パッケージ固有の拡張（業務UIの `fontSize` / `shadows.drawer` / `zIndex`、
  Web/LPの `fontSize` / `sectionSpacing` / `gradients` / グロー / `breakpoints`）だけを重ねる。

  ## @polastack/gtm-design-system（Web/LP）: 色が変わります

  プライマリカラーが `#13c3a0` → `#008575` に変わり、**WCAG AA 適合**になった。
  `#13c3a0` は白文字との対比が 2.25:1 しかなく、`MarketingButton` の
  `bg-primary-500 !text-white` は AA（4.5:1）を満たしていなかった。新しい 500 は 4.55:1。

  彩度の高い旧トーンは装飾用の **`brand` スケール**として残している。
  グラデーション・グロー・ダーク背景アクセントは `brand-*` を使うこと。
  `text-brand-*` と `bg-brand-500` 以上は AA を満たさないため使用禁止（テストが検出する）。

  - `MarketingButton variant="gradient"` は `from-primary-600 to-primary-500` に変更。
    旧実装の `to-primary-400` は白文字 3.0:1 で AA 未達だった
  - `Divider variant="brand"`、BentoGrid の featured 背景、`.gradient-border` は `brand-*` へ
  - semantic カラー（success / warning / error / info）を業務UIと同値に修正し、全シェードを CSS に展開
  - `globals.css` が `theme.css` を丸ごと複製していたのをやめ、`@import` に一本化

  ## @polastack/design-system（業務システムUI）

  色の見た目は変わらない。以下が修正・追加。

  - `zIndex` 定数が実際に出力される CSS（`--z-index-*`、3層体系）とズレていたのを修正。
    旧: `dropdown: 50, sticky: 100, ...` → 新: `sticky: 10, drawer: 1100, modal: 1200, ...`
  - `--color-neutral-850` / `--radius-3xl` / `--duration-slower` を CSS に追加（基盤スケールと揃えた）
  - `fontWeight` に `extrabold`、`radii` に `3xl` が追加

  ## 両パッケージ共通

  TS定数とCSS変数のズレを検出するテストを追加した（`src/tokens/tokens.test.ts`）。
  jsdom 上の axe-core は色計算ができずコントラスト違反を検出できないため、
  `@polastack/tokens` 側で WCAG のコントラスト比を実際に計算して固定している。

## 0.3.8 (2026-07-21)

### Features

- **SidebarNavItem: `asChild` 対応を追加** — `asChild` を渡すと Slot として単一子（例: Next.js の `Link`）へ className/props をマージし、icon・label・badge をその子（アンカー等）の内側に描画する。`asChild` 省略時は従来どおり `<button>` を描画し完全後方互換。消費側がナビ項目をリンク要素として描画でき、SPA のソフトナビ／prefetch を効かせられる。
  - Slot の単一子制約は `Slottable` で解決（label 位置をホイスト）。asChild では label が `flex-1` span に包まれないため、badge を `ml-auto` で右寄せしてレイアウトを非 asChild と揃える。
  - `forwardRef` の型は従来どおり `HTMLButtonElement`（非 asChild 要素に整合）。asChild では実体要素に ref が転送される。

## 0.3.7 (2026-05-24)

### CI (Trusted Publishing 完全動作 — environment claim mismatch 解消)

0.3.6 では Trusted Publishing の OIDC 取得まで成功していたが、npm 側
Trusted Publisher 設定の **Environment name に `npm-publish` が入っていた**
ため、workflow 側の OIDC claims (environment = 空) と mismatch を起こし、
publish API が permission denied (404) を返していた。

npm 側 Trusted Publisher 設定の Environment name を **空に変更**することで
解決。本リリースは 0.3.6 と完全同一コード、動作確認のための patch release。

## 0.3.6 (2026-05-24)

### CI (Trusted Publishing 完全動作 — registry-url 保持 + placeholder 削除)

0.3.5 で `registry-url` を外したら ENEEDAUTH になり、OIDC trigger 条件が
失われたことが判明。`registry-url` は復活させて registry エントリは保持しつつ、
**placeholder `_authToken=XXXXX-XXXXX-XXXXX-XXXXX` の行のみを sed で削除**
する step を追加する (#97)。これで:

- registry エントリは残る → OIDC trigger 条件を満たす
- placeholder token は削除 → npm publish が OIDC を取りに行く

本リリースは 0.3.5 と完全同一コード。Trusted Publishing 完全動作確認の
ための patch release。

### 経緯

| version                 | workflow 設定                                | publish step ログ             | 結果                           |
| ----------------------- | -------------------------------------------- | ----------------------------- | ------------------------------ |
| v0.3.0 ~ v0.3.3         | `NPM_TOKEN` 使用                             | token 期限切れ                | 404                            |
| v0.3.4                  | Trusted Publishing 移行、`registry-url` あり | Signed provenance + 404       | OIDC 取れたが placeholder 優先 |
| v0.3.5                  | `registry-url` 削除                          | provenance 行ナシ + ENEEDAUTH | OIDC trigger されず            |
| **v0.3.6 (本リリース)** | `registry-url` 復活 + placeholder 削除       | (確認中)                      | publish 成功想定               |

## 0.3.5 (2026-05-24)

### CI (Trusted Publishing 完成 — setup-node placeholder 問題の解消)

0.3.4 で導入した Trusted Publishing は **provenance statement の発行までは
成功** していたが、`setup-node` の `registry-url` 設定が `~/.npmrc` に書く
`_authToken=XXXXX-XXXXX-XXXXX-XXXXX` placeholder が OIDC fallback を
阻害し、publish は 404 で失敗していた。

#96 で `setup-node` から `registry-url` を削除することで `.npmrc` に auth
設定が書かれなくなり、npm CLI が OIDC ベースの Trusted Publishing を正しく
使用するようになる。npmjs.org はデフォルト registry のため、`registry-url`
は元々不要だった。

本リリースは 0.3.4 と完全同一コード。Trusted Publishing 完全動作確認のため
新 tag を切る。

## 0.3.4 (2026-05-24)

### CI (npm publish 復旧 — Trusted Publishing 移行)

0.3.0 〜 0.3.3 の Release workflow が npm publish step で `404 Not Found`
を出し続けていた問題を解消。`NODE_AUTH_TOKEN` (=`secrets.NPM_TOKEN`) の
期限切れが原因だったため、token を使わない **npm Trusted Publishing
(OIDC ベース、2024-07 GA)** に切り替える。

- `permissions.id-token: write` を追加 (OIDC token request)
- npm CLI を最新化する step を追加 (Trusted Publishing は npm >= 11.5.1)
- publish step から `NODE_AUTH_TOKEN` env を削除
- `--provenance --access public` flag を追加 (SLSA 由来証明を npm 上に公開)

本リリースが npm に publish できれば Trusted Publishing が動作することの
動作確認も兼ねる。コードは 0.3.3 と完全同一 (workflow 改善のみ)。

### Next steps

1. npm 側 Publishing access を **strict (disallow tokens)** に切り替え
2. GitHub repo secrets で `NPM_TOKEN` を削除

## 0.3.3 (2026-05-24)

### Fixes (0.3.2 follow-up — docs と chart-1-subtle dark の最終同期)

0.3.2 で primary palette を `#008575` 中心に再設計した際、**docs 配下のサンプル**
と **dark mode の chart-1-subtle** が旧 hex のまま取り残されていたため修正。

#### Docs sample 値の更新

- `docs/BRAND_IDENTITY.md` — primary-50..950 全 shade を新 palette と同値に書き換え
  (旧 0.2.x 時代のさらに古い hex がそのまま残っていた)
- `docs/PWA_GUIDELINES.md` — PWA manifest sample と `<meta name="theme-color">`
  サンプルの `#13C3A0` を `#008575` に
- `docs/starter-templates.md` — VitePWA manifest sample の `theme_color` を更新
- `docs/plan.md` — 戦略ドキュメントの brand 色記載を更新

これらは consumer がそのままコピペするサンプル値なので、palette と乖離していると
新規導入時に古い brand が広まる原因になる。

#### Token 整合

- `src/styles/semantic.css` — dark mode の `--color-chart-1-subtle` を
  `#003830` → `#003831` に。新 `primary-900` (`#003831`) と完全一致させ、
  palette の完全整合を達成。視覚差は 0 (R 値 1bit 違い) だが整合性のため。

### Notes

- ソースコード本体には旧 hex 残骸なし (前 release で完全置換済み)
- 本 release で **docs / token / consumer-facing sample すべてが新 palette に統一**

## 0.3.2 (2026-05-24)

### Breaking changes (primary palette brightening)

0.3.1 で確定した Material teal-700 (`#00796B`) ベースの palette は AA 余裕 (5.32:1)
を持つが、ブランド表現として暗すぎた。WCAG AA 4.5:1 を満たす範囲内で限界まで
明るくした `#008575` (4.55:1) を新 `primary-500` に据え、palette を再設計する。

### Palette

50-400 は前 release の Material teal light shade を踏襲、600-950 は H=173 S=100%
で L を 4% ずつ smooth に下げた hue-consistent な dark shade。

| shade   | 旧 (0.3.1)    | 新 (0.3.2)    | contrast vs white |
| ------- | ------------- | ------------- | ----------------- |
| 50      | `#e0f2f1`     | `#e0f2f1`     | 1.16              |
| 100     | `#b2dfdb`     | `#b2dfdb`     | 1.45              |
| 200     | `#80cbc4`     | `#80cbc4`     | 1.87              |
| 300     | `#4db6ac`     | `#4db6ac`     | 2.44              |
| 400     | `#26a69a`     | `#26a69a`     | 3.00              |
| **500** | **`#00796b`** | **`#008575`** | **4.55 ✅ AA**    |
| 600     | `#006d60`     | `#007567`     | 5.61 ✅           |
| 700     | `#005850`     | `#006055`     | 7.49 ✅           |
| 800     | `#004d44`     | `#004c43`     | 9.93 ✅           |
| 900     | `#003830`     | `#003831`     | 13.04 ✅          |
| 950     | `#002822`     | `#00231f`     | 16.66 ✅          |

### 連動変更

- `src/tokens/colors.ts` — TypeScript export を新 palette と同期
- `src/tokens/chart-theme.ts` — `hex.categorical[0]` を `#00796B` → `#008575`
- `src/styles/semantic.css` — `--color-chart-1` (light) を `#008575` に。
  dark mode の chart-1 / surface-accent は brand hue (H≈173) が不変なので変更不要
- `src/components/chart/chart.test.tsx` — fixture と rgb assertion を新 hex 対応に
- `CLAUDE.md` — メインカラー記載を更新

### Breaking impact

- `primary-500` ~ `primary-950` の hex 値が変更。 hex 直書きで参照している
  consumer は手動 audit が必要 (CSS var / Tailwind class 経由なら自動追従)
- `primary-50` ~ `primary-400` は 0.3.1 と同値で変更なし

## 0.3.1 (2026-05-24)

### Fixes (0.3.0 follow-up — token export & chart-1 brand anchor の同期漏れ修正)

0.3.0 で `primary` パレットを Material teal-700 系に刷新したが、以下が
**旧 hex (`#13C3A0` 系) のまま取り残されていた** ため、それらを新 brand に同期。

- **`src/tokens/colors.ts`** — TypeScript export の `colors.primary.{50..950}` を
  新 palette と同値に揃える。これが古いままだと、Storybook の Tokens > Colors
  Tokens 表示が旧 hex を出し続け、また `import { colors } from
'@polastack/design-system/tokens'` を使う consumer に旧値が返っていた。
- **`src/tokens/chart-theme.ts`** — `hex.categorical[0]` の brand anchor fallback
  を `#13C3A0` → `#00796B` に。
- **`src/styles/semantic.css`** — chart-1 brand anchor を新 palette と整合:
  - light: `--color-chart-1: #13C3A0` → `#00796B` (primary-500)
  - light: `--color-chart-1-subtle: #E8FAF6` → `#E0F2F1` (primary-50)
  - dark : `--color-chart-1: #2EE0BC` → `#4DB6AC` (primary-300)
  - dark : `--color-chart-1-subtle: #0C2B26` → `#003830` (primary-900)
- **`src/components/chart/chart.test.tsx`** — test fixture の hardcoded
  `#13C3A0` を `#00796B` に。

### Notes

- 0.3.0 で行うべきだった同期作業の追加分。consumer 側で 0.3.0 を pin している
  場合は 0.3.1 に上げることで Storybook 表示・JS 定数・chart brand anchor が
  全て一貫した状態になる。

## 0.3.0 (2026-05-24)

### Breaking changes (Brand color redesign)

**`primary` パレット全面刷新**。旧 `#13C3A0` (Vivid Teal, H≈168 S≈82% L≈42%) は
white text と組み合わせると contrast 2.24:1 で WCAG AA 不適合だったため、0.2.3
では「brand 色は不変、操作 UI のみ `primary-700` (#137663) に逃がす」二段運用で
回避していた。しかし結果として Button / Stepper / DatePicker など主要操作 UI が
暗めの teal-700 になり、ブランド表現としての洗練さを損なっていた。

本リリースでは **Material Design teal-700 (`#00796B`) を新 `primary-500` に据えた
AA-first パレット**に再設計。500 単独で白文字 5.32:1 を満たすため、操作 UI に
`primary-500` を直接適用しつつ AA 準拠を維持できる。

| shade   | 旧 (#13C3A0 系) | 新 (#00796B 系, Material teal) | contrast vs white |
| ------- | --------------- | ------------------------------ | ----------------- |
| 50      | `#f2fdfb`       | `#e0f2f1`                      | 1.16              |
| 100     | `#dbfaf4`       | `#b2dfdb`                      | 1.45              |
| 200     | `#b4f3e6`       | `#80cbc4`                      | 1.87              |
| 300     | `#7ee7d2`       | `#4db6ac`                      | 2.44              |
| 400     | `#2ee0bc`       | `#26a69a`                      | 3.00              |
| **500** | **`#13c3a0`**   | **`#00796b`**                  | **5.32 ✅ AA**    |
| 600     | `#109e81`       | `#006d60`                      | 6.26 ✅           |
| 700     | `#137663`       | `#005850`                      | 8.36 ✅           |
| 800     | `#165a4c`       | `#004d44`                      | 9.79 ✅           |
| 900     | `#164b40`       | `#003830`                      | 13.06 ✅          |
| 950     | `#072c25`       | `#002822`                      | 15.83 ✅          |

#### 連動変更

- **0.2.3 で `primary-700` に逃がしていた箇所を `primary-500` に戻す** (Button default /
  Stepper active|completed|loading / DatePicker selected / DateRangePicker
  range endpoints / TimelineGrid today / CalendarView today)。新 500 が AA pass
  するため二段運用は不要に。
- `--color-surface-accent` (light: `#E4F5F1` → `#E6F3F2`, dark: `#0F2926` →
  `#0E2926`) を新 brand hue (H≈174) に整合。視覚差は微少だが palette と一貫性を確保。
- `CLAUDE.md` のメインカラー記載を更新。

#### Breaking impact

- `primary-{50..950}` を hex 直書きで参照している consumer は手動 audit が必要
  (CSS `var(--color-primary-*)` または Tailwind class `bg-primary-*` 経由なら自動追従)。
- ブランドカラーの hue が H≈168 (green-teal) → H≈174 (neutral teal) に約 6° シフト。
  ロゴ/外部素材との並列展示が必要な場合は再確認推奨。

## 0.2.3 (2026-05-12)

### Fixes (WCAG 2.1 AA Color Contrast Compliance)

**Brand color `primary-500` (#13c3a0) と white text の組み合わせは contrast 2.24:1 で
WCAG AA (4.5:1 必須) 不適合**。Polastack のブランドカラー `#13c3a0` 自体は変えず、
**操作 UI で白文字を載せる箇所のみ `primary-700` (#137663) に揃える** ことで AA pass
(5.34:1) する設計に変更。primary-500 は Badge / Tabs indicator / Switch on state /
ProgressBar fill / accent 装飾用途で継続利用 (text を載せない場面では問題なし)。

業界の標準的アプローチ (Stripe / Linear / Atlassian 等が同様):

- brand color → accent 装飾用
- 操作 UI (Button, 選択状態の塗り) → brand color の暗いシェード (tonal palette 内)

#### 修正対象

| component                                         | 変更前                                                      | 変更後                                                      |
| ------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| Button (default variant)                          | `bg-primary-500 hover:bg-primary-600 active:bg-primary-700` | `bg-primary-700 hover:bg-primary-800 active:bg-primary-900` |
| Stepper (active / completed / loading)            | `border-primary-500 bg-primary-500 text-white`              | `border-primary-700 bg-primary-700 text-white`              |
| DatePicker (selected)                             | `bg-primary-500 hover:bg-primary-600`                       | `bg-primary-700 hover:bg-primary-800`                       |
| DateRangePicker (range endpoint / in-range start) | 同上                                                        | 同上                                                        |
| TimelineGrid (today marker)                       | `bg-primary-500`                                            | `bg-primary-700`                                            |
| CalendarView (today)                              | `bg-primary-500`                                            | `bg-primary-700`                                            |

その他の `bg-primary-500` 利用 (Tabs indicator / Switch on / Progress fill / Slider range /
Stepper line / Kanban dot / FileUpload border / TimelineGrid milestone bar 等) は
text を載せないため WCAG 非対象、変更なし。

#### Tests

- 既存の `bg-primary-500` 含有 assertion を `bg-primary-700` に更新 (button / calendar-view)

### Notes

- ブランド定義 `primary-500: #13c3a0` 自体は変更なし
- consumer 側で hardcoded `bg-primary-500 text-white` パターンを使っているコードは手動 audit 推奨

## 0.2.2 (2026-05-12)

### Fixes

- **Tailwind v4 で `z-*` utility が生成されない問題を修正**。Token namespace を `--z-*` から **`--z-index-*`** に rename し、Tailwind v4 公式の namespace 規約に準拠。
  - 旧: `--z-modal: 1200` → CSS 変数のみ生成、`.z-modal` utility は **未生成** (= class が無効化されて `z-index: auto` に fallback、Drawer / Dialog の stacking が想定通り動かなかった)
  - 新: `--z-index-modal: 1200` → Tailwind v4 が `.z-modal { z-index: var(--z-index-modal) }` を自動生成
- 0.2.0 の Drawer/Tabs 等のバグ修正は class 付与までは済んでいたが、本 patch で実際に CSS 値が適用されるようになる
- `drawer.tsx` inline style: `calc(var(--z-drawer) + N)` → `calc(var(--z-index-drawer) + N)`
- `src/test/z-index-guard.test.ts` の allowlist 文書を `--z-index-*` に更新
- `docs/z-index-system.md` の全 token 名を `--z-index-*` に更新

### Breaking changes (token 変数名のみ)

- CSS 変数名: `--z-{name}` → `--z-index-{name}` (11 個全部)
- consumer が `var(--z-modal)` などを **直接参照** している場合のみ手動更新が必要
- **token utility (`z-modal` 等の class) は不変** — Tailwind 経由の利用者は影響なし

## 0.2.1 (2026-05-11)

### Refactor

- **Storybook**: `Foundations/Z-Index Stacking` カテゴリを廃止し、Storybook の責務 (完成品の UX カタログ) と test の責務 (バグ再発防止) を分離。
  - UX 確認価値のあるストーリーは個別 story の variant に移動: `Navigation/Dialog/WithSelect`, `Navigation/Dialog/WithDropdownMenu`, `Navigation/Drawer/Stacked`
  - バグ再現専用ストーリー (`DialogInsideTabs` / `TooltipOverDialog` / `PopoverInsideDialog` / `DialogInsideDrawer` / `ToastOverModal`) は削除。バグ再発防止は `z-index-guard.test.ts` + 各 component の unit test で機械的に保証済み。

### Docs

- `docs/z-index-system.md` に UX 設計ルール追記
  - 「Drawer は閉じてから Dialog を開く」
  - 「Toast は Modal 表示中も最前面で表示する」

## 0.2.0 (2026-05-11)

### Breaking Changes

- **z-index scale を 3 層階層に再設計**。`--z-*` の数値が以下の通り変更:
  - `--z-dropdown`: 50 → **1300** (Dialog 内 DropdownMenu の下潜り解消)
  - `--z-sticky`: 100 → **10** (in-flow 階層に再分類)
  - `--z-drawer`: 200 → **1100**
  - `--z-modal`: 300 → **1200**
  - `--z-popover`: 400 → **1300**
  - `--z-toast`: 500 → **1500**
  - `--z-tooltip`: 600 → **1400**
- token 名 (`z-modal` 等) を使う consumer はコード変更不要。hardcoded 数値の z-index を使う consumer は audit が必要。
- 新規 token 追加: `--z-base` (0), `--z-content` (1), `--z-header` (20), `--z-overlay-inline` (30)。

### Fixes

- **Drawer**: hardcoded `style={{ zIndex: 200 + stackOffset }}` を `calc(var(--z-drawer) + N)` に変更、`z-drawer` className も併記。token との二重管理を解消。
- **Tabs**: TabsTrigger の任意値 `z-[1]` を `z-content` token に。TabsList に `isolate` を追加し、内部 stacking context を閉じ込める。これにより「Tabs trigger が Dialog の上に表示される」バグを解消。
- **TimelineGrid / Timeline / Resizable**: flow 内 `z-10..z-40` を持つ root に `isolate` を追加し stacking context を component 内に閉じる。Dialog/Drawer 等の外部レイヤーに漏れない。
- **InstallPrompt**: fixed bottom banner の `z-modal` → `z-overlay-inline` に変更 (背景遮断系ではないため)。Drawer/Dialog の下に来る。
- **AppShellHeader**: `z-header` を予防適用。将来 sticky sub-element を配置した時の安定性を確保。

### Docs

- 新規 `docs/z-index-system.md`: 3 層階層図、token 値表、利用規約、組合せ別期待挙動、新 component 追加時の decision tree、アンチパターン集、後方互換性メモ。

### Tests

- 新規 `src/test/z-index-guard.test.ts`: repo 全体を走査して任意値 `z-[N]` と inline `zIndex:` を allowlist 外で検出すれば fail。flow 内 z-utility 使用ファイルに `isolate` がなければ fail。新 contributor が docs を読まずに違反コードを書いても CI が落ちる仕組み。
- 新規 `src/stories/z-index-stacking.stories.tsx`: Foundations カテゴリに 8 シナリオ (DialogInsideTabs / SelectInsideDialog / DropdownMenuInsideDialog / DialogInsideDrawer / TooltipOverDialog / ToastOverModal / PopoverInsideDialog / StackedDrawers) を新規追加。
- 各 component test に z-class / `isolate` 含有 assertion を追加 (drawer / tabs / timeline / timeline-grid / resizable)。

## 0.1.13 (2026-03-19)

- Redesign Spinner: segmented bar chase animation (Radix/Vercel inspired)

## 0.1.12 (2026-03-18)

- Add accent surface tokens (`--color-surface-accent`, `--color-on-surface-accent`) for sidebar active states
- Apply accent tokens to APP Standard sidebar and App Shell story
- Add active state to PWA profile menu items

## 0.1.11 (2026-03-18)

- Add accent surface tokens for selected/active nav items
- Fix App Shell story: replace hardcoded neutral colors with semantic tokens

## 0.1.10 (2026-03-18)

- Refine dark mode surfaces from near-black (#09090b) to industry-standard range (#121215)
- Hand-picked elevation ladder: sunken → surface → raised → muted
- Align with Material Design, Linear, GitHub dark mode standards

## 0.1.9 (2026-03-18)

- Redesign chart color palette: hand-curated Tableau-style categorical colors
- Replace auto-derived semantic-token palette with perceptually balanced independent colors
- Simplify structure: categorical + subtle pair (replace fill/stroke/area/semantic 4-tier)

## 0.1.8 (2026-03-18)

- Refine chart color palette: softer 400-level tones, add stroke series

## 0.1.7 (2026-03-18)

- Add chart/dashboard support: StatCard, ChartContainer, chart theme tokens
- Add chart color palette Storybook story and dashboard composition example

## 0.1.6 (2026-03-18)

- Redesign APP PWA example story (mobile-first, modern patterns)

## 0.1.5 (2026-03-18)

- Redesign APP Standard example story (WorkOS/GitHub-inspired sidebar, dashboard)

## 0.1.4 (2026-03-18)

- Avatar: colorful fallback by default (React.useId auto-seed)

## 0.1.3 (2026-03-18)

- Avatar redesign: colorful fallbacks, shape variants, AvatarStatus, AvatarGroup

## 0.1.2 (2026-03-17)

- Add cursor: pointer to all clickable elements via global CSS rule

## 0.1.1 (2026-03-17)

- Fix Tailwind CSS v4 arbitrary value syntax: add var() wrapper across all components

## 0.1.0 (2026-03-16)

### Initial Release

- 38 components (core atoms, form, data display, navigation, layout, PWA)
- Dark mode support (semantic CSS variable tokens + ThemeProvider)
- 350+ tests with axe-core a11y validation
- Storybook documentation with dark mode toggle
- CI/CD pipeline (GitHub Actions)
- Bundle size monitoring with size-limit
