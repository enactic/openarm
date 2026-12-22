# 日本語訳の書き方

この文書は、docs.openarm.devのドキュメントを日本語に訳すときの決まりです。人が訳すときも、Claude Codeなどで訳すときも、この決まりに従ってください。

同期の手順（`npm run i18n -- check` など）は、[`website/README.md`](../../README.md)の「Translations」を見てください。

## 基本方針

- **正確さを優先します。** 英語の内容を足したり削ったりしません。英語が分かりにくい場合でも、訳で内容を変えずに、英語のドキュメントを直すissueかプルリクエストを出してください。
- **自然な日本語にします。** 英語の語順や構文をなぞらず、日本語として読みやすい文にします。1つの文には1つのことだけを書き、長い文は分けます。
- **安全に関わる記述は、強さを変えません。** 警告や注意を弱めたり、強めたりしません（「安全に関わる記述」を参照）。
- **訳したら、すぐに`npm run i18n -- mark-translated <ファイル>`を実行します。** このコマンドは、訳したファイルのフロントマターに`translated_from`（元にした英語のファイルのハッシュ）を書きます。`translated_from`のないファイルは、`npm run i18n -- sync`で英語に上書きされます。CIもビルドの前に`sync`するので、`translated_from`のない訳は公開されません。
- **変わったところだけを直します。** 英語が更新されたら、`npm run i18n -- diff <ファイル>`で差分を見て、対応する部分だけを直します。ほかの部分の言い回しは変えません。言い回しを変えると、確認済みの訳をレビューし直すことになるためです。

## 書き方

### 文体

- です・ます調にします。
- 「あなた」は使いません。読者を指す主語は省略します。
- 「〜することが可能です」ではなく「〜できます」、「〜を行う」ではなく「〜する」のように、短く平易な言い方にします。
- 「再現可能な」より「再現できる」のように、漢語を重ねすぎないようにします。

### 表記

| 項目 | 決まり | 例 |
|---|---|---|
| 句読点 | 「、」と「。」 | |
| 日本語の文中の括弧、コロン | 全角 | 「（バイラテラル制御）」「OpenArm 2.0：7自由度のアーム本体です。」 |
| 英数字 | 半角 | 「OpenArm 2.0」「CAN FD」「7自由度」 |
| 日本語と英数字の間 | 空白を入れない | 「OpenArmは」「7本の」 |
| 数値と単位の間 | 国際単位系（SI）とISO 80000-1に従い、半角の空白を入れる。「°C」の前にも入れる。ただし、「%」と角度の「°」「′」「″」の前には入れない。表のセルでも、英語の原文が空白を入れていなくても、この決まりに従う | 「6.0 kg」「24 V」「20 N·m」「2.3 MP」「50%」「25 °C」「90°」 |
| 範囲 | 「〜」 | 「160〜165 cm」 |
| 外来語の語末の長音 | 省略しない。文化庁の[「公用文作成の考え方」](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/93651301_01.pdf)に従い、-er、-or、-arに加えて、-ty、-ryなどyで終わる語も長音を付ける | 「モーター」「エンコーダー」「ユーザー」「ブラウザー」「リポジトリー」「ディレクトリー」「コミュニティー」「カテゴリー」 |
| 英語の大文字と小文字 | 英語のとおり | 「GitHub」「MuJoCo」「Isaac Lab」 |

### 訳さないもの

- **製品名、プロジェクト名、会社名：** OpenArm、OpenArm 2.0、OpenArm Cell、OpenArm KER、Enactic、MISUMIなど。
- **ソフトウェア、規格、ファイル形式の名前：** ROS 2、dora、MuJoCo、Isaac Lab、LeRobot、CAN FD、URDF、MJCFなど。
- **画面、ボタン、メニュー、ログの文字：** ソフトウェアや機器の表示が英語なら、英語のまま書きます。必要なら意味を補います。例：「KERの画面の**STOP**ボタン」。
- **このサイトのメニューやサイドバーの名前：** メニューなどの訳（`i18n/ja/`の下のJSONファイル）ができるまでは、英語のまま書きます。ただし、訳したページの題名は、訳した題名で書きます。例：「[Hardware → OpenArm 2.0 → 基本情報](...)を参照してください」。
- **英語の略語：** QDD、DOF（「7DOF」は「7自由度」と訳す）、BOM、CNC、VR、VLAなど。初出で意味が分かりにくい場合は、括弧で補います。

