# newbe

[![last commit](https://img.shields.io/github/last-commit/HagiCode-org/newbe)](https://github.com/HagiCode-org/newbe/commits/main)
[![website](https://img.shields.io/website?url=https%3A%2F%2Fnewbe.hagicode.com&label=website)](https://newbe.hagicode.com)

`newbe` 是一个中文技术站点，在 [newbe.hagicode.com](https://newbe.hagicode.com) 提供 .NET 与云原生相关的文章、教程、开源项目文档，以及开源项目文档的中文镜像。

**在线阅读：[https://newbe.hagicode.com](https://newbe.hagicode.com)**

## 站点内容

- **随笔**：简短的技术文章，记录 .NET 与云原生方面的实践与思考。
- **系列文章**：成体系的教程，例如依赖注入、IEnumerable、响应式编程、Tye 和个人博客搭建等主题。
- **开源小制作**：作者开源项目的文档，例如 Newbe.Claptrap、Newbe.Mahua、Newbe.ObjectVisitor 等。
- **开源镜像**：收录的开源项目文档中文镜像，方便快速查阅，例如 Dapr、k3s、minikube 等。

## 社区与联系

QQ 群、微信公众号、Bilibili 等社区与联系入口，请见站点的[相关链接](https://newbe.hagicode.com/links)页面。

## 本地开发

站点基于 Docusaurus 构建，需要 Node.js 24 及以上。pnpm 版本由 `package.json` 的 `packageManager` 固定，首次使用先执行 `corepack enable`。

```bash
pnpm install
pnpm run dev        # 本地开发服务器
pnpm run build      # 生产构建
pnpm run serve      # 预览构建产物（需先执行 build）
pnpm test           # 运行测试（vp test run）
node --test tests/*.test.cjs   # 运行 node:test 套件（不在 pnpm test 内）
```

## 目录

```text
docs/                 文章与文档内容（docs/Mirrors/ 由生成器产出，不手改）
i18n/zh/              中文翻译
src/                  站点定制（组件、页面、样式、资源）
static/               原样发布的静态文件（如图标）
tests/                node:test 测试（HagiLight 集成、图片格式等）
tools/                镜像生成器（Python，Pipenv / invoke）
scripts/              维护脚本（AVIF 转换、registry 检查）
docusaurus.config.mjs Docusaurus 配置
```

## 许可证

本仓库未附带 LICENSE 文件，`package.json` 标记为 `private`，未声明许可证。
