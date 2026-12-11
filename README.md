# 智能汽车信息平台

Vue 3、TypeScript、Express 和 MySQL。前端包含车辆浏览与对比，后端包含车辆、账户、留言和文件接口。

## 本地运行

使用 Node.js 22 和 MySQL 8。创建 smart_car_db 并导入 backend/db/schema.sql。复制 backend/.env.example 为 backend/.env 并填写本地配置。在 backend 执行 npm ci 和 node server.js，在 frontend 执行 npm ci 和 npm run dev。

上传目录为空，文件管理接口可在本地测试上传。前端引用的展示视频未包含在版本库中，请用授权素材放入 frontend/public/videos/smart-car-intro.mp4。
