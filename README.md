# ModBusinessTrip Demo Application（出張手配システム）

## このアプリについて

IBM WebSphere Application Server traditional（tWAS）から Liberty への移行と、Java SE のバージョンアップを体験するためのサンプルアプリです。
画面は、海外出張の申請を想定した業務画面「出張手配システム」です（元の ModResorts のリゾート予約画面を作り替えたものです）。

- **このブランチ（`java-modernization-twas`）は、tWAS 向けの状態です。** 画面（`WebContent/`）だけを日本語の業務画面に作り替えてあり、Java ソース・`pom.xml`・`web.xml` は `main-v2` から変更していません。WAS 固有の API は、意図的に残してあります（移行ツールの分析対象にするためです）。
- サーバーが提供する API の URL・パラメータ・レスポンスは、元のままです。

### 出典とライセンス

このリポジトリは、IBM の [IBM/sample-app-mod](https://github.com/IBM/sample-app-mod)（ModResorts）を元に、画面の作り替えなどの改変を加えたものです。元のリポジトリと同じ [Apache License 2.0](./LICENSE) で提供します。元のリポジトリのコントリビュート方針（`CONTRIBUTING.md`）と `CODEOWNERS` は、このリポジトリには適用されないため削除しました。

### 画面

| 画面 | URL | 内容 |
|---|---|---|
| 出張申請 | `/businesstrip/` | 出張先と期間を選び、現地状況と宿泊の空きを確認して申請する |
| ログイン | `/businesstrip/login.jsp` | ユーザーID・パスワードの入力欄（項目名 `j_username` / `j_password`、送信先 `/businesstrip`）。`web.xml` のセキュリティ制約がコメントアウトされているため、ログインしなくても出張申請の画面は開けます |

出張申請画面の動作:

1. **出張先**（6 都市）を選ぶと、`/businesstrip/weather` を呼び、右側に現地の天気・気温・体感温度・風・視程・湿度を表示します。
2. **出張開始日・終了日**をカレンダーで選ぶと、日付ごとに `/businesstrip/availability` を呼び、「宿泊できます」（200）/「満室」（201）/ エラー（それ以外）を表示します。日付は今日から 1 年先まで選べ、終了日は開始日より前を選べません。
3. 「出張を申請する」を押すと、未入力や空きなしの項目をエラー表示します。問題がなければ確認ダイアログを表示し、承認すると完了メッセージを出します。**申請内容はサーバーに送信も保存もされません**（画面内だけの動作です）。
4. ヘッダの「ログアウト」は `/businesstrip/logout` へのリンクです（下の「既知の挙動」を参照）。

### URL

tWAS のコンテキストルートは `WebContent/WEB-INF/ibm-web-ext.xml` の `/businesstrip` です。

- 画面: `http://<ホスト>:9080/businesstrip/`（`/businesstrip` は `/businesstrip/` にリダイレクトされます。`http://<ホスト>:9080/` は 404 です）
- 画面から呼ぶ API は `/businesstrip/weather`、`/businesstrip/availability` です（コンテキストルート `/businesstrip` ＋ `web.xml` の `/weather`、`/availability`）。
- 同じサーブレットは、`@WebServlet` の指定（`/businesstrip/weather` など）でも呼べるため、`/businesstrip/businesstrip/weather` でも同じ結果になります（確認済み）。通常は前者を使います。

### API

下の表のパスは、コンテキストルート（`/businesstrip`）の後ろです。URL は `http://<ホスト>:9080/businesstrip/weather?selectedCity=Paris` のようになります。

| エンドポイント | メソッド | パラメータ | レスポンス |
|---|---|---|---|
| `/weather` | GET / POST | `selectedCity`（必須）: `Paris` / `Las_Vegas` / `San_Francisco` / `Miami` / `Cork` / `Barcelona` | 200: 天気の JSON（`current_observation` など）。都市名が未指定・不正なら 500 |
| `/availability` | GET / POST | `date`（必須）: `M/d/yyyy` 形式（例 `12/01/2026`） | 200: 空きあり、201: 空きなし、500: 日付が不正・未指定。本文は `{"availability": "true"}` または `"false"`（値は文字列） |

- `selectedCity` は**アンダースコア区切り**です（`Las Vegas` のように空白を入れると 500 になります）。
- 環境変数 `WEATHER_API_KEY` が未設定の場合、`data/*.json` の同梱サンプルデータ（2018 年 5 月の観測値）を返します。設定すると外部の Weather Underground API を呼びに行きますが、このサービスは現在利用できないため、**設定しないでください**。
- 画面が使う天気の項目: `current_observation` の `weather`、`temp_c`、`feelslike_c`、`wind_kph`、`wind_dir`、`visibility_km`、`relative_humidity`、`display_location.city` / `state_name`。
- 空きなしと判定する日付は `src/main/resources/reservations.json` に定義されています（`4/10/2024`〜`4/15/2024`、`4/22/2024`〜`4/26/2024`）。

画面からは呼ばれない補助エンドポイント:

| エンドポイント | パラメータ | レスポンス |
|---|---|---|
| `/welcome` | `user`（任意） | `Welcome <user> to our site!  Enjoy!`（未指定は `defaultUser`。`FirstFilter` / `SecondFilter` が掛かっています） |
| `/upper` | `input` | `<br/><b>upper case input <大文字化した入力></b>`（HTML 記号はエスケープされます） |
| `/logout`（画面のリンクと同じ `/businesstrip/logout`） | なし | `/businesstrip/login.jsp` へリダイレクト（302） |

### 動作確認

WAR をビルドして tWAS に導入します。ビルドには JDK と Maven 3.9 以降が必要です。`was_public.jar` は不要で、`stubs/was-public-stub/` のスタブでコンパイルします（スタブは WAR に含まれません）。

```sh
mvn clean package      # target/businesstrip-2.0.0.war ができる（Java 8 でも Java 25 でもビルドできる）
```

導入後、`curl` で確認します。`<ホスト>` は tWAS が動いているマシンです（同じマシン上なら `localhost`）。

```sh
BASE=http://<ホスト>:9080/businesstrip

# 画面
curl -s -o /dev/null -w "%{http_code}\n" $BASE/index.html       # 200
curl -s -o /dev/null -w "%{http_code}\n" $BASE/login.jsp        # 200

# 天気（正常）
curl -s "$BASE/weather?selectedCity=Paris" | grep -o '"weather":"[^"]*"'   # "weather":"Overcast"

# 天気（異常: 空白入り・未対応の都市・パラメータなし）→ すべて 500
curl -s -o /dev/null -w "%{http_code}\n" "$BASE/weather?selectedCity=Las%20Vegas"
curl -s -o /dev/null -w "%{http_code}\n" "$BASE/weather?selectedCity=Tokyo"
curl -s -o /dev/null -w "%{http_code}\n" "$BASE/weather"

# 空き状況（正常）
curl -s -w "  [%{http_code}]\n" "$BASE/availability?date=12/01/2026"   # {"availability": "true"}  [200]

# 空き状況（異常: 日付が不正・パラメータなし）→ {"availability": "false"}  [500]
curl -s -w "  [%{http_code}]\n" "$BASE/availability?date=not-a-date"
curl -s -w "  [%{http_code}]\n" "$BASE/availability"

# 補助エンドポイント
curl -s "$BASE/welcome?user=Taro"                                # Welcome Taro to our site!  Enjoy!
curl -s "$BASE/upper?input=hello"                                # <br/><b>upper case input HELLO</b>
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" $BASE/logout   # 302 .../businesstrip/login.jsp
```

都市ごとの天気（同梱データ）の期待値:

| `selectedCity` | `weather` | `temp_c` | 画面の表示 |
|---|---|---|---|
| `Paris` | Overcast | 14 | パリ（フランス）/ 曇り |
| `Las_Vegas` | Clear | 21.1 | ラスベガス（アメリカ）/ 晴れ |
| `San_Francisco` | Mostly Cloudy | 12.6 | サンフランシスコ（アメリカ）/ おおむね曇り |
| `Miami` | Partly Cloudy | 24.8 | マイアミ（アメリカ）/ 一部曇り |
| `Cork` | Overcast | 14.9 | コーク（アイルランド）/ 曇り |
| `Barcelona` | Clear | 16.5 | バルセロナ（スペイン）/ 晴れ |

ブラウザでは、次を確認します。

1. 何も入力せずに「出張を申請する」を押すと、必須項目のエラーが 3 件出る。
2. 出張先を選ぶと、右側に現地状況が出る（上の表のとおり）。
3. 開始日・終了日を選ぶと、それぞれに「✓ 宿泊できます」が出る。
4. 申請すると確認ダイアログが開き、承認すると完了メッセージが出てフォームが空に戻る。

### 既知の挙動（意図的に直していません）

- **`availability` は、どの日付でも空きありを返します。** `reservations.json` の期間内の日付（例 `4/12/2024`）でも 200 / `"true"` になります。`DateChecker` が、ループのあとで必ず `true` に戻しているためです。そのため、画面で「満室」が出ることは通常ありません。画面側の 201 / 500 の表示を確認するには、レスポンスを差し替える必要があります。
- **ログアウトは、`login.jsp` に戻るだけです。** `/businesstrip/logout`（画面のリンクと同じ）を開くと、302 で `/businesstrip/login.jsp` に移動します。`LogoutServlet` は WAS 固有の `WSSecurityHelper.revokeSSOCookies` で SSO Cookie を破棄しますが、ログインを強制していないため、画面上の変化はありません。`/logout`（コンテキストルートなし）は 404 です。
- **ログインは強制されていません。** `web.xml` のセキュリティ制約がコメントアウトされており、ログイン画面のフォームは `j_security_check` ではなく `/businesstrip` に送信します。
- **WAS 固有 API が残っています。** `LogoutServlet`（`WSSecurityHelper`）、`UpperServlet`（`ResponseUtils`）、`WeatherServlet`（`ServerName`、`WsnInitialContextFactory`）です。このブランチを Liberty に載せると、これらが失敗または未解決になります。
- **Java 17 以降では、天気 API が全都市で 500 になります。** `src/main/resources/ops.json` の `"impact": 10` を、`MBeanOperationInfo` が受け付けません（`WeatherServlet` の初期化で例外）。Java 8（tWAS）では問題ありません。
