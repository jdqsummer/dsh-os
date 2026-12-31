# dsh-os

DeepSeek Harness（dsh）的本地插件集合。每个子目录是一个可独立安装的 dsh 插件。

## 插件

| 插件 | 说明 |
| --- | --- |
| [`dsh-sidebar-domains`](./dsh-sidebar-domains) | 把左侧栏的分区升级为「一级域 + 二级入口」的两级导航；一级域有自有概览页，二级入口绑定到各插件注册的页面，并可在界面上增删改整个目录结构。 |

## 目录

```
dsh-os/
├── dsh-sidebar-domains/          # 侧边栏域插件
│   ├── client.js                 # 客户端全部实现（导航、概览页、编辑器、样式）
│   ├── index.cjs                 # host 半边
│   ├── cordis.patch.yml          # 插件装载补丁
│   ├── locale/                   # zh / en 元信息
│   └── docs/DETAIL.md            # 设计与实现说明
└── sidebar-customize-editor.html # 两级目录编辑器的静态原型，用于确认交互结构
```

## 安装一个插件

以 `dsh-sidebar-domains` 为例，把插件目录 link 进 dsh 的 web profile，然后重启 `pnpm dsh web`：

```jsonc
// ~/.dsh/profiles/web/package.json
{
  "dependencies": {
    "@local/dsh-sidebar-domains": "link:D:/project/dhsEDR/dsh-os/dsh-sidebar-domains"
  }
}
```

```bash
pnpm install
pnpm dsh web
```

## 说明

- 插件的自定义数据（导航结构、任务看板、工作流模板）保存在浏览器 `localStorage`，不同步到其他浏览器。
- `dsh-sidebar-domains` 期望的 dsh 版本见其 `package.json` 的 `engines.dsh`（当前 `>=0.4.0-rc.1 <0.5.0`）。
- 安装 GitHub 依赖若需代理，可为该仓库单独配置 `git config http.proxy`，不影响全局设置。
