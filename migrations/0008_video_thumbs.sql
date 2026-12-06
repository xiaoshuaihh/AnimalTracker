-- 观察记录：视频缩略图。上传视频时由客户端截取首帧生成，作为发现页/详情页的预览图。
ALTER TABLE observations ADD COLUMN thumb TEXT NOT NULL DEFAULT '';
