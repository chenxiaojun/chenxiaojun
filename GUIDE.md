# 海岸邮局

这是一个独立的 GitHub 个人主页仓库。根目录的 `README.md` 和 `assets/` 由脚本生成，访客打开主页时无需加载外部字体，也不用调用统计服务。

## 在本地看效果

使用 Node.js 22 或更高版本，在仓库根目录运行以下命令，随后打开 `preview.html`。预览沿用浏览器的浅色或深色偏好，窗口宽度小于 768 像素时启用手机排版。

```sh
npm ci --ignore-scripts
npm run build
npm run preview
npm test
```

脚本以仓库根目录为基准解析路径。在其他目录也可以直接用 Node.js 运行脚本的绝对路径。不给构建脚本传账号时，仅读取本地快照。

## 发布到 GitHub

GitHub 在个人页展示[与账号同名的公开仓库中的 README](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme)。本地目录名可以保持 `coast-profile`。

当前主页为 [Ricky @chenxiaojun](https://github.com/chenxiaojun) 制作。首次构建采用 2026 年 12 月 24 日的[公开项目](https://github.com/chenxiaojun?tab=repositories)与[贡献日历](https://github.com/users/chenxiaojun/contributions)。`activity.json` 保存了当时的统计，后续由工作流刷新。

用 `chenxiaojun` 登录 GitHub 后，[新建同名公开仓库](https://github.com/new?name=chenxiaojun)，保留默认分支 `main`，不要让 GitHub 初始化文件。在本地 Git 仓库执行以下命令。

```sh
git remote add origin https://github.com/chenxiaojun/chenxiaojun.git
git push -u origin main
```

如果同名仓库已有内容，请先比较双方文件并合并要保留的修改，避免强制推送。头像独立于 README，需要在 [GitHub 头像设置](https://github.com/settings/profile) 选用 [三花猫头像](art/avatar.jpg)。

## 更新内容

- `profile.json` 中的 `name` 已设为 Ricky，留空时使用 GitHub 登录名。`intro` 和 `english` 是两行自介。
- `projects` 留空时按星标数选取最多五个公开项目，同星标时优先展示近期推送的项目。排除 Fork、已归档仓库和主页自身。项目说明来自仓库描述。
- `projects` 已按展示顺序列出五个项目。每个对象用 `name` 指定公开仓库名，`description` 和 `english` 负责双语介绍。仓库改名、归档、删除或转为私有后，构建会告警并跳过该项。全部不可用时显示「制作手记」。
- `art/` 保存原创插画和[完整提示词](art/PROMPTS.md)。`scripts/boat.mjs` 绘制像素帆船，`scripts/letters.mjs` 绘制邮票和项目列表，`scripts/tide.mjs` 按周绘制贡献图。
- `scripts/print.mjs` 将英文标题和正文绘为 Crimson Pro 轮廓。中文使用仓库内的 [Noto Serif SC Regular](https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-sc@5.3.1/files/noto-serif-sc-chinese-simplified-400-normal.woff)，由 `subset-font` 按每张切片的可见文字生成 WOFF2 子集并内嵌。两款字体的授权见 [fonts/](fonts/)。

## 自动刷新

在同名仓库推送到 `main`、手动运行 **Actions → Coastal post → Run workflow** 或每天北京时间 06:23 的定时任务都会触发更新。[工作流](.github/workflows/profile.yml) 用 GitHub 托管运行器的临时令牌和 [GitHub CLI](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-github-cli) 查询公开项目与[贡献日历](https://docs.github.com/en/graphql/reference/users#contributioncalendar)。默认使用 `GITHUB_TOKEN`，无需手动配置。

如需统计私有贡献，可在[仓库 Actions Secrets](https://github.com/chenxiaojun/chenxiaojun/settings/secrets/actions) 添加名为 `PROFILE_TOKEN` 的个人令牌，授予 [`read:user` 权限](https://docs.github.com/en/graphql/reference/users#contributionscollection)。工作流优先用它查询数据，项目列表仍只查询公开仓库。每周总贡献会写入公开的 `activity.json`，即使图表隐藏也能查看这些汇总。

- 状态区固定展示聚焦方向与像素帆船，隐藏推送日期及统计。项目行仅在星标数达到 10 时显示星标数字，每行均可独立跳转。
- 近一年贡献达到 50 时才展示「一年潮汐」及罗盘，低于 50 时直接衔接底部寄语。每周贡献按 GitHub 返回的日历汇总，首尾可能不是完整周。总数会和 GitHub 返回值核对。红点表示周贡献的并列峰值，活跃周指至少有一次贡献的周。
- 发布前展示「制作手记」，有公开项目后展示「项目选录」。没有贡献记录快照时隐藏年度图。成功后保存 `activity.json`，本地再次构建可离线复用。
- 自动提交使用 `github-actions[bot]` 身份。没有内容变化时不会创建提交。查询或测试失败时工作流停止，保留已发布版本。在 Actions 中可查看失败步骤，若写入失败需检查仓库权限和分支保护。