## 英語と同じに保つもの

次のものは、英語のファイルと同じにします。`mark-translated`とCIが検査し、違っているとエラーになります。

- **コードブロック：** 中のコメントも訳しません。
- **インラインのコード：** `` `can0` ``のようにバッククォートで囲んだ部分。
- **見出しのID：** 見出しの末尾の`{/* #id */}`。見出しの文は訳しますが、IDは英語のファイルと同じにします。
- **リンクの行き先：** `../hardware/openarm-2.0/general.mdx`などのパスとURL。リンクの文は訳します。
- **コンポーネントと`import`：** `<BlockImage ... />`などの名前と、`import`の行。`alt`の文は訳します。
- **数値：** 英語の数値をすべて残します。訳で数値が増えるのはかまいません（「two」を「2つ」と訳すなど）。
- **フロントマターの訳さない項目：** `slug`、`sidebar_position`など。`title`、`description`、`sidebar_label`、`pagination_label`、`keywords`は訳します。

## MarkdownとMDXの扱い

- **見出し：** 見出しの文だけを訳します。
- **注意書き（admonition）：** `:::warning`などの種類はそのままにします。`:::warning[タイトル]`のタイトルと本文は訳します。
- **表：** 列の数と順番を変えません。セルの中の文は訳します。
- **強調：** `**...**`の位置は、日本語として自然な範囲に合わせます。

## 安全に関わる記述

電源、電流、トルク、可動範囲、非常停止、組み立てなどの記述は、事故やけがにつながります。特に注意して訳してください。

- 「must」「always」は「必ず〜してください」、「never」「do not」は「絶対に〜しないでください」「〜しないでください」のように、英語の強さをそのまま訳します。
- 数値、単位、向き（時計回り、左右など）、順番を変えません。
- `:::warning`と`:::danger`の中は、意味を補う言葉を足しません。分かりにくければ、英語のドキュメントを直します。
- 安全に関わるページ（安全ガイド、電源、モーター、組み立て、セットアップ）の訳は、必ず人がレビューします。

## 用語集

迷ったら、ここに書いてある訳を使います。新しい用語を訳したら、ここに足してください。

