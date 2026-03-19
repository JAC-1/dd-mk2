# Document Delivery Dashboard — mk2

A full-stack web application for managing secure document submission workflows, built for educational and administrative contexts.

---

## Overview

Dream Docs Mk. 2 (dd-mk2) is the second iteration of an end-to-end document submission platform. The original version (`Dream Docs`) paired a Next.js frontend with a separate native desktop admin app written in Rust using the [Iced](https://github.com/iced-rs/iced) GUI crate. While functional, maintaining two separate codebases introduced friction — and distributing a signed native binary felt like overkill for what was ultimately a web-based admin workflow. The rewrite consolidates everything into a single Next.js application, improving maintainability and reducing the attack surface.

This version was built with the help of agentic coding tools — primarily Claude Code and GitHub Copilot — experimenting with various MCPs, editors, and AI-assisted workflows throughout development. The result is a more feature-complete product compared to v1, with a custom form builder, a richer admin dashboard, and better overall UI/UX.

---

## Features

- **Custom form builder** — compose multi-section forms with configurable field types (short answer, long answer, checkbox, file upload)
- **Admin dashboard** — manage forms, students, programs, and classes
- **Student dashboard** — view assigned forms and submit documents
- **Zero-trust security** — every server-side route re-verifies the session and user role before rendering
- **Role-based access** — separate admin and student flows with enforced routing
- **Document upload workflow** — file submissions linked to form responses
- **Dark mode** — system-aware theme switching
- **Responsive UI** — mobile-friendly layouts throughout

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Turbopack) |
| Auth & Storage | Supabase |
| Database | PostgreSQL via Drizzle ORM |
| UI | Tailwind CSS, shadcn/ui, Radix UI |
| Animation | Framer Motion |
| Language | TypeScript |

---

## Getting Started

1. **Clone and install**

```bash
git clone <repo-url>
cd dd-mk2
pnpm install
```

2. **Configure environment variables** — create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
DATABASE_URL=<your-postgres-connection-string>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

3. **Push the database schema**

```bash
npx drizzle-kit push
```

4. **Start the dev server**

```bash
npm run dev
```

Navigate to [http://localhost:3000](http://localhost:3000) and log in via the Supabase auth flow.

---

## Project Structure

```
app/
  admin-dashboard/    # Admin UI — forms, students, programs, classes
  form-creator/       # Dynamic form builder
  dashboard/          # Student-facing dashboard
  auth/               # Login and confirmation flows
  api/                # Route handlers

components/
  admin/              # Admin dashboard components
  forms/              # Form builder, renderer, and viewer
  ui/                 # Shared UI primitives (shadcn-based)

lib/
  auth/               # Session guards and role routing
  supabase/           # Server and client Supabase factories
  api/                # Client-side API wrappers

drizzle/              # Schema and relations (drizzle-kit managed)
types/                # Shared TypeScript types
```

---

## Screenshots

> Screenshots coming soon.

---


# 日本語 / Japanese

## Dream Docs　Mk. 2

教育・管理用途向けの、安全なドキュメント提出ワークフローを管理するフルスタック Web アプリケーションです。

---

## 概要

Dream Docs Mk.2（dd-mk2）は、エンドツーエンド暗号化のドキュメント提出プラットフォームの第2世代です。初代バージョン（`Dream Docs`）は、Next.js フロントエンドと、[Iced](https://github.com/iced-rs/iced) GUI クレートを使用した Rust言語 製のネイティブデスクトップ管理アプリを組み合わせた構成でした。機能的ではありましたが、2つのコードベースの保守は手間がかかり、ネイティブバイナリへの署名と配布は、Web ベースの管理ワークフローとしては過剰でした。今回のリライトでは、すべてを単一の Next.js アプリケーションに統合し、保守性の向上とセキュリティリスクの低減を実現しました。

本バージョンは、Claude Code や GitHub Copilot を中心とするエージェント型コーディングツールを活用し、さまざまな MCP、エディタ、AI 支援ワークフローを試しながら開発されました。その結果、v1 と比較してより機能の充実した製品となっており、カスタムフォームビルダー、充実した管理ダッシュボード、改善された UI/UX を備えています。

---

## 主な機能

- **カスタムフォームビルダー** — 複数セクションのフォームを作成し、フィールドタイプ（短文・長文・チェックボックス・ファイルアップロード）を自由に設定
- **管理ダッシュボード** — フォーム・学生・プログラム・クラスを一元管理
- **学生ダッシュボード** — 割り当てられたフォームの確認とドキュメントの提出
- **ゼロトラストセキュリティ** — すべてのサーバーサイドルートでセッションとユーザーロールを毎回検証
- **ロールベースアクセス制御** — 管理者と学生の独立したフローとルーティング強制
- **ドキュメントアップロードワークフロー** — フォーム回答に紐づいたファイル提出
- **ダークモード** — システム設定に連動したテーマ切り替え
- **レスポンシブ UI** — モバイル対応のレイアウト

---

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フレームワーク | Next.js 15（App Router、RSC、Turbopack） |
| 認証・ストレージ | Supabase |
| データベース | Drizzle ORM 経由の PostgreSQL |
| UI | Tailwind CSS、shadcn/ui、Radix UI |
| アニメーション | Framer Motion |
| 言語 | TypeScript |

---

## セットアップ

1. **クローンとインストール**

```bash
git clone <repo-url>
cd dd-mk2
npm install
```

2. **環境変数の設定** — `.env.local` を作成：

```env
NEXT_PUBLIC_SUPABASE_URL=<Supabase URL>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<公開キー>
DATABASE_URL=<PostgreSQL 接続文字列>
SUPABASE_SERVICE_ROLE_KEY=<サービスロールキー>
```

3. **データベーススキーマの反映**

```bash
npx drizzle-kit push
```

4. **開発サーバーの起動**

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) にアクセスし、Supabase の認証フローからログインしてください。

---

## プロジェクト構成

```
app/
  admin-dashboard/    # 管理者 UI — フォーム・学生・プログラム・クラス
  form-creator/       # 動的フォームビルダー
  dashboard/          # 学生向けダッシュボード
  auth/               # ログイン・認証確認フロー
  api/                # API ルートハンドラ

components/
  admin/              # 管理ダッシュボードコンポーネント
  forms/              # フォームビルダー・レンダラー・ビューア
  ui/                 # 共通 UI プリミティブ（shadcn ベース）

lib/
  auth/               # セッションガードとロールルーティング
  supabase/           # サーバー／クライアント Supabase ファクトリ
  api/                # クライアントサイド API ラッパー

drizzle/              # スキーマとリレーション（drizzle-kit 管理）
types/                # 共通 TypeScript 型定義
```

---

## スクリーンショット

> スクリーンショットは近日公開予定です。

---
