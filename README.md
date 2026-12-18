# 动迹 · Dongji Fitness

一个为手机设计的中文训练日志。默认在浏览器本地运行。也可以部署为带密码的个人站点，用 Cloudflare Workers 和 D1 在设备间同步。

## 直接体验

下载仓库并解压，用浏览器打开 `public/index.html`。如果浏览器限制本地文件存储，可以在仓库根目录启动静态服务。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

打开 <http://127.0.0.1:8080>。第一次使用没有训练记录、历史成绩或预设重量。从「我的训练」添加动作，或在「名师模板」选择训练日，填写实际重量、次数并勾选已完成的组。关闭训练面板可保留草稿。

- **训练记录**　按组记录和补记，支持自重、助力、单侧动作、跑步和自定义模板。
- **季度成就**　按动作设置自己的目标重量。只统计同一次训练内完成的组数。季度报告在首次打开新季度时归档。
- **提醒与备份**　网页提醒需保持页面打开。可下载日历文件，并在帮助菜单导出或恢复训练数据。季度报告单独导出。
- **名师模板**　10 个训练日，附动作说明、调整理由和链接。参考[谭成义与凯圣王](https://www.douyin.com/video/7623732958012198179)、[Jeremy Ethier](https://builtwithscience.com/workouts/best-full-body-workout/) 和 [Steve Shaw](https://www.muscleandstrength.com/workouts/upper-lower-4-day-gym-bodybuilding-workout)。为独立整理与调整，未获教练官方背书。星级只用于记录，不是训练处方。

## 本地版与云端版

本地版只需 `public/`，使用浏览器时区和本地存储。清除网站数据或更换浏览器可能丢失记录，请定期备份。不同域名的数据不会自动互通。

云端版为单人私用设计，按 UTC 划分自然季度。只有登录后才能访问记录和报告。使用者应拥有自己的 Cloudflare 账号、新数据库和未占用的子域名。云端草稿和记录作为一份文档同步，发生冲突时请先备份再选择版本。单份文档上限约 1.45 MB。恢复备份会替换当前数据，已归档的报告不变。

### 自部署

准备 Node.js 24、pnpm 和已在 Cloudflare 托管的域名。以下命令在仓库根目录执行。

```sh
pnpm install
pnpm test
pnpm exec wrangler login
pnpm exec wrangler d1 create my-training-journal
cp wrangler.example.jsonc wrangler.jsonc
```

在本地 `wrangler.jsonc` 填入刚创建的数据库 ID，把 `vars.HOST` 和 `routes[0].pattern` 都改成自己的子域名。若修改数据库名，同步修改配置和下方命令。请保留严格 JSON 格式，初始化脚本使用 JSON.parse。

```sh
node setup.mjs
pnpm exec wrangler d1 execute my-training-journal --remote --file .private/setup.sql --yes
pnpm run build
pnpm exec wrangler deploy
```

首次打开站点时使用本机 `.private/code.txt` 的一次性初始化码设置密码。初始化脚本只运行一次，重复运行会拒绝覆盖。后续发布只需构建和部署。详见 [Wrangler](https://developers.cloudflare.com/workers/wrangler/) 与 [D1](https://developers.cloudflare.com/d1/)。

## 隐私与开发

- 只发布源代码。请勿提交真实配置、密钥、数据库导出、训练备份、个人模板、日志或 `.private/`。只将 `public/` 用作静态目录，禁止将仓库根目录作为静态目录。
- 本地模式不需要账号或后端。点击外部参考链接会访问相应第三方网站。云端版在自有 D1 中保存记录、验证信息和会话信息，未提供端到端加密。
- `node check.mjs` 用内存数据库测试认证、同步与归档。`node ui-test.mjs` 用合成数据检查本地模式和模板。测试无需 Cloudflare 账号。
- `build.mjs` 将选定资源复制到 `dist/`，替换本地存储模块以启用云端同步。请在干净的构建目录中打包。
