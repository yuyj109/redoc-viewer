# Redoc Viewer

OpenAPI 定義（JSON・YAML）をブラウザで読み込み、Redoc で API ドキュメントを表示します。説明文に書いた Mermaid のコードブロックは図として表示されます。

## 起動

[.node-version](.node-version) で指定している Node.js 24 を使用します。

```sh
npm ci
npm run dev
```

ブラウザで開発サーバーが開きます。手動で開く場合は、ターミナルの `Local` に表示された URL（通常は `http://localhost:5173/`）を使います。

## ファイルを開く

画面の「Click box to upload」をクリックし、OpenAPI の JSON または YAML ファイルを選択します。サンプルの [examples/openapi.yaml](examples/openapi.yaml) を開くと、`GET /status` のドキュメントとフローチャートを確認できます。

## URL で開く

ビューアーの `?url=` に、HTTPS で配信している定義ファイルの URL をエンコードして渡します。たとえば `https://example.com/openapi.yaml` を指定する場合は次の形式です。別のオリジンから読み込む場合は、配信元でビューアーからのアクセスを CORS で許可してください。

```text
http://localhost:5173/?url=https%3A%2F%2Fexample.com%2Fopenapi.yaml
```

## 本番ビルド

```sh
npm run build
npx vite preview
```

`npm run build` は型チェックを実行し、配信用のファイルを `dist/` に出力します。`npx vite preview` でその内容をローカルで確認できます。