| 英語 | 訳 | メモ |
|---|---|---|
| arm | アーム | |
| bimanual | 双腕 | 「bimanual setup」は「双腕の構成」 |
| leader / follower | リーダー / フォロワー | 「leader arm」は「リーダーアーム」 |
| leader-follower | リーダー・フォロワー | |
| teleoperation | 遠隔操作 | |
| bilateral control | バイラテラル制御 | 初出は「双方向の力のフィードバック（バイラテラル制御）」のように補う |
| unilateral control | ユニラテラル制御 | |
| control mode | 制御モード | |
| position command | 位置の指令 | |
| force feedback | 力のフィードバック | |
| tactile feedback | 触覚のフィードバック | |
| contact-rich | 物に触れながら行う | 「contact-rich tasks」は「物に触れながら行う作業」 |
| free-space motion | 物に触れない動き | |
| teaching | 教示 | ロボットに動作を教えること |
| DOF | 自由度 | 「7DOF」は「7自由度」 |
| joint | 関節 | 「J1」などの関節の番号は訳さない |
| mechanical limit | メカニカルリミット | 関節が可動範囲より先に回らないように、物理的に止める仕組み。「hardware limit」も同じ |
| kinematics | 運動学 | 「identical kinematics」のように一致を言うときは「関節の構成が同じ」 |
| coordinate transformation | 座標変換 | |
| retargeting | リターゲティング | 人の動きを、体の形が違うロボットの動きに変換すること |
| backdrivable | バックドライブできる | |
| compliance | コンプライアンス | 外から力を受けたときに柔らかくたわむ性質。「法令遵守」と誤解されないよう、初出で「コンプライアンス（外から力を受けたときの柔らかさ）」と補う |
| payload | 可搬重量 | |
| nominal / peak | 定格 / 最大 | 「nominal payload」は「定格可搬重量」 |
| end-effector | エンドエフェクター | |
| gripper | グリッパー | 「parallel gripper」は「平行グリッパー」 |
| trigger | トリガー | |
| in-hand camera | ハンドに載せたカメラ | |
| linkage | リンク機構 | 「linkage-driven」は「リンク機構で動く」 |
| wrist camera | 手首のカメラ | |
| head stereo camera | 頭部のステレオカメラ | ZED mini |
| optical format | 光学サイズ | 「1/2.6"」は「1/2.6型」。実際の寸法ではなく、撮像管の時代から続く呼び名なので「インチ」と訳さない |
| field of view (FOV) | 視野 | 仕様の角度の「FOV」は「視野角（FOV）」 |
| base / pedestal | 台座 | |
| lifter | リフター | OpenArm Cellの昇降装置 |
| Z-axis | Z軸 | |
| enclosure | 筐体 | OpenArm Cellの外側の枠 |
| workpiece | 作業対象物 | |
| area sensor | エリアセンサー | |
| Reach-In Stop | Reach-In Stop | OpenArm Cellの機能の名前なので訳さない。作業スペースへの侵入を検知して電源を切る |
| motor | モーター | |
| encoder | エンコーダー | |
| magnetic encoder | 磁気式エンコーダー | |
| encoder module | エンコーダーモジュール | |
| driver board | ドライバー基板 | |
| daisy chain | デイジーチェーン | |
| torque | トルク | |
| reduction ratio | 減速比 | 「10:1」はそのまま書く |
| bearing | ベアリング | 「cross-roller bearing」は「クロスローラーベアリング」、「ball bearing」は「ボールベアリング」 |
| spur gear | 平歯車 | 「module 1.0」は「モジュール1.0」 |
| rigidity | 剛性 | |
| CFRP | CFRP | 初出は「CFRP（炭素繊維強化プラスチック）」と補う |
| gain | ゲイン | |
| firmware | ファームウェア | |
| calibration | キャリブレーション | |
| zero position | ゼロ位置 | |
| jig | 治具 | |
| baudrate | ボーレート | |
| termination resistor | 終端抵抗 | |
| emergency stop | 非常停止 | |
| power supply | 電源 | |
| floor load capacity | 床の耐荷重 | |
| wiring | 配線 | |
| assembly | 組み立て | |
| screw | ねじ | 「M2 screw」は「M2ねじ」 |
| snap fit | スナップフィット | |
| bracket | ブラケット | |
| body（CAD） | ボディー | CADのファイルに入っている1つの立体。「body 1」は「ボディー1」 |
| bill of materials (BOM) | 部品表（BOM） | 初出以外は「BOM」でもよい |
| off-the-shelf | 市販の | 「off-the-shelf parts」は「市販部品」。自分で作る部品（3Dプリントや加工の部品）と対になる |
| manufactured part | 加工部品 | MISUMIのmeviyなどに注文して作ってもらう部品 |
| data collection | データ収集 | |
| dataset | データセット | |
| episode | エピソード | |
| policy | ポリシー | |
| foundation model | 基盤モデル | 「robotic foundation model」は「ロボットの基盤モデル」 |
| training | 学習 | |
| inference | 推論 | |
| evaluation | 評価 | 「auto-evaluation」は「自動評価」 |
| benchmark | ベンチマーク | |
| reproducible | 再現できる | 「reproducible research」のように研究を修飾するときは「再現性のある」 |
| dataflow | データフロー | doraのデータフロー |
| node | ノード | |
| simulation | シミュレーション | |
| repository | リポジトリー | |
| issue | issue | GitHubのissueは訳さない |
| pull request | プルリクエスト | |
| contributor | コントリビューター | |
| community | コミュニティー | |
| maker | 制作者 | 自分でものを作る人。製造会社（manufacturer）の「メーカー」と区別する |
| General（ページの題名） | 基本情報 | 「Overview」の訳の「概要」と分ける |

## 判断の例

- **名前は英語のまま残し、必要なら意味を補います。** 例：「Kinematic Equivalent Replica（運動学的に等価なレプリカ）」。
- **このサイトのメニューの名前は、画面の表示に合わせます。** メニューがまだ英語なら英語のまま、ページの題名を訳したらその題名で、「Hardware → OpenArm 2.0 → 基本情報」のように書きます。
- **ページの中のボタンやリンクの文は訳します。** 例：「Buy Now →」は「今すぐ購入 →」。
