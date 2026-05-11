# TZC Scripting 只读小组件

这个目录可以复制到 Scripting App 的脚本项目中，用来展示本项目后端的只读概览数据。

## 文件说明

- `config.example.ts`：配置模板。复制为 `config.ts` 后填写服务地址和 token。
- `api.ts`：封装 `/api/widget/dashboard` 请求和字段类型。
- `widget.tsx`：主屏幕小组件入口，会根据小组件尺寸展示不同内容。
- `index.tsx`：Scripting App 内调试页面，可刷新后台数据并预览小、中、大组件。

## App 内页面

- 首页只展示今晚概览、核心指标、入口和需要关注的账号数量。
- `账号状态`、`签到记录`、`访问记录` 拆成二级页面，避免首页拥挤。
- `24小时曲线` 展示访问、执行、成功的小时趋势。
- `需要关注` 可以点进去查看具体账号。
- `组件预览` 可以分别预览小、中、大组件。

## 小组件展示逻辑

- 小组件：今日访问和访问趋势，一眼判断流量。
- 中组件：访问、执行、成功三项核心指标和趋势。
- 大组件：数据台，集中展示趋势、指标和整体状态。

## 后端配置

建议在本项目 `.env` 中配置：

```bash
WIDGET_API_TOKEN=一串随机长字符
WIDGET_PRIVACY_MASK=true
```

如果 `WIDGET_API_TOKEN` 非空，Scripting 请求会使用：

```http
Authorization: Bearer <WIDGET_API_TOKEN>
```

## Scripting 对接步骤

1. 在 Scripting App 中新建脚本项目，例如 `TZC Dashboard`。
2. 把本目录的 `api.ts`、`widget.tsx`、`index.tsx`、`config.example.ts` 复制进去。
3. 将 `config.example.ts` 重命名为 `config.ts`。
4. 在 `config.ts` 填写：
   - `API_BASE`：Flask 服务 HTTPS 地址，不要以 `/` 结尾。
   - `WIDGET_TOKEN`：和后端 `.env` 的 `WIDGET_API_TOKEN` 一致。
   - `USER_LIMIT`：调试页和组件最多读取的账号数量。
   - `ACTIVITY_LIMIT`：最近执行、访问记录数量。
5. 先运行 `index.tsx` 调试页，确认能读取后台概览。
6. 添加 iOS 主屏幕小组件，并选择本脚本；主屏幕会执行 `widget.tsx`。

## 注意

- 小组件是只读的，不会调用 `/api/sign`，不会执行签到。
- 小组件头像优先使用后端数据库缓存，账号失效后仍可展示已保存头像。
- 如果部署在公网，建议设置 `WIDGET_API_TOKEN` 并保持 `WIDGET_PRIVACY_MASK=true`。
