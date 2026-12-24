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
- `projects` 已按展示顺序列出五个项目。每个对象用 `name` 指定公开仓库名，`description` 和 `english` 负责双语介绍。仓库改名或归档时请同步调整该列表，否则构建会提示找不到项目。
- `art/` 保存原创插画和[完整提示词](art/PROMPTS.md)。`scripts/boat.mjs` 绘制像素帆船，`scripts/letters.mjs` 绘制邮票和项目列表，`scripts/tide.mjs` 按周绘制贡献图。`scripts/print.mjs` 使用 DM Serif Display、Crimson Pro 和站酷小薇体的字形轮廓，三款字体均按 OFL 1.1 授权。

## 自动刷新

在同名仓库推送到 `main`、手动运行 **Actions → Coastal post → Run workflow** 或每天北京时间 06:23 的定时任务都会触发更新。[工作流](.github/workflows/profile.yml) 用 GitHub 托管运行器的临时令牌和 [GitHub CLI](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-github-cli) 查询公开项目与[贡献日历](https://docs.github.com/en/graphql/reference/users#contributioncalendar)。不需要配置个人令牌。

- 状态区固定展示工具方向与像素帆船，隐藏推送日期及统计。项目行仅在星标数达到 10 时显示星标数字，每行均可独立跳转。
- 近一年贡献达到 50 时才展示「一年潮汐」及罗盘，低于 50 时直接衔接底部寄语。每周贡献按 GitHub 返回的日历汇总，首尾可能不是完整周。总数会和 GitHub 返回值核对。红点表示周贡献的并列峰值，活跃周指至少有一次贡献的周。
- 发布前展示「制作手记」，有公开项目后展示「项目选录」。没有贡献记录快照时隐藏年度图。成功后保存 `activity.json`，本地再次构建可离线复用。
- 没有内容变化时不会创建提交。查询或测试失败时工作流停止，保留已发布版本。在 Actions 中可查看失败步骤，若写入失败需检查仓库权限和分支保护。
