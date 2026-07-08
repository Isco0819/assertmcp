# BUILD-REPORT — AssertMCP

## 作ったもの

Node.js + TypeScript 製の MCP server。stdio transport で動作し、3つのアサーションツールを提供する。

| ツール | 動作 |
|---|---|
| `assert_safe` | 組み込みPII正規表現（email/SSN/クレカ/電話）＋ユーザー定義ブロックリストでテキストを検査 |
| `assert_schema` | ajv@8 を使った JSON Schema v7 バリデーション |
| `assert_contains` | 必須フレーズの存在チェック |

全ツールの戻り値: `{ pass: boolean, reason: string, details: object }`

## ファイル構成

```
assertmcp/
├── src/
│   ├── index.ts              # MCPサーバー本体（エントリポイント）
│   ├── config.ts             # .assertmcp.json ローダー
│   └── tools/
│       ├── assert_safe.ts
│       ├── assert_schema.ts
│       └── assert_contains.ts
├── dist/                     # tsc ビルド出力
├── package.json              # bin: assertmcp → dist/index.js
├── tsconfig.json
├── README.md
└── BUILD-REPORT.md
```

## 動かし方

```bash
npm install
npm run build

# MCP クライアント（Claude Desktopなど）から接続
node dist/index.js

# npx（publish後）
npx assertmcp
```

### 動作確認（手動）

```bash
# tools/list
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | node dist/index.js

# assert_safe（PII検出）
echo '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"assert_safe","arguments":{"text":"user@example.com"}}}' | node dist/index.js

# assert_schema（スキーマ違反）
echo '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"assert_schema","arguments":{"data":{"age":"wrong"},"schema":{"type":"object","properties":{"age":{"type":"integer"}},"required":["age"]}}}}' | node dist/index.js

# assert_contains（フレーズ不足）
echo '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"assert_contains","arguments":{"text":"Hello.","required":["disclaimer"]}}}' | node dist/index.js
```

## 既知の制限

1. **PII パターンは英語圏向け**: 日本の電話番号・マイナンバーは未対応
2. **ブロックリストは完全一致のみ**: 部分文字列マッチ、正規表現指定は不可
3. **schemaRegistry は重複登録不可**: 同一 ID のスキーマを再起動なしに更新できない（プロセス再起動で解消）
4. **stdin/stdout ストリームのみ**: HTTP transport 非対応
5. **assert_safe は最初にヒットした1件のみ返す**: 全マッチを列挙しない
