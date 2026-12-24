# 星夜来信 · Starlit Noël

只读的互动圣诞树。点亮灯串、滑动旋转，双指展开星光或查看照片，再看烟花下的祝福。

[鎏金](https://noel-starlake-1225.netlify.app/) · [冰蓝](https://noel-starlake-1225.netlify.app/?scene=ice) · [玫瑰](https://noel-starlake-1225.netlify.app/?scene=rose)

## 相机

仅主动点「开启手势」才请求前置摄像头，取景与手部识别在设备上完成。张掌展开、握拳收拢。先用轻量模式将掌心对准画面中间，尽量使用单色背景，与周围拉开明暗差异。模型加载后自动进入完整识别，有照片时捏合可以看照片。在后台或关闭时释放摄像头。不支持相机的浏览器可以使用触屏或按钮。

## 分享

网页只读，建卡需要服务端校验制作凭证。分享链接含解密密钥，收到完整链接的人可以查看及保存。专属照片卡的链接 30 天有效，过期记录在下次建卡时清理。不要向本仓库提交私人资料、链接、凭证或照片。

## 构建

使用 Node 22+ 执行 npm ci 和 node build.mjs，随后在本地通过静态服务器预览。向独立站发布时先运行 python3 package_site.py，部署生成的静态 ZIP。上架内容仅含 index.html、noel.mp3、识别资源、第三方说明和缓存规则。浏览器首次开启手势时加载 MediaPipe，模型和运行库有同源备份，下载的模型和 WASM 按构建摘要校验。第三方下载不可用时仍可使用同源备份和不依赖外部模型的轮廓识别。

自行部署时使用独立的 Supabase 项目，应用 backend/cards.sql，并从 backend/index.ts 部署 noel-gift 函数。配置服务端 NOEL_ISSUER_SHA256 为制作凭证的 SHA-256 摘要，前端在 web/share.js 里指定自己的读取接口。保管好凭证和密钥。页面不提供上传和生成入口。
